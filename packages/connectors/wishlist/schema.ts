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
 * Wishlists table — a named collection of saved products per customer.
 */
export const wishlists = sqliteTable('connector_wishlists', {
  id: idColumn(),
  customerId: text('customer_id')
    .notNull()
    .references(() => customersRef.id, { onDelete: 'cascade' }),
  name: text('name').notNull().default('Default'),
  isPublic: integer('is_public', { mode: 'boolean' }).notNull().default(false),
  ...timestamps,
});

/**
 * Wishlist items — individual products saved within a wishlist.
 */
export const wishlistItems = sqliteTable('connector_wishlist_items', {
  id: idColumn(),
  wishlistId: text('wishlist_id')
    .notNull()
    .references(() => wishlists.id, { onDelete: 'cascade' }),
  productId: text('product_id')
    .notNull()
    .references(() => productsRef.id, { onDelete: 'cascade' }),
  variantId: text('variant_id'),
  addedAt: text('added_at')
    .notNull()
    .default(sql`(current_timestamp)`),
});

// ============================================================
// Relations
// ============================================================

export const wishlistsRelations = relations(wishlists, ({ one, many }) => ({
  customer: one(customersRef, {
    fields: [wishlists.customerId],
    references: [customersRef.id],
  }),
  items: many(wishlistItems),
}));

export const wishlistItemsRelations = relations(wishlistItems, ({ one }) => ({
  wishlist: one(wishlists, {
    fields: [wishlistItems.wishlistId],
    references: [wishlists.id],
  }),
  product: one(productsRef, {
    fields: [wishlistItems.productId],
    references: [productsRef.id],
  }),
}));

// ============================================================
// References to core tables (type-safe, no actual table creation)
// These are used purely for foreign key typing in relations.
// The actual core tables exist in packages/shared-schema.
// ============================================================

const customersRef = sqliteTable('customers', {
  id: text('id').notNull().primaryKey(),
});
const productsRef = sqliteTable('products', {
  id: text('id').notNull().primaryKey(),
});