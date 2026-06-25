import { Hono } from 'hono';
import type { WorkerEnv } from '@svelteshop/schema';

/**
 * Authentication endpoints for customer registration, login, logout, and session management.
 * In production, this would use Better Auth. For development, we use a simplified
 * email/password flow with D1 session storage.
 */

export function createAuthRoutes(): Hono<{ Bindings: WorkerEnv }> {
  const router = new Hono<{ Bindings: WorkerEnv }>();

  // ============================================================
  // POST /auth/register
  // ============================================================
  router.post('/auth/register', async (c) => {
    const db = c.env.DB;
    const body = await c.req.json<{
      email: string;
      password: string;
      firstName?: string;
      lastName?: string;
      phone?: string;
    }>();

    // Validate required fields
    if (!body.email || !body.password) {
      return c.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Email and password are required' } },
        400,
      );
    }

    if (body.password.length < 8) {
      return c.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Password must be at least 8 characters' } },
        400,
      );
    }

    // Check if email already exists
    const existing = await db
      .prepare('SELECT id FROM customers WHERE email = ?')
      .bind(body.email)
      .first<{ id: string }>();

    if (existing) {
      return c.json(
        { success: false, error: { code: 'EMAIL_EXISTS', message: 'An account with this email already exists' } },
        409,
      );
    }

    // Hash password (simple SHA-256 for development; use bcrypt/better-auth in production)
    const passwordHash = await hashPassword(body.password);

    // Create customer
    const customer = await db
      .prepare(
        `INSERT INTO customers (email, phone, first_name, last_name, is_guest, is_active)
         VALUES (?, ?, ?, ?, 0, 1) RETURNING id, email, first_name, last_name`,
      )
      .bind(body.email, body.phone ?? null, body.firstName ?? null, body.lastName ?? null)
      .first<{ id: string; email: string; first_name: string; last_name: string }>();

    if (!customer) {
      return c.json(
        { success: false, error: { code: 'CREATE_FAILED', message: 'Failed to create account' } },
        500,
      );
    }

    // Store password hash (in production, use a proper auth table)
    // For simplicity, we store it in settings with a prefixed key
    await db
      .prepare("INSERT INTO settings (key, value, group, is_encrypted) VALUES (?, ?, 'auth', 1) ON CONFLICT(key) DO UPDATE SET value = ?")
      .bind(`password:${customer.id}`, passwordHash, passwordHash)
      .run();

    // Create session token
    const token = generateToken();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(); // 7 days

    await db
      .prepare('INSERT INTO sessions (customer_id, token, expires_at) VALUES (?, ?, ?)')
      .bind(customer.id, token, expiresAt)
      .run();

    return c.json(
      {
        success: true,
        data: {
          user: {
            id: customer.id,
            email: customer.email,
            firstName: customer.first_name,
            lastName: customer.last_name,
          },
          token,
          expiresAt,
        },
      },
      201,
    );
  });

  // ============================================================
  // POST /auth/login
  // ============================================================
  router.post('/auth/login', async (c) => {
    const db = c.env.DB;
    const body = await c.req.json<{ email: string; password: string }>();

    if (!body.email || !body.password) {
      return c.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Email and password are required' } },
        400,
      );
    }

    // Find customer
    const customer = await db
      .prepare('SELECT id, email, first_name, last_name FROM customers WHERE email = ? AND is_active = 1')
      .bind(body.email)
      .first<{ id: string; email: string; first_name: string; last_name: string }>();

    if (!customer) {
      return c.json(
        { success: false, error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' } },
        401,
      );
    }

    // Verify password
    const storedHash = await db
      .prepare("SELECT value FROM settings WHERE key = ?")
      .bind(`password:${customer.id}`)
      .first<{ value: string }>();

    if (!storedHash || !(await verifyPassword(body.password, storedHash.value))) {
      return c.json(
        { success: false, error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' } },
        401,
      );
    }

    // Create session
    const token = generateToken();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

    await db
      .prepare('INSERT INTO sessions (customer_id, token, expires_at) VALUES (?, ?, ?)')
      .bind(customer.id, token, expiresAt)
      .run();

    // Update last login
    await db
      .prepare('UPDATE customers SET last_login_at = current_timestamp WHERE id = ?')
      .bind(customer.id)
      .run();

    // Log activity
    await db
      .prepare('INSERT INTO activity_logs (actor_type, actor_id, action, entity_type, entity_id) VALUES (?, ?, ?, ?, ?)')
      .bind('customer', customer.id, 'login', 'customer', customer.id)
      .run();

    return c.json({
      success: true,
      data: {
        user: {
          id: customer.id,
          email: customer.email,
          firstName: customer.first_name,
          lastName: customer.last_name,
        },
        token,
        expiresAt,
      },
    });
  });

  // ============================================================
  // POST /auth/logout
  // ============================================================
  router.post('/auth/logout', async (c) => {
    const authHeader = c.req.header('Authorization');
    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.slice(7);
      const db = c.env.DB;
      await db.prepare('DELETE FROM sessions WHERE token = ?').bind(token).run();
    }
    return c.json({ success: true, data: { message: 'Logged out successfully' } });
  });

  // ============================================================
  // GET /auth/session
  // ============================================================
  router.get('/auth/session', async (c) => {
    const authHeader = c.req.header('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return c.json({ success: true, data: { isAuthenticated: false } });
    }

    const token = authHeader.slice(7);
    const db = c.env.DB;

    const session = await db
      .prepare(
        `SELECT s.id, s.customer_id, s.expires_at, c.email, c.first_name, c.last_name
         FROM sessions s
         JOIN customers c ON c.id = s.customer_id
         WHERE s.token = ? AND s.expires_at > datetime('now')`,
      )
      .bind(token)
      .first<{
        id: string;
        customer_id: string;
        expires_at: string;
        email: string;
        first_name: string;
        last_name: string;
      }>();

    if (!session) {
      return c.json({ success: true, data: { isAuthenticated: false } });
    }

    return c.json({
      success: true,
      data: {
        isAuthenticated: true,
        user: {
          id: session.customer_id,
          email: session.email,
          firstName: session.first_name,
          lastName: session.last_name,
        },
        expiresAt: session.expires_at,
      },
    });
  });

  // ============================================================
  // GET /auth/profile
  // ============================================================
  router.get('/auth/profile', async (c) => {
    const authHeader = c.req.header('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return c.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        401,
      );
    }

    const token = authHeader.slice(7);
    const db = c.env.DB;

    const session = await db
      .prepare(
        `SELECT c.id, c.email, c.phone, c.first_name, c.last_name, c.created_at
         FROM sessions s
         JOIN customers c ON c.id = s.customer_id
         WHERE s.token = ? AND s.expires_at > datetime('now')`,
      )
      .bind(token)
      .first<{
        id: string;
        email: string;
        phone: string;
        first_name: string;
        last_name: string;
        created_at: string;
      }>();

    if (!session) {
      return c.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Invalid or expired session' } },
        401,
      );
    }

    // Get addresses
    const addresses = await db
      .prepare('SELECT * FROM customer_addresses WHERE customer_id = ?')
      .bind(session.id)
      .all();

    return c.json({
      success: true,
      data: {
        id: session.id,
        email: session.email,
        phone: session.phone,
        firstName: session.first_name,
        lastName: session.last_name,
        createdAt: session.created_at,
        addresses: addresses.results ?? [],
      },
    });
  });

  return router;
}

// ============================================================
// Utility Functions
// ============================================================

/**
 * Simple SHA-256 hash for development.
 * In production, use bcrypt via Better Auth.
 */
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + 'svelteshop-salt');
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Verify a password against a stored hash.
 */
async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const computedHash = await hashPassword(password);
  return computedHash === hash;
}

/**
 * Generate a random session token.
 */
function generateToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}