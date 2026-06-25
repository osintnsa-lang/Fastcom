import { Hono } from 'hono';
import type { Context } from 'hono';
import type { WorkerEnv } from '@svelteshop/schema';

/**
 * External integration endpoints.
 * These handle third-party service configuration and metadata injection.
 */
export function createIntegrationRoutes(): Hono<{ Bindings: WorkerEnv }> {
  const router = new Hono<{ Bindings: WorkerEnv }>();

  type C = Context<{ Bindings: WorkerEnv }>;

  // ============================================================
  // Google Site Verification
  // ============================================================
  router.get('/integrations/google/verification', async (c: C) => {
    const db = c.env.DB;
    const setting = await db
      .prepare("SELECT value FROM settings WHERE key = 'google_verification_code'")
      .first<{ value: string }>();

    return c.json({
      success: true,
      data: { verificationCode: setting?.value ?? null },
    });
  });

  router.put('/integrations/google/verification', async (c: C) => {
    const db = c.env.DB;
    const body = await c.req.json<{ code: string }>();

    await db
      .prepare(
        "INSERT INTO settings (key, value, group) VALUES ('google_verification_code', ?, 'seo') ON CONFLICT(key) DO UPDATE SET value = ?, updated_at = current_timestamp",
      )
      .bind(body.code, body.code)
      .run();

    return c.json({ success: true, data: { verificationCode: body.code } });
  });

  // ============================================================
  // Google Analytics / Tag Manager
  // ============================================================
  router.get('/integrations/google/analytics', async (c: C) => {
    const db = c.env.DB;
    const [ga, gtm] = await Promise.all([
      db.prepare("SELECT value FROM settings WHERE key = 'google_analytics_id'").first<{ value: string }>(),
      db.prepare("SELECT value FROM settings WHERE key = 'google_tag_manager_id'").first<{ value: string }>(),
    ]);

    return c.json({
      success: true,
      data: {
        analyticsId: ga?.value ?? null,
        tagManagerId: gtm?.value ?? null,
      },
    });
  });

  router.put('/integrations/google/analytics', async (c: C) => {
    const db = c.env.DB;
    const body = await c.req.json<{ analyticsId?: string; tagManagerId?: string }>();

    const ops: Promise<unknown>[] = [];
    if (body.analyticsId !== undefined) {
      ops.push(
        db
          .prepare(
            "INSERT INTO settings (key, value, group) VALUES ('google_analytics_id', ?, 'seo') ON CONFLICT(key) DO UPDATE SET value = ?, updated_at = current_timestamp",
          )
          .bind(body.analyticsId, body.analyticsId)
          .run(),
      );
    }
    if (body.tagManagerId !== undefined) {
      ops.push(
        db
          .prepare(
            "INSERT INTO settings (key, value, group) VALUES ('google_tag_manager_id', ?, 'seo') ON CONFLICT(key) DO UPDATE SET value = ?, updated_at = current_timestamp",
          )
          .bind(body.tagManagerId, body.tagManagerId)
          .run(),
      );
    }

    await Promise.all(ops);
    return c.json({ success: true, data: body });
  });

  // ============================================================
  // Facebook/Meta Pixel
  // ============================================================
  router.get('/integrations/facebook/pixel', async (c: C) => {
    const db = c.env.DB;
    const setting = await db
      .prepare("SELECT value FROM settings WHERE key = 'facebook_pixel_id'")
      .first<{ value: string }>();

    return c.json({
      success: true,
      data: { pixelId: setting?.value ?? null },
    });
  });

  router.put('/integrations/facebook/pixel', async (c: C) => {
    const db = c.env.DB;
    const body = await c.req.json<{ pixelId: string }>();

    await db
      .prepare(
        "INSERT INTO settings (key, value, group) VALUES ('facebook_pixel_id', ?, 'seo') ON CONFLICT(key) DO UPDATE SET value = ?, updated_at = current_timestamp",
      )
      .bind(body.pixelId, body.pixelId)
      .run();

    return c.json({ success: true, data: { pixelId: body.pixelId } });
  });

  // ============================================================
  // Custom Scripts (head/body injection)
  // ============================================================
  router.get('/integrations/custom-scripts', async (c: C) => {
    const db = c.env.DB;
    const [head, body] = await Promise.all([
      db.prepare("SELECT value FROM settings WHERE key = 'custom_head_scripts'").first<{ value: string }>(),
      db.prepare("SELECT value FROM settings WHERE key = 'custom_body_scripts'").first<{ value: string }>(),
    ]);

    return c.json({
      success: true,
      data: {
        headScripts: head?.value ?? '',
        bodyScripts: body?.value ?? '',
      },
    });
  });

  router.put('/integrations/custom-scripts', async (c: C) => {
    const db = c.env.DB;
    const body = await c.req.json<{ headScripts?: string; bodyScripts?: string }>();

    const ops: Promise<unknown>[] = [];
    if (body.headScripts !== undefined) {
      ops.push(
        db
          .prepare(
            "INSERT INTO settings (key, value, group) VALUES ('custom_head_scripts', ?, 'seo') ON CONFLICT(key) DO UPDATE SET value = ?, updated_at = current_timestamp",
          )
          .bind(body.headScripts, body.headScripts)
          .run(),
      );
    }
    if (body.bodyScripts !== undefined) {
      ops.push(
        db
          .prepare(
            "INSERT INTO settings (key, value, group) VALUES ('custom_body_scripts', ?, 'seo') ON CONFLICT(key) DO UPDATE SET value = ?, updated_at = current_timestamp",
          )
          .bind(body.bodyScripts, body.bodyScripts)
          .run(),
      );
    }

    await Promise.all(ops);
    return c.json({ success: true, data: body });
  });

  // ============================================================
  // Email Provider Configuration
  // ============================================================
  router.get('/integrations/email', async (c: C) => {
    const db = c.env.DB;
    const setting = await db
      .prepare("SELECT value FROM settings WHERE key = 'email_provider'")
      .first<{ value: string }>();

    return c.json({
      success: true,
      data: setting?.value ? JSON.parse(setting.value) : null,
    });
  });

  router.put('/integrations/email', async (c: C) => {
    const db = c.env.DB;
    const body = await c.req.json<{
      provider: 'sendgrid' | 'resend' | 'smtp';
      apiKey?: string;
      fromEmail: string;
      fromName: string;
    }>();

    const value = JSON.stringify(body);
    await db
      .prepare(
        "INSERT INTO settings (key, value, group) VALUES ('email_provider', ?, 'email') ON CONFLICT(key) DO UPDATE SET value = ?, updated_at = current_timestamp",
      )
      .bind(value, value)
      .run();

    return c.json({ success: true, data: body });
  });

  // ============================================================
  // SEO / Open Graph / Social Meta Injection
  // ============================================================
  router.get('/integrations/seo', async (c: C) => {
    const db = c.env.DB;
    const rows = await db
      .prepare("SELECT key, value FROM settings WHERE group = 'seo'")
      .all<{ key: string; value: string }>();

    const result: Record<string, string> = {};
    for (const row of rows.results ?? []) {
      result[row.key] = row.value;
    }

    return c.json({ success: true, data: result });
  });

  router.put('/integrations/seo', async (c: C) => {
    const db = c.env.DB;
    const body = await c.req.json<Record<string, string>>();

    const ops = Object.entries(body).map(([key, value]) =>
      db
        .prepare(
          "INSERT INTO settings (key, value, group) VALUES (?, ?, 'seo') ON CONFLICT(key) DO UPDATE SET value = ?, updated_at = current_timestamp",
        )
        .bind(key, value, value)
        .run(),
    );

    await Promise.all(ops);
    return c.json({ success: true, data: body });
  });

  // ============================================================
  // Webhook Management (incoming & outgoing)
  // ============================================================
  router.get('/webhooks/events', async (c: C) => {
    const events = [
      'order.created', 'order.updated', 'order.cancelled', 'order.refunded',
      'product.created', 'product.updated', 'product.deleted',
      'customer.created', 'customer.updated',
      'booking.created', 'booking.updated', 'booking.cancelled',
      'review.created',
    ];
    return c.json({ success: true, data: events });
  });

  // ============================================================
  // Analytics Summary
  // ============================================================
  router.get('/analytics/summary', async (c: C) => {
    const db = c.env.DB;

    const [totalProducts, totalOrders, totalCustomers, totalRevenue, pendingOrders, lowStock] =
      await Promise.all([
        db.prepare('SELECT COUNT(*) as count FROM products WHERE is_active = 1').first<{ count: number }>(),
        db.prepare('SELECT COUNT(*) as count FROM orders').first<{ count: number }>(),
        db.prepare('SELECT COUNT(*) as count FROM customers WHERE is_guest = 0').first<{ count: number }>(),
        db.prepare("SELECT COALESCE(SUM(total), 0) as total FROM orders WHERE payment_status = 'paid'").first<{ total: number }>(),
        db.prepare("SELECT COUNT(*) as count FROM orders WHERE status IN ('pending', 'confirmed', 'processing')").first<{ count: number }>(),
        db.prepare('SELECT COUNT(*) as count FROM inventory WHERE quantity <= low_stock_threshold AND is_tracked = 1').first<{ count: number }>(),
      ]);

    return c.json({
      success: true,
      data: {
        totalProducts: totalProducts?.count ?? 0,
        totalOrders: totalOrders?.count ?? 0,
        totalCustomers: totalCustomers?.count ?? 0,
        totalRevenue: totalRevenue?.total ?? 0,
        pendingOrders: pendingOrders?.count ?? 0,
        lowStockItems: lowStock?.count ?? 0,
      },
    });
  });

  return router;
}