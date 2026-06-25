import { z } from 'zod';

// ============================================================
// UTILITY SCHEMAS
// ============================================================

export const idSchema = z.string().min(1, 'ID is required');
export const slugSchema = z
  .string()
  .min(1)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Must be a valid slug');
export const emailSchema = z.string().email('Invalid email address');
export const phoneSchema = z.string().optional();
export const timestampSchema = z.string().datetime().optional();

// ============================================================
// CATEGORY SCHEMAS
// ============================================================

export const createCategorySchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  slug: slugSchema,
  description: z.string().optional(),
  parentId: idSchema.optional(),
  imageUrl: z.string().url().optional(),
  sortOrder: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
  seoTitle: z.string().max(255).optional(),
  seoDescription: z.string().max(500).optional(),
});

export const updateCategorySchema = createCategorySchema.partial();

// ============================================================
// PRODUCT SCHEMAS
// ============================================================

export const createProductSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255),
  slug: slugSchema,
  description: z.string().optional(),
  shortDescription: z.string().max(500).optional(),
  price: z.number().positive('Price must be positive'),
  compareAtPrice: z.number().positive().optional(),
  costPrice: z.number().positive().optional(),
  sku: z.string().optional(),
  barcode: z.string().optional(),
  weight: z.number().positive().optional(),
  weightUnit: z.enum(['g', 'kg', 'oz', 'lb']).default('g'),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  isTaxable: z.boolean().default(true),
  categoryId: idSchema.optional(),
  seoTitle: z.string().max(255).optional(),
  seoDescription: z.string().max(500).optional(),
  ogImageUrl: z.string().url().optional(),
  metaKeywords: z.string().optional(),
});

export const updateProductSchema = createProductSchema.partial();

export const createProductVariantSchema = z.object({
  productId: idSchema,
  name: z.string().min(1, 'Variant name is required'),
  sku: z.string().optional(),
  price: z.number().positive().optional(),
  compareAtPrice: z.number().positive().optional(),
  weight: z.number().positive().optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(0),
});

export const updateProductVariantSchema = createProductVariantSchema.partial();

export const createProductImageSchema = z.object({
  productId: idSchema,
  url: z.string().url('Must be a valid URL'),
  alt: z.string().optional(),
  sortOrder: z.number().int().min(0).default(0),
  isPrimary: z.boolean().default(false),
});

export const updateInventorySchema = z.object({
  quantity: z.number().int().min(0),
  lowStockThreshold: z.number().int().min(0).default(5),
  isTracked: z.boolean().default(true),
});

// ============================================================
// CUSTOMER SCHEMAS
// ============================================================

export const createCustomerSchema = z.object({
  email: emailSchema,
  phone: phoneSchema,
  firstName: z.string().max(255).optional(),
  lastName: z.string().max(255).optional(),
  isGuest: z.boolean().default(false),
});

export const updateCustomerSchema = createCustomerSchema.partial();

export const createCustomerAddressSchema = z.object({
  customerId: idSchema,
  label: z.string().default('Home'),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  company: z.string().optional(),
  addressLine1: z.string().min(1, 'Address is required'),
  addressLine2: z.string().optional(),
  city: z.string().min(1, 'City is required'),
  state: z.string().optional(),
  postalCode: z.string().optional(),
  country: z.string().default('US'),
  phone: phoneSchema,
  isDefault: z.boolean().default(false),
  isBilling: z.boolean().default(false),
});

export const updateCustomerAddressSchema = createCustomerAddressSchema.partial();

// ============================================================
// ORDER SCHEMAS
// ============================================================

export const orderStatusSchema = z.enum([
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
  'refunded',
]);

export const paymentStatusSchema = z.enum([
  'pending',
  'paid',
  'failed',
  'refunded',
  'partially_refunded',
]);

export const fulfillmentStatusSchema = z.enum([
  'unfulfilled',
  'partially_fulfilled',
  'fulfilled',
]);

export const createOrderItemSchema = z.object({
  productId: idSchema.optional(),
  variantId: idSchema.optional(),
  productName: z.string().min(1),
  variantName: z.string().optional(),
  sku: z.string().optional(),
  quantity: z.number().int().positive(),
  unitPrice: z.number().positive(),
  totalPrice: z.number().positive(),
  imageUrl: z.string().url().optional(),
});

export const createOrderSchema = z.object({
  customerId: idSchema.optional(),
  email: emailSchema,
  phone: phoneSchema,
  currency: z.string().default('USD'),
  subtotal: z.number().min(0),
  shippingCost: z.number().min(0).default(0),
  taxAmount: z.number().min(0).default(0),
  discountAmount: z.number().min(0).default(0),
  walletAmount: z.number().min(0).default(0),
  total: z.number().min(0),
  promoCode: z.string().optional(),
  shippingAddressId: idSchema.optional(),
  billingAddressId: idSchema.optional(),
  notes: z.string().optional(),
  items: z.array(createOrderItemSchema).min(1, 'At least one item required'),
});

export const updateOrderStatusSchema = z.object({
  status: orderStatusSchema,
  notes: z.string().optional(),
});

export const updatePaymentStatusSchema = z.object({
  paymentStatus: paymentStatusSchema,
});

export const refundOrderSchema = z.object({
  amount: z.number().positive(),
  reason: z.string().optional(),
});

// ============================================================
// REVIEW SCHEMAS
// ============================================================

export const createReviewSchema = z.object({
  productId: idSchema,
  customerId: idSchema.optional(),
  orderId: idSchema.optional(),
  rating: z.number().int().min(1).max(5),
  title: z.string().max(255).optional(),
  body: z.string().max(2000).optional(),
});

export const updateReviewSchema = createReviewSchema.partial();

// ============================================================
// SERVICE & BOOKING SCHEMAS
// ============================================================

export const createServiceSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  slug: slugSchema,
  description: z.string().optional(),
  price: z.number().positive(),
  durationMinutes: z.number().int().positive(),
  isActive: z.boolean().default(true),
  maxBookingsPerSlot: z.number().int().positive().default(1),
  bufferMinutes: z.number().int().min(0).default(0),
});

export const updateServiceSchema = createServiceSchema.partial();

export const createBookingSchema = z.object({
  serviceId: idSchema,
  customerId: idSchema.optional(),
  orderId: idSchema.optional(),
  customerName: z.string().min(1, 'Name is required'),
  customerEmail: emailSchema,
  customerPhone: phoneSchema,
  startTime: z.string().datetime(),
  endTime: z.string().datetime(),
  notes: z.string().optional(),
});

export const updateBookingStatusSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'completed', 'cancelled', 'no_show']),
});

// ============================================================
// WALLET SCHEMAS
// ============================================================

export const walletTransactionTypeSchema = z.enum([
  'credit',
  'debit',
  'top_up',
  'refund',
  'loyalty_bonus',
]);

export const createWalletTransactionSchema = z.object({
  customerId: idSchema,
  type: walletTransactionTypeSchema,
  amount: z.number().positive(),
  reference: z.string().optional(),
  description: z.string().optional(),
});

export const topUpWalletSchema = z.object({
  customerId: idSchema,
  amount: z.number().positive('Amount must be positive'),
  description: z.string().optional(),
});

// ============================================================
// COUPON SCHEMAS
// ============================================================

export const discountTypeSchema = z.enum(['percentage', 'fixed_amount', 'free_shipping']);

export const createCouponSchema = z.object({
  code: z.string().min(1).max(50).transform((v) => v.toUpperCase()),
  description: z.string().optional(),
  discountType: discountTypeSchema,
  discountValue: z.number().positive(),
  minOrderAmount: z.number().min(0).optional(),
  maxUses: z.number().int().positive().optional(),
  maxUsesPerCustomer: z.number().int().positive().default(1),
  isActive: z.boolean().default(true),
  startsAt: z.string().datetime().optional(),
  expiresAt: z.string().datetime().optional(),
  appliesTo: z.enum(['all', 'specific_products', 'specific_categories']).default('all'),
});

export const updateCouponSchema = createCouponSchema.partial();

// ============================================================
// CONTENT SCHEMAS
// ============================================================

export const createPageSchema = z.object({
  title: z.string().min(1),
  slug: slugSchema,
  content: z.string().optional(),
  metaDescription: z.string().max(500).optional(),
  isPublished: z.boolean().default(false),
  publishedAt: z.string().datetime().optional(),
  sortOrder: z.number().int().min(0).default(0),
});

export const updatePageSchema = createPageSchema.partial();

export const createBlogPostSchema = z.object({
  title: z.string().min(1),
  slug: slugSchema,
  excerpt: z.string().max(500).optional(),
  content: z.string().optional(),
  featuredImageUrl: z.string().url().optional(),
  isPublished: z.boolean().default(false),
  publishedAt: z.string().datetime().optional(),
  authorName: z.string().optional(),
  seoTitle: z.string().max(255).optional(),
  seoDescription: z.string().max(500).optional(),
});

export const updateBlogPostSchema = createBlogPostSchema.partial();

// ============================================================
// SETTINGS SCHEMAS
// ============================================================

export const createSettingSchema = z.object({
  key: z.string().min(1),
  value: z.string().min(1),
  group: z.string().default('general'),
  isEncrypted: z.boolean().default(false),
});

export const updateSettingSchema = createSettingSchema.partial();

export const createShippingZoneSchema = z.object({
  name: z.string().min(1),
  countries: z.array(z.string().length(2)),
  regions: z.array(z.string()).optional(),
});

export const createShippingRuleSchema = z.object({
  zoneId: idSchema,
  name: z.string().min(1),
  type: z.enum(['flat_rate', 'free_shipping', 'weight_based', 'price_based']),
  rate: z.number().min(0).default(0),
  minWeight: z.number().positive().optional(),
  maxWeight: z.number().positive().optional(),
  minOrderAmount: z.number().min(0).optional(),
  maxOrderAmount: z.number().min(0).optional(),
});

export const createTaxRateSchema = z.object({
  name: z.string().min(1),
  country: z.string().length(2).default('US'),
  state: z.string().optional(),
  city: z.string().optional(),
  zipCode: z.string().optional(),
  rate: z.number().min(0).max(100),
  isActive: z.boolean().default(true),
  priority: z.number().int().min(0).default(0),
});

export const createPaymentGatewaySchema = z.object({
  code: z.string().min(1),
  name: z.string().min(1),
  isActive: z.boolean().default(false),
  config: z.record(z.unknown()).optional(),
  sortOrder: z.number().int().min(0).default(0),
});

// ============================================================
// WEBHOOK SCHEMAS
// ============================================================

export const createWebhookSchema = z.object({
  name: z.string().min(1),
  url: z.string().url(),
  events: z.array(z.string()).min(1),
  secret: z.string().optional(),
  isActive: z.boolean().default(true),
});

export const updateWebhookSchema = createWebhookSchema.partial();

// ============================================================
// MEDIA SCHEMAS
// ============================================================

export const createMediaSchema = z.object({
  filename: z.string().min(1),
  originalName: z.string().min(1),
  mimeType: z.string().min(1),
  size: z.number().int().positive(),
  url: z.string().url(),
  alt: z.string().optional(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  folder: z.string().default('/'),
});

// ============================================================
// CART SCHEMAS
// ============================================================

export const addToCartSchema = z.object({
  productId: idSchema,
  variantId: idSchema.optional(),
  quantity: z.number().int().positive().default(1),
});

export const updateCartItemSchema = z.object({
  quantity: z.number().int().min(0),
});

// ============================================================
// SEARCH SCHEMAS
// ============================================================

export const searchQuerySchema = z.object({
  q: z.string().min(1),
  categoryId: idSchema.optional(),
  minPrice: z.number().min(0).optional(),
  maxPrice: z.number().min(0).optional(),
  sortBy: z.enum(['relevance', 'price_asc', 'price_desc', 'newest', 'name_asc']).default('relevance'),
  page: z.number().int().positive().default(1),
  limit: z.number().int().min(1).max(100).default(20),
});

// ============================================================
// AUTH SCHEMAS
// ============================================================

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(8),
});

export const registerSchema = z.object({
  email: emailSchema,
  password: z.string().min(8, 'Password must be at least 8 characters'),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  phone: phoneSchema,
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(8),
});

// ============================================================
// PAGINATION SCHEMA
// ============================================================

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});