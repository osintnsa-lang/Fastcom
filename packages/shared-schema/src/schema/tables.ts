import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';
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
export const idColumn = () =>
  text('id')
    .notNull()
    .primaryKey()
    .default(sql`(hex(randomblob(16)))`);

// ============================================================
// PRODUCTS
// ============================================================

export const categories = sqliteTable('categories', {
  ...idColumn(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description'),
  parentId: text('parent_id'),
  imageUrl: text('image_url'),
  sortOrder: integer('sort_order').notNull().default(0),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  seoTitle: text('seo_title'),
  seoDescription: text('seo_description'),
  ...timestamps,
});

export const products = sqliteTable('products', {
  ...idColumn(),
  title: text('title').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description'),
  shortDescription: text('short_description'),
  price: real('price').notNull(),
  compareAtPrice: real('compare_at_price'),
  costPrice: real('cost_price'),
  sku: text('sku'),
  barcode: text('barcode'),
  weight: real('weight'),
  weightUnit: text('weight_unit').default('g'),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  isFeatured: integer('is_featured', { mode: 'boolean' }).notNull().default(false),
  isTaxable: integer('is_taxable', { mode: 'boolean' }).notNull().default(true),
  categoryId: text('category_id').references(() => categories.id, { onDelete: 'set null' }),
  seoTitle: text('seo_title'),
  seoDescription: text('seo_description'),
  ogImageUrl: text('og_image_url'),
  metaKeywords: text('meta_keywords'),
  ...timestamps,
});

export const productVariants = sqliteTable('product_variants', {
  ...idColumn(),
  productId: text('product_id')
    .notNull()
    .references(() => products.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  sku: text('sku'),
  price: real('price'),
  compareAtPrice: real('compare_at_price'),
  weight: real('weight'),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  ...timestamps,
});

export const productVariantOptions = sqliteTable('product_variant_options', {
  ...idColumn(),
  variantId: text('variant_id')
    .notNull()
    .references(() => productVariants.id, { onDelete: 'cascade' }),
  name: text('name').notNull(), // e.g. "Size", "Color"
  value: text('value').notNull(), // e.g. "Large", "Red"
  ...timestamps,
});

export const productImages = sqliteTable('product_images', {
  ...idColumn(),
  productId: text('product_id')
    .notNull()
    .references(() => products.id, { onDelete: 'cascade' }),
  url: text('url').notNull(),
  alt: text('alt'),
  sortOrder: integer('sort_order').notNull().default(0),
  isPrimary: integer('is_primary', { mode: 'boolean' }).notNull().default(false),
  ...timestamps,
});

export const inventory = sqliteTable('inventory', {
  ...idColumn(),
  productId: text('product_id')
    .notNull()
    .references(() => products.id, { onDelete: 'cascade' }),
  variantId: text('variant_id').references(() => productVariants.id, { onDelete: 'cascade' }),
  quantity: integer('quantity').notNull().default(0),
  lowStockThreshold: integer('low_stock_threshold').notNull().default(5),
  isTracked: integer('is_tracked', { mode: 'boolean' }).notNull().default(true),
  ...timestamps,
});

// ============================================================
// CUSTOMERS & AUTH
// ============================================================

export const customers = sqliteTable('customers', {
  ...idColumn(),
  email: text('email').notNull().unique(),
  phone: text('phone'),
  firstName: text('first_name'),
  lastName: text('last_name'),
  isGuest: integer('is_guest', { mode: 'boolean' }).notNull().default(false),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  lastLoginAt: text('last_login_at'),
  ...timestamps,
});

export const customerAddresses = sqliteTable('customer_addresses', {
  ...idColumn(),
  customerId: text('customer_id')
    .notNull()
    .references(() => customers.id, { onDelete: 'cascade' }),
  label: text('label').default('Home'),
  firstName: text('first_name'),
  lastName: text('last_name'),
  company: text('company'),
  addressLine1: text('address_line_1').notNull(),
  addressLine2: text('address_line_2'),
  city: text('city').notNull(),
  state: text('state'),
  postalCode: text('postal_code'),
  country: text('country').notNull().default('US'),
  phone: text('phone'),
  isDefault: integer('is_default', { mode: 'boolean' }).notNull().default(false),
  isBilling: integer('is_billing', { mode: 'boolean' }).notNull().default(false),
  ...timestamps,
});

export const sessions = sqliteTable('sessions', {
  ...idColumn(),
  customerId: text('customer_id').references(() => customers.id, { onDelete: 'cascade' }),
  token: text('token').notNull().unique(),
  expiresAt: text('expires_at').notNull(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  ...timestamps,
});

// ============================================================
// ORDERS
// ============================================================

export const orders = sqliteTable('orders', {
  ...idColumn(),
  orderNumber: text('order_number').notNull().unique(),
  customerId: text('customer_id').references(() => customers.id, { onDelete: 'set null' }),
  email: text('email').notNull(),
  phone: text('phone'),
  status: text('status').notNull().default('pending'), // pending, confirmed, processing, shipped, delivered, cancelled, refunded
  paymentStatus: text('payment_status').notNull().default('pending'), // pending, paid, failed, refunded, partially_refunded
  fulfillmentStatus: text('fulfillment_status').notNull().default('unfulfilled'), // unfulfilled, partially_fulfilled, fulfilled
  currency: text('currency').notNull().default('USD'),
  subtotal: real('subtotal').notNull(),
  shippingCost: real('shipping_cost').notNull().default(0),
  taxAmount: real('tax_amount').notNull().default(0),
  discountAmount: real('discount_amount').notNull().default(0),
  walletAmount: real('wallet_amount').notNull().default(0),
  total: real('total').notNull(),
  promoCode: text('promo_code'),
  shippingAddressId: text('shipping_address_id'),
  billingAddressId: text('billing_address_id'),
  notes: text('notes'),
  internalNotes: text('internal_notes'),
  trackingNumber: text('tracking_number'),
  shippedAt: text('shipped_at'),
  deliveredAt: text('delivered_at'),
  cancelledAt: text('cancelled_at'),
  refundedAt: text('refunded_at'),
  ...timestamps,
});

export const orderItems = sqliteTable('order_items', {
  ...idColumn(),
  orderId: text('order_id')
    .notNull()
    .references(() => orders.id, { onDelete: 'cascade' }),
  productId: text('product_id').references(() => products.id, { onDelete: 'set null' }),
  variantId: text('variant_id').references(() => productVariants.id, { onDelete: 'set null' }),
  productName: text('product_name').notNull(),
  variantName: text('variant_name'),
  sku: text('sku'),
  quantity: integer('quantity').notNull(),
  unitPrice: real('unit_price').notNull(),
  totalPrice: real('total_price').notNull(),
  imageUrl: text('image_url'),
  ...timestamps,
});

export const orderRefunds = sqliteTable('order_refunds', {
  ...idColumn(),
  orderId: text('order_id')
    .notNull()
    .references(() => orders.id, { onDelete: 'cascade' }),
  amount: real('amount').notNull(),
  reason: text('reason'),
  status: text('status').notNull().default('pending'), // pending, completed, failed
  processedAt: text('processed_at'),
  ...timestamps,
});

export const invoices = sqliteTable('invoices', {
  ...idColumn(),
  orderId: text('order_id')
    .notNull()
    .references(() => orders.id, { onDelete: 'cascade' }),
  invoiceNumber: text('invoice_number').notNull().unique(),
  pdfUrl: text('pdf_url'),
  dueDate: text('due_date'),
  paidAt: text('paid_at'),
  ...timestamps,
});

// ============================================================
// REVIEWS
// ============================================================

export const reviews = sqliteTable('reviews', {
  ...idColumn(),
  productId: text('product_id')
    .notNull()
    .references(() => products.id, { onDelete: 'cascade' }),
  customerId: text('customer_id').references(() => customers.id, { onDelete: 'set null' }),
  orderId: text('order_id').references(() => orders.id, { onDelete: 'set null' }),
  rating: integer('rating').notNull(), // 1-5
  title: text('title'),
  body: text('body'),
  isApproved: integer('is_approved', { mode: 'boolean' }).notNull().default(false),
  ...timestamps,
});

// ============================================================
// SERVICES & BOOKINGS
// ============================================================

export const services = sqliteTable('services', {
  ...idColumn(),
  title: text('title').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description'),
  price: real('price').notNull(),
  durationMinutes: integer('duration_minutes').notNull(),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  maxBookingsPerSlot: integer('max_bookings_per_slot').notNull().default(1),
  bufferMinutes: integer('buffer_minutes').notNull().default(0),
  ...timestamps,
});

export const serviceAvailability = sqliteTable('service_availability', {
  ...idColumn(),
  serviceId: text('service_id')
    .notNull()
    .references(() => services.id, { onDelete: 'cascade' }),
  dayOfWeek: integer('day_of_week').notNull(), // 0=Sun, 1=Mon, ..., 6=Sat
  startTime: text('start_time').notNull(), // e.g. "09:00"
  endTime: text('end_time').notNull(), // e.g. "17:00"
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  ...timestamps,
});

export const bookings = sqliteTable('bookings', {
  ...idColumn(),
  serviceId: text('service_id')
    .notNull()
    .references(() => services.id, { onDelete: 'cascade' }),
  customerId: text('customer_id').references(() => customers.id, { onDelete: 'set null' }),
  orderId: text('order_id').references(() => orders.id, { onDelete: 'set null' }),
  customerName: text('customer_name').notNull(),
  customerEmail: text('customer_email').notNull(),
  customerPhone: text('customer_phone'),
  startTime: text('start_time').notNull(),
  endTime: text('end_time').notNull(),
  status: text('status').notNull().default('pending'), // pending, confirmed, completed, cancelled, no_show
  notes: text('notes'),
  ...timestamps,
});

// ============================================================
// WALLET
// ============================================================

export const walletTransactions = sqliteTable('wallet_transactions', {
  ...idColumn(),
  customerId: text('customer_id')
    .notNull()
    .references(() => customers.id, { onDelete: 'cascade' }),
  type: text('type').notNull(), // credit, debit, top_up, refund, loyalty_bonus
  amount: real('amount').notNull(),
  balance: real('balance').notNull(),
  reference: text('reference'), // e.g. order ID, top-up ID
  description: text('description'),
  ...timestamps,
});

// ============================================================
// COUPONS & PROMOTIONS
// ============================================================

export const coupons = sqliteTable('coupons', {
  ...idColumn(),
  code: text('code').notNull().unique(),
  description: text('description'),
  discountType: text('discount_type').notNull(), // percentage, fixed_amount, free_shipping
  discountValue: real('discount_value').notNull(),
  minOrderAmount: real('min_order_amount'),
  maxUses: integer('max_uses'),
  usedCount: integer('used_count').notNull().default(0),
  maxUsesPerCustomer: integer('max_uses_per_customer').default(1),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  startsAt: text('starts_at'),
  expiresAt: text('expires_at'),
  appliesTo: text('applies_to').default('all'), // all, specific_products, specific_categories
  ...timestamps,
});

export const couponProducts = sqliteTable('coupon_products', {
  ...idColumn(),
  couponId: text('coupon_id')
    .notNull()
    .references(() => coupons.id, { onDelete: 'cascade' }),
  productId: text('product_id')
    .notNull()
    .references(() => products.id, { onDelete: 'cascade' }),
  ...timestamps,
});

export const couponCategories = sqliteTable('coupon_categories', {
  ...idColumn(),
  couponId: text('coupon_id')
    .notNull()
    .references(() => coupons.id, { onDelete: 'cascade' }),
  categoryId: text('category_id')
    .notNull()
    .references(() => categories.id, { onDelete: 'cascade' }),
  ...timestamps,
});

// ============================================================
// CONTENT
// ============================================================

export const pages = sqliteTable('pages', {
  ...idColumn(),
  title: text('title').notNull(),
  slug: text('slug').notNull().unique(),
  content: text('content'),
  metaDescription: text('meta_description'),
  isPublished: integer('is_published', { mode: 'boolean' }).notNull().default(false),
  publishedAt: text('published_at'),
  sortOrder: integer('sort_order').notNull().default(0),
  ...timestamps,
});

export const blogPosts = sqliteTable('blog_posts', {
  ...idColumn(),
  title: text('title').notNull(),
  slug: text('slug').notNull().unique(),
  excerpt: text('excerpt'),
  content: text('content'),
  featuredImageUrl: text('featured_image_url'),
  isPublished: integer('is_published', { mode: 'boolean' }).notNull().default(false),
  publishedAt: text('published_at'),
  authorName: text('author_name'),
  seoTitle: text('seo_title'),
  seoDescription: text('seo_description'),
  ...timestamps,
});

export const navigationMenus = sqliteTable('navigation_menus', {
  ...idColumn(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  location: text('location').notNull().default('header'), // header, footer, sidebar
  ...timestamps,
});

export const navigationItems = sqliteTable('navigation_items', {
  ...idColumn(),
  menuId: text('menu_id')
    .notNull()
    .references(() => navigationMenus.id, { onDelete: 'cascade' }),
  label: text('label').notNull(),
  url: text('url'),
  pageId: text('page_id').references(() => pages.id, { onDelete: 'set null' }),
  categoryId: text('category_id').references(() => categories.id, { onDelete: 'set null' }),
  parentId: text('parent_id'),
  sortOrder: integer('sort_order').notNull().default(0),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  ...timestamps,
});

// ============================================================
// MEDIA
// ============================================================

export const media = sqliteTable('media', {
  ...idColumn(),
  filename: text('filename').notNull(),
  originalName: text('original_name').notNull(),
  mimeType: text('mime_type').notNull(),
  size: integer('size').notNull(),
  url: text('url').notNull(),
  alt: text('alt'),
  width: integer('width'),
  height: integer('height'),
  folder: text('folder').default('/'),
  ...timestamps,
});

// ============================================================
// CONFIGURATION & SETTINGS
// ============================================================

export const settings = sqliteTable('settings', {
  ...idColumn(),
  key: text('key').notNull().unique(),
  value: text('value').notNull(), // JSON-encoded
  group: text('group').notNull().default('general'), // general, shipping, tax, payment, email, seo, integrations
  isEncrypted: integer('is_encrypted', { mode: 'boolean' }).notNull().default(false),
  ...timestamps,
});

export const shippingZones = sqliteTable('shipping_zones', {
  ...idColumn(),
  name: text('name').notNull(),
  countries: text('countries').notNull(), // JSON array of country codes
  regions: text('regions'), // JSON array of region codes (optional)
  ...timestamps,
});

export const shippingRules = sqliteTable('shipping_rules', {
  ...idColumn(),
  zoneId: text('zone_id')
    .notNull()
    .references(() => shippingZones.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  type: text('type').notNull(), // flat_rate, free_shipping, weight_based, price_based
  rate: real('rate').notNull().default(0),
  minWeight: real('min_weight'),
  maxWeight: real('max_weight'),
  minOrderAmount: real('min_order_amount'),
  maxOrderAmount: real('max_order_amount'),
  ...timestamps,
});

export const taxRates = sqliteTable('tax_rates', {
  ...idColumn(),
  name: text('name').notNull(),
  country: text('country').notNull().default('US'),
  state: text('state'),
  city: text('city'),
  zipCode: text('zip_code'),
  rate: real('rate').notNull(), // percentage, e.g. 8.5 for 8.5%
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  priority: integer('priority').notNull().default(0),
  ...timestamps,
});

export const paymentGateways = sqliteTable('payment_gateways', {
  ...idColumn(),
  code: text('code').notNull().unique(), // stripe, paypal, etc.
  name: text('name').notNull(),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(false),
  config: text('config'), // JSON-encoded configuration
  sortOrder: integer('sort_order').notNull().default(0),
  ...timestamps,
});

export const emailTemplates = sqliteTable('email_templates', {
  ...idColumn(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  subject: text('subject').notNull(),
  bodyHtml: text('body_html').notNull(),
  bodyText: text('body_text'),
  variables: text('variables'), // JSON array of variable names
  ...timestamps,
});

// ============================================================
// WEBHOOKS
// ============================================================

export const webhooks = sqliteTable('webhooks', {
  ...idColumn(),
  name: text('name').notNull(),
  url: text('url').notNull(),
  events: text('events').notNull(), // JSON array of event types
  secret: text('secret'),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  lastTriggeredAt: text('last_triggered_at'),
  failureCount: integer('failure_count').notNull().default(0),
  ...timestamps,
});

// ============================================================
// ACTIVITY LOGS
// ============================================================

export const activityLogs = sqliteTable('activity_logs', {
  ...idColumn(),
  actorType: text('actor_type').notNull(), // customer, admin, system
  actorId: text('actor_id'),
  action: text('action').notNull(), // e.g. "order.created", "product.updated"
  entityType: text('entity_type').notNull(), // order, product, customer, etc.
  entityId: text('entity_id'),
  metadata: text('metadata'), // JSON-encoded extra data
  ipAddress: text('ip_address'),
  ...timestamps,
});

// ============================================================
// CART (for abandoned cart tracking)
// ============================================================

export const carts = sqliteTable('carts', {
  ...idColumn(),
  customerId: text('customer_id').references(() => customers.id, { onDelete: 'set null' }),
  sessionToken: text('session_token'),
  email: text('email'),
  promoCode: text('promo_code'),
  notes: text('notes'),
  abandonedAt: text('abandoned_at'),
  recoveredAt: text('recovered_at'),
  isAbandoned: integer('is_abandoned', { mode: 'boolean' }).notNull().default(false),
  recoveryEmailSent: integer('recovery_email_sent', { mode: 'boolean' }).notNull().default(false),
  ...timestamps,
});

export const cartItems = sqliteTable('cart_items', {
  ...idColumn(),
  cartId: text('cart_id')
    .notNull()
    .references(() => carts.id, { onDelete: 'cascade' }),
  productId: text('product_id').references(() => products.id, { onDelete: 'set null' }),
  variantId: text('variant_id').references(() => productVariants.id, { onDelete: 'set null' }),
  quantity: integer('quantity').notNull(),
  price: real('price').notNull(),
  ...timestamps,
});

// ============================================================
// SEARCH ANALYTICS
// ============================================================

export const searchAnalytics = sqliteTable('search_analytics', {
  ...idColumn(),
  query: text('query').notNull(),
  resultsCount: integer('results_count').notNull().default(0),
  isNoResult: integer('is_no_result', { mode: 'boolean' }).notNull().default(false),
  customerId: text('customer_id').references(() => customers.id, { onDelete: 'set null' }),
  sessionToken: text('session_token'),
  ...timestamps,
});