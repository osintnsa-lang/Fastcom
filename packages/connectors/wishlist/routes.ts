import { Hono } from 'hono';
import type { Context } from 'hono';
import type { WorkerEnv } from '@svelteshop/schema';
import { registry } from '@svelteshop/connector-registry';
import { addWishlistItemSchema } from './validations';

type C = Context<{ Bindings: WorkerEnv }>;

/**
 * Wishlist API routes.
 * These are mounted by the connector registry or directly in the backend worker.
 */
export function createWishlistRoutes(): Hono<{ Bindings: WorkerEnv }> {
  const router = new Hono<{ Bindings: WorkerEnv }>();

  // ============================================================
  // POST /wishlist — Add a product to a customer's wishlist
  // ============================================================
  router.post('/wishlist', async (c: C) => {
    const db = c.env.DB;
    const body = await c.req.json();

    const parsed = addWishlistItemSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: parsed.error.message } },
        400,
      );
    }

    const { wishlistId, productId, variantId } = parsed.data;

    // Check product exists
    const product = await db
      .prepare('SELECT id FROM products WHERE id = ? AND is_active = 1')
      .bind(productId)
      .first<{ id: string }>();

    if (!product) {
      return c.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Product not found' } },
        404,
      );
    }

    // Check wishlist exists
    const wishlist = await db
      .prepare('SELECT id, customer_id FROM connector_wishlists WHERE id = ?')
      .bind(wishlistId)
      .first<{ id: string; customer_id: string }>();

    if (!wishlist) {
      return c.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Wishlist not found' } },
        404,
      );
    }

    // Check if already in wishlist
    const existing = await db
      .prepare('SELECT id FROM connector_wishlist_items WHERE wishlist_id = ? AND product_id = ?')
      .bind(wishlistId, productId)
      .first<{ id: string }>();

    if (existing) {
      return c.json(
        { success: false, error: { code: 'DUPLICATE', message: 'Product already in wishlist' } },
        409,
      );
    }

    // Add to wishlist
    const item = await db
      .prepare(
        `INSERT INTO connector_wishlist_items (wishlist_id, product_id, variant_id)
         VALUES (?, ?, ?) RETURNING id, wishlist_id, product_id, added_at`,
      )
      .bind(wishlistId, productId, variantId ?? null)
      .first<{ id: string; wishlist_id: string; product_id: string; added_at: string }>();

    // Log activity
    await db
      .prepare(
        `INSERT INTO activity_logs (actor_type, actor_id, action, entity_type, entity_id, metadata)
         VALUES ('customer', ?, 'wishlist.add', 'product', ?, ?)`,
      )
      .bind(wishlist.customer_id, productId, JSON.stringify({ wishlistId }))
      .run();

    return c.json({ success: true, data: item }, 201);
  });

  // ============================================================
  // DELETE /wishlist/:id — Remove an item from wishlist
  // ============================================================
  router.delete('/wishlist/:id', async (c: C) => {
    const db = c.env.DB;
    const itemId = c.req.param('id');

    const item = await db
      .prepare(
        `DELETE FROM connector_wishlist_items WHERE id = ?
         RETURNING id, wishlist_id, product_id`,
      )
      .bind(itemId)
      .first<{ id: string; wishlist_id: string; product_id: string }>();

    if (!item) {
      return c.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Wishlist item not found' } },
        404,
      );
    }

    return c.json({ success: true, data: item });
  });

  // ============================================================
  // GET /wishlist — List all wishlists for a customer (or all items)
  // ============================================================
  router.get('/wishlist', async (c: C) => {
    const db = c.env.DB;
    const customerId = c.req.query('customerId');

    if (customerId) {
      // Get wishlists for a specific customer with item counts
      const wishlists = await db
        .prepare(
          `SELECT w.*,
                  (SELECT COUNT(*) FROM connector_wishlist_items wi WHERE wi.wishlist_id = w.id) as item_count
           FROM connector_wishlists w
           WHERE w.customer_id = ?
           ORDER BY w.created_at DESC`,
        )
        .bind(customerId)
        .all();

      return c.json({ success: true, data: wishlists.results ?? [] });
    }

    // Get all items across all wishlists (admin view)
    const items = await db
      .prepare(
        `SELECT wi.*, w.customer_id, w.name as wishlist_name, p.title as product_title, p.price as product_price
         FROM connector_wishlist_items wi
         JOIN connector_wishlists w ON w.id = wi.wishlist_id
         JOIN products p ON p.id = wi.product_id
         ORDER BY wi.added_at DESC
         LIMIT 100`,
      )
      .all();

    return c.json({ success: true, data: items.results ?? [] });
  });

  // ============================================================
  // GET /wishlist/check/:productId — Check if a product is in a customer's wishlist
  // ============================================================
  router.get('/wishlist/check/:productId', async (c: C) => {
    const db = c.env.DB;
    const productId = c.req.param('productId');
    const customerId = c.req.query('customerId');

    if (!customerId) {
      return c.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'customerId query param is required' } },
        400,
      );
    }

    const item = await db
      .prepare(
        `SELECT wi.id, wi.wishlist_id, wi.product_id, wi.added_at, w.name as wishlist_name
         FROM connector_wishlist_items wi
         JOIN connector_wishlists w ON w.id = wi.wishlist_id
         WHERE wi.product_id = ? AND w.customer_id = ?
         LIMIT 1`,
      )
      .bind(productId, customerId)
      .first<{ id: string; wishlist_id: string; product_id: string; added_at: string; wishlist_name: string }>();

    return c.json({
      success: true,
      data: {
        inWishlist: !!item,
        item: item ?? null,
      },
    });
  });

  // ============================================================
  // POST /wishlist/create — Create a new wishlist for a customer
  // ============================================================
  router.post('/wishlist/create', async (c: C) => {
    const db = c.env.DB;
    const body = await c.req.json<{ customerId: string; name?: string; isPublic?: boolean }>();

    if (!body.customerId) {
      return c.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'customerId is required' } },
        400,
      );
    }

    // Check max wishlists limit from config
    const config = registry.getConnector('wishlist')?.defaultConfig;
    const maxWishlists = (config?.maxWishlistsPerCustomer as number) ?? 5;

    const countResult = await db
      .prepare('SELECT COUNT(*) as count FROM connector_wishlists WHERE customer_id = ?')
      .bind(body.customerId)
      .first<{ count: number }>();

    if (countResult && countResult.count >= maxWishlists) {
      return c.json(
        {
          success: false,
          error: {
            code: 'LIMIT_REACHED',
            message: `Maximum of ${maxWishlists} wishlists per customer reached`,
          },
        },
        400,
      );
    }

    const wishlist = await db
      .prepare(
        `INSERT INTO connector_wishlists (customer_id, name, is_public)
         VALUES (?, ?, ?) RETURNING *`,
      )
      .bind(body.customerId, body.name ?? 'Default', body.isPublic ? 1 : 0)
      .first();

    return c.json({ success: true, data: wishlist }, 201);
  });

  return router;
}