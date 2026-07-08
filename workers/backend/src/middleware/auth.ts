import type { Context, MiddlewareHandler } from 'hono';
import type { WorkerEnv } from '@svelteshop/schema';

/**
 * Simple session/role-based auth middleware.
 * In production, this would use Better Auth's session verification.
 * For development, it provides the auth primitives.
 */

export interface AuthContext {
  userId?: string;
  isAuthenticated: boolean;
  isAdmin: boolean;
  sessionId?: string;
}

// Hono Variables type for typed c.set/c.get of auth context
export interface AuthVariables {
  auth: AuthContext;
}

/**
 * Middleware to extract auth info from request headers.
 * Expects a Bearer token in the Authorization header.
 */
export function authMiddleware(): MiddlewareHandler<{ Bindings: WorkerEnv; Variables: AuthVariables }> {
  return async (c: Context<{ Bindings: WorkerEnv; Variables: AuthVariables }>, next) => {
    const authHeader = c.req.header('Authorization');
    const auth: AuthContext = {
      isAuthenticated: false,
      isAdmin: false,
    };

    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.slice(7);
      try {
        // In production, validate with Better Auth
        // For now, we look up the session in D1
        const db = c.env.DB;
        const session = await db
          .prepare('SELECT s.*, c.email FROM sessions s JOIN customers c ON c.id = s.customer_id WHERE s.token = ? AND s.expires_at > datetime("now")')
          .bind(token)
          .first<{ id: string; customer_id: string; email: string }>();

        if (session) {
          auth.userId = session.customer_id;
          auth.isAuthenticated = true;
          auth.sessionId = session.id;

          // Check if admin (in production, check admin_roles table)
          // For now, we use a simple check
          const adminCheck = await db
            .prepare('SELECT 1 as is_admin FROM settings WHERE key = ? AND value = ?')
            .bind(`admin:${session.customer_id}`, 'true')
            .first();
          auth.isAdmin = !!adminCheck;
        }
      } catch {
        // Auth error — proceed as unauthenticated
      }
    }

    // Attach auth to context
    c.set('auth', auth);
    await next();
  };
}

/**
 * Require authentication — returns 401 if not authenticated.
 */
export function requireAuth(): MiddlewareHandler<{ Bindings: WorkerEnv; Variables: AuthVariables }> {
  return async (c: Context<{ Bindings: WorkerEnv; Variables: AuthVariables }>, next) => {
    const auth = c.get('auth');
    if (!auth?.isAuthenticated) {
      return c.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        401,
      );
    }
    await next();
  };
}

/**
 * Require admin role — returns 403 if not admin.
 */
export function requireAdmin(): MiddlewareHandler<{ Bindings: WorkerEnv; Variables: AuthVariables }> {
  return async (c: Context<{ Bindings: WorkerEnv; Variables: AuthVariables }>, next) => {
    const auth = c.get('auth');
    if (!auth?.isAuthenticated) {
      return c.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        401,
      );
    }
    if (!auth.isAdmin) {
      return c.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'Admin access required' } },
        403,
      );
    }
    await next();
  };
}

/**
 * CORS middleware for API access.
 */
export function corsMiddleware(): MiddlewareHandler<{ Bindings: WorkerEnv }> {
  return async (c: Context<{ Bindings: WorkerEnv }>, next) => {
    c.header('Access-Control-Allow-Origin', '*');
    c.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    c.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    c.header('Access-Control-Max-Age', '86400');

    if (c.req.method === 'OPTIONS') {
      return c.body(null, 204);
    }

    await next();
  };
}

/**
 * Error handler middleware — catches all unhandled errors.
 */
export function errorHandler(): MiddlewareHandler<{ Bindings: WorkerEnv }> {
  return async (c: Context<{ Bindings: WorkerEnv }>, next) => {
    try {
      await next();
    } catch (err) {
      console.error('Unhandled error:', err);
      return c.json(
        {
          success: false,
          error: {
            code: 'INTERNAL_ERROR',
            message: 'An unexpected error occurred',
          },
        },
        500,
      );
    }
  };
}