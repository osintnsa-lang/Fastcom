import { Hono } from 'hono';
import type { Context } from 'hono';
import type { WorkerEnv } from '@svelteshop/schema';
import {
  createReviewSchema,
  updateReviewSchema,
  moderateReviewSchema,
  voteReviewSchema,
  listReviewsQuerySchema,
} from './validations';

type C = Context<{ Bindings: WorkerEnv }>;

// Minimal auth context mirrored from the backend worker middleware.
// Defined locally to keep the connector self-contained.
interface AuthContext {
  userId?: string;
  isAuthenticated: boolean;
  isAdmin: boolean;
  sessionId?: string;
}

// ============================================================
// Helpers
// ============================================================

function getAuth(c: C): AuthContext | undefined {
  return c.get('auth') as AuthContext | undefined;
}

function unauthorized(): Response {
  return new Response(
    JSON.stringify({ success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } }),
    { status: 401, headers: { 'Content-Type': 'application/json' } },
  );
}

function forbidden(message = 'Admin access required'): Response {
  return new Response(
    JSON.stringify({ success: false, error: { code: 'FORBIDDEN', message } }),
    { status: 403, headers: { 'Content-Type': 'application/json' } },
  );
}

function buildOrderBy(sortBy: string): string {
  switch (sortBy) {
    case 'oldest':
      return 'r.created_at ASC';
    case 'highest':
      return 'r.rating DESC, r.created_at DESC';
    case 'lowest':
      return 'r.rating ASC, r.created_at DESC';
    case 'helpful':
      return 'helpful_count DESC, r.created_at DESC';
    case 'newest':
    default:
      return 'r.created_at DESC';
  }
}

// ============================================================
// Reviews & Ratings API routes
// ============================================================

export function createReviewRoutes(): Hono<{ Bindings: WorkerEnv }> {
  const router = new Hono<{ Bindings: WorkerEnv }>();

  // ============================================================
  // POST /reviews — Submit a review (authenticated customers only)
  // ============================================================
  router.post('/reviews', async (c: C) => {
    const db = c.env.DB;
    const auth = getAuth(c);
    if (!auth?.isAuthenticated) return unauthorized();
    const body = await c.req.json();

    const parsed = createReviewSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: parsed.error.message } },
        400,
      );
    }

    const { productId, orderId, rating, title, body: reviewBody } = parsed.data;
    const customerId = auth.userId;

    if (!customerId) {
      return c.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Customer ID required' } },
        401,
      );
    }

    // Verify product exists and is active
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

    // Duplicate guard: one review per customer per product
    const existing = await db
      .prepare('SELECT id FROM reviews WHERE product_id = ? AND customer_id = ?')
      .bind(productId, customerId)
      .first<{ id: string }>();

    if (existing) {
      return c.json(
        { success: false, error: { code: 'DUPLICATE', message: 'You have already reviewed this product' } },
        409,
      );
    }

    // Optional: verify order ownership if orderId provided
    if (orderId) {
      const order = await db
        .prepare('SELECT id FROM orders WHERE id = ? AND customer_id = ?')
        .bind(orderId, customerId)
        .first<{ id: string }>();

      if (!order) {
        return c.json(
          { success: false, error: { code: 'FORBIDDEN', message: 'Order not found or does not belong to you' } },
          403,
        );
      }
    }

    const review = await db
      .prepare(
        `INSERT INTO reviews (product_id, customer_id, order_id, rating, title, body, is_approved)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         RETURNING id, product_id, customer_id, order_id, rating, title, body, is_approved, created_at, updated_at`,
      )
      .bind(productId, customerId, orderId ?? null, rating, title ?? null, reviewBody ?? null, 0)
      .first<{
        id: string;
        product_id: string;
        customer_id: string;
        order_id: string | null;
        rating: number;
        title: string | null;
        body: string | null;
        is_approved: number;
        created_at: string;
        updated_at: string;
      }>();

    // Log activity
    await db
      .prepare(
        `INSERT INTO activity_logs (actor_type, actor_id, action, entity_type, entity_id, metadata)
         VALUES ('customer', ?, 'review.created', 'review', ?, ?)`,
      )
      .bind(customerId, review?.id ?? '', JSON.stringify({ productId, rating }))
      .run();

    return c.json({ success: true, data: review }, 201);
  });

  // ============================================================
  // GET /reviews — List reviews (public: approved only; admin: all)
  // ============================================================
  router.get('/reviews', async (c: C) => {
    const db = c.env.DB;
    const auth = getAuth(c);
    const rawQuery = Object.fromEntries(new URL(c.req.url).searchParams);
    const parsed = listReviewsQuerySchema.safeParse(rawQuery);

    if (!parsed.success) {
      return c.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: parsed.error.message } },
        400,
      );
    }

    const { productId, customerId, status, page, limit, sortBy } = parsed.data;
    const offset = (page - 1) * limit;

    // Only admins can see pending/rejected reviews
    const effectiveStatus = auth?.isAdmin ? status : 'approved';

    const conditions: string[] = [];
    const params: (string | number)[] = [];

    if (productId) {
      conditions.push('r.product_id = ?');
      params.push(productId);
    }
    if (customerId) {
      conditions.push('r.customer_id = ?');
      params.push(customerId);
    }
    if (effectiveStatus === 'approved') {
      conditions.push('r.is_approved = 1');
    } else if (effectiveStatus === 'pending') {
      conditions.push('r.is_approved = 0');
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const orderBy = buildOrderBy(sortBy);

    const countResult = await db
      .prepare(`SELECT COUNT(*) as total FROM reviews r ${whereClause}`)
      .bind(...params)
      .first<{ total: number }>();

    const total = countResult?.total ?? 0;

    const reviews = await db
      .prepare(
        `SELECT r.*,
                c.first_name || ' ' || c.last_name as customer_name,
                COALESCE((SELECT COUNT(*) FROM connector_review_votes v WHERE v.review_id = r.id AND v.vote_type = 'helpful'), 0) as helpful_count,
                COALESCE((SELECT COUNT(*) FROM connector_review_votes v WHERE v.review_id = r.id AND v.vote_type = 'unhelpful'), 0) as unhelpful_count
         FROM reviews r
         LEFT JOIN customers c ON c.id = r.customer_id
         ${whereClause}
         ORDER BY ${orderBy}
         LIMIT ? OFFSET ?`,
      )
      .bind(...params, limit, offset)
      .all();

    return c.json({
      success: true,
      data: reviews.results ?? [],
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  });

  // ============================================================
  // GET /reviews/:id — Get a single review
  // ============================================================
  router.get('/reviews/:id', async (c: C) => {
    const db = c.env.DB;
    const auth = getAuth(c);
    const id = c.req.param('id');

    const review = await db
      .prepare(
        `SELECT r.*,
                c.first_name || ' ' || c.last_name as customer_name,
                COALESCE((SELECT COUNT(*) FROM connector_review_votes v WHERE v.review_id = r.id AND v.vote_type = 'helpful'), 0) as helpful_count,
                COALESCE((SELECT COUNT(*) FROM connector_review_votes v WHERE v.review_id = r.id AND v.vote_type = 'unhelpful'), 0) as unhelpful_count
         FROM reviews r
         LEFT JOIN customers c ON c.id = r.customer_id
         WHERE r.id = ?
         LIMIT 1`,
      )
      .bind(id)
      .first<{
        id: string;
        product_id: string;
        customer_id: string;
        order_id: string | null;
        rating: number;
        title: string | null;
        body: string | null;
        is_approved: number;
        created_at: string;
        updated_at: string;
        customer_name: string | null;
        helpful_count: number;
        unhelpful_count: number;
      }>();

    if (!review) {
      return c.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Review not found' } },
        404,
      );
    }

    // Non-admins can only see approved reviews (or their own)
    if (!auth?.isAdmin && review.is_approved !== 1 && review.customer_id !== auth?.userId) {
      return c.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Review not found' } },
        404,
      );
    }

    return c.json({ success: true, data: review });
  });

  // ============================================================
  // PATCH /reviews/:id — Update own review (customer-owned)
  // ============================================================
  router.patch('/reviews/:id', async (c: C) => {
    const db = c.env.DB;
    const auth = getAuth(c);
    if (!auth?.isAuthenticated) return unauthorized();
    const id = c.req.param('id');
    const body = await c.req.json();

    const parsed = updateReviewSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: parsed.error.message } },
        400,
      );
    }

    const existing = await db
      .prepare('SELECT id, customer_id, is_approved FROM reviews WHERE id = ?')
      .bind(id)
      .first<{ id: string; customer_id: string; is_approved: number }>();

    if (!existing) {
      return c.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Review not found' } },
        404,
      );
    }

    // Ownership guard
    if (existing.customer_id !== auth.userId && !auth.isAdmin) {
      return c.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'You can only edit your own reviews' } },
        403,
      );
    }

    const updates: string[] = [];
    const params: (string | number | null)[] = [];

    if (parsed.data.rating !== undefined) {
      updates.push('rating = ?');
      params.push(parsed.data.rating);
    }
    if (parsed.data.title !== undefined) {
      updates.push('title = ?');
      params.push(parsed.data.title);
    }
    if (parsed.data.body !== undefined) {
      updates.push('body = ?');
      params.push(parsed.data.body);
    }

    if (updates.length === 0) {
      return c.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'No fields provided to update' } },
        400,
      );
    }

    // Non-admin edits reset approval to pending
    if (!auth.isAdmin && existing.is_approved === 1) {
      updates.push('is_approved = ?');
      params.push(0);
    }

    params.push(id);

    const updated = await db
      .prepare(`UPDATE reviews SET ${updates.join(', ')} WHERE id = ? RETURNING *`)
      .bind(...params)
      .first();

    return c.json({ success: true, data: updated });
  });

  // ============================================================
  // DELETE /reviews/:id — Delete own review or admin delete
  // ============================================================
  router.delete('/reviews/:id', async (c: C) => {
    const db = c.env.DB;
    const auth = getAuth(c);
    if (!auth?.isAuthenticated) return unauthorized();
    const id = c.req.param('id');

    const existing = await db
      .prepare('SELECT id, customer_id FROM reviews WHERE id = ?')
      .bind(id)
      .first<{ id: string; customer_id: string }>();

    if (!existing) {
      return c.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Review not found' } },
        404,
      );
    }

    // Ownership or admin guard
    if (existing.customer_id !== auth.userId && !auth.isAdmin) {
      return c.json(
        { success: false, error: { code: 'FORBIDDEN', message: 'You can only delete your own reviews' } },
        403,
      );
    }

    await db.prepare('DELETE FROM reviews WHERE id = ?').bind(id).run();

    return c.json({ success: true, data: { id } });
  });

  // ============================================================
  // POST /reviews/:id/vote — Cast helpful/unhelpful vote
  // ============================================================
  router.post('/reviews/:id/vote', async (c: C) => {
    const db = c.env.DB;
    const auth = getAuth(c);
    if (!auth?.isAuthenticated) return unauthorized();
    const reviewId = c.req.param('id');
    const body = await c.req.json();

    const parsed = voteReviewSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: parsed.error.message } },
        400,
      );
    }

    if (!auth.userId) {
      return c.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Customer ID required' } },
        401,
      );
    }

    const review = await db
      .prepare('SELECT id FROM reviews WHERE id = ?')
      .bind(reviewId)
      .first<{ id: string }>();

    if (!review) {
      return c.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Review not found' } },
        404,
      );
    }

    // Upsert vote (delete existing first, then insert)
    await db
      .prepare('DELETE FROM connector_review_votes WHERE review_id = ? AND customer_id = ?')
      .bind(reviewId, auth.userId)
      .run();

    await db
      .prepare(
        `INSERT INTO connector_review_votes (review_id, customer_id, vote_type)
         VALUES (?, ?, ?)`,
      )
      .bind(reviewId, auth.userId, parsed.data.voteType)
      .run();

    return c.json({ success: true, data: { reviewId, voteType: parsed.data.voteType } });
  });

  // ============================================================
  // DELETE /reviews/:id/vote — Remove own vote
  // ============================================================
  router.delete('/reviews/:id/vote', async (c: C) => {
    const db = c.env.DB;
    const auth = getAuth(c);
    if (!auth?.isAuthenticated) return unauthorized();
    const reviewId = c.req.param('id');

    if (!auth.userId) {
      return c.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Customer ID required' } },
        401,
      );
    }

    await db
      .prepare('DELETE FROM connector_review_votes WHERE review_id = ? AND customer_id = ?')
      .bind(reviewId, auth.userId)
      .run();

    return c.json({ success: true, data: { reviewId } });
  });

  // ============================================================
  // PATCH /reviews/:id/moderate — Admin approve/reject review
  // ============================================================
  router.patch('/reviews/:id/moderate', async (c: C) => {
    const db = c.env.DB;
    const auth = getAuth(c);
    if (!auth?.isAuthenticated) return unauthorized();
    if (!auth.isAdmin) return forbidden();
    const id = c.req.param('id');
    const body = await c.req.json();

    const parsed = moderateReviewSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: parsed.error.message } },
        400,
      );
    }

    const review = await db
      .prepare('SELECT id FROM reviews WHERE id = ?')
      .bind(id)
      .first<{ id: string }>();

    if (!review) {
      return c.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Review not found' } },
        404,
      );
    }

    const action = parsed.data.isApproved ? 'approved' : 'rejected';

    await db
      .prepare('UPDATE reviews SET is_approved = ? WHERE id = ?')
      .bind(parsed.data.isApproved ? 1 : 0, id)
      .run();

    await db
      .prepare(
        `INSERT INTO connector_review_moderation_logs (review_id, admin_id, action, reason)
         VALUES (?, ?, ?, ?)`,
      )
      .bind(id, auth.userId ?? 'system', action, parsed.data.reason ?? null)
      .run();

    return c.json({ success: true, data: { id, isApproved: parsed.data.isApproved, action } });
  });

  // ============================================================
  // GET /reviews/product/:productId — Reviews for a product
  // ============================================================
  router.get('/reviews/product/:productId', async (c: C) => {
    const db = c.env.DB;
    const productId = c.req.param('productId');
    const rawQuery = Object.fromEntries(new URL(c.req.url).searchParams);
    const parsed = listReviewsQuerySchema
      .omit({ productId: true })
      .safeParse(rawQuery);

    if (!parsed.success) {
      return c.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: parsed.error.message } },
        400,
      );
    }

    const { page, limit, sortBy } = parsed.data;
    const offset = (page - 1) * limit;
    const orderBy = buildOrderBy(sortBy);

    const countResult = await db
      .prepare('SELECT COUNT(*) as total FROM reviews WHERE product_id = ? AND is_approved = 1')
      .bind(productId)
      .first<{ total: number }>();

    const total = countResult?.total ?? 0;

    const reviews = await db
      .prepare(
        `SELECT r.*,
                c.first_name || ' ' || c.last_name as customer_name,
                COALESCE((SELECT COUNT(*) FROM connector_review_votes v WHERE v.review_id = r.id AND v.vote_type = 'helpful'), 0) as helpful_count,
                COALESCE((SELECT COUNT(*) FROM connector_review_votes v WHERE v.review_id = r.id AND v.vote_type = 'unhelpful'), 0) as unhelpful_count
         FROM reviews r
         LEFT JOIN customers c ON c.id = r.customer_id
         WHERE r.product_id = ? AND r.is_approved = 1
         ORDER BY ${orderBy}
         LIMIT ? OFFSET ?`,
      )
      .bind(productId, limit, offset)
      .all();

    return c.json({
      success: true,
      data: reviews.results ?? [],
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  });

  // ============================================================
  // GET /reviews/product/:productId/aggregate — Rating summary
  // ============================================================
  router.get('/reviews/product/:productId/aggregate', async (c: C) => {
    const db = c.env.DB;
    const productId = c.req.param('productId');

    const aggregate = await db
      .prepare(
        `SELECT
           COUNT(*) as total_reviews,
           AVG(rating) as average_rating,
           SUM(CASE WHEN rating = 5 THEN 1 ELSE 0 END) as five_star,
           SUM(CASE WHEN rating = 4 THEN 1 ELSE 0 END) as four_star,
           SUM(CASE WHEN rating = 3 THEN 1 ELSE 0 END) as three_star,
           SUM(CASE WHEN rating = 2 THEN 1 ELSE 0 END) as two_star,
           SUM(CASE WHEN rating = 1 THEN 1 ELSE 0 END) as one_star
         FROM reviews
         WHERE product_id = ? AND is_approved = 1`,
      )
      .bind(productId)
      .first<{
        total_reviews: number;
        average_rating: number;
        five_star: number;
        four_star: number;
        three_star: number;
        two_star: number;
        one_star: number;
      }>();

    const averageRating = aggregate?.average_rating
      ? Number(Number(aggregate.average_rating).toFixed(2))
      : 0;

    return c.json({
      success: true,
      data: {
        productId,
        totalReviews: aggregate?.total_reviews ?? 0,
        averageRating,
        distribution: {
          5: aggregate?.five_star ?? 0,
          4: aggregate?.four_star ?? 0,
          3: aggregate?.three_star ?? 0,
          2: aggregate?.two_star ?? 0,
          1: aggregate?.one_star ?? 0,
        },
      },
    });
  });

  return router;
}
