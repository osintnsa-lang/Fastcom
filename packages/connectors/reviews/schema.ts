import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
import { relations, sql } from 'drizzle-orm';

// Helper: common timestamp columns
export const timestamps = {
  createdAt: text('created_at')
    .notNull()
    .default(sql`(current_timestamp)`),
  updatedAt: text('updated_at')
    .notNull()
    .default(sql`(current_timestamp)`),
};

// Helper: common id column
const idColumn = () =>
  text('id')
    .notNull()
    .primaryKey()
    .default(sql`(hex(randomblob(16)))`);

/**
 * Review votes — customers can mark reviews as helpful or unhelpful.
 * Extension table for the core `reviews` table.
 */
export const reviewVotes = sqliteTable('connector_review_votes', {
  id: idColumn(),
  reviewId: text('review_id')
    .notNull()
    .references(() => reviewsRef.id, { onDelete: 'cascade' }),
  customerId: text('customer_id')
    .notNull()
    .references(() => customersRef.id, { onDelete: 'cascade' }),
  voteType: text('vote_type').notNull(), // 'helpful' | 'unhelpful'
  ...timestamps,
});

/**
 * Review moderation logs — audit trail for admin approve/reject actions.
 * Extension table for the core `reviews` table.
 */
export const reviewModerationLogs = sqliteTable('connector_review_moderation_logs', {
  id: idColumn(),
  reviewId: text('review_id')
    .notNull()
    .references(() => reviewsRef.id, { onDelete: 'cascade' }),
  adminId: text('admin_id').notNull(),
  action: text('action').notNull(), // 'approved' | 'rejected' | 'edited'
  reason: text('reason'),
  ...timestamps,
});

// ============================================================
// Relations
// ============================================================

export const reviewVotesRelations = relations(reviewVotes, ({ one }) => ({
  review: one(reviewsRef, {
    fields: [reviewVotes.reviewId],
    references: [reviewsRef.id],
  }),
  customer: one(customersRef, {
    fields: [reviewVotes.customerId],
    references: [customersRef.id],
  }),
}));

export const reviewModerationLogsRelations = relations(reviewModerationLogs, ({ one }) => ({
  review: one(reviewsRef, {
    fields: [reviewModerationLogs.reviewId],
    references: [reviewsRef.id],
  }),
}));

// ============================================================
// References to core tables (type-safe, no actual table creation)
// These are used purely for foreign key typing in relations.
// The actual core tables exist in packages/shared-schema.
// ============================================================

const reviewsRef = sqliteTable('reviews', {
  id: text('id').notNull().primaryKey(),
  productId: text('product_id').notNull(),
  customerId: text('customer_id'),
  orderId: text('order_id'),
  rating: integer('rating').notNull(),
  title: text('title'),
  body: text('body'),
  isApproved: integer('is_approved', { mode: 'boolean' }).notNull().default(false),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

const customersRef = sqliteTable('customers', {
  id: text('id').notNull().primaryKey(),
});
