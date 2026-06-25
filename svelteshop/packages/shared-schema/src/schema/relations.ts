import { relations } from 'drizzle-orm';
import {
  products,
  productVariants,
  productVariantOptions,
  productImages,
  inventory,
  categories,
  customers,
  customerAddresses,
  sessions,
  orders,
  orderItems,
  orderRefunds,
  invoices,
  reviews,
  services,
  serviceAvailability,
  bookings,
  walletTransactions,
  coupons,
  couponProducts,
  couponCategories,
  pages,
  blogPosts,
  navigationMenus,
  navigationItems,
  media,
  settings,
  shippingZones,
  shippingRules,
  taxRates,
  paymentGateways,
  emailTemplates,
  webhooks,
  activityLogs,
  carts,
  cartItems,
  searchAnalytics,
} from './tables';

// ============================================================
// CATEGORY RELATIONS
// ============================================================
export const categoriesRelations = relations(categories, ({ one, many }) => ({
  parent: one(categories, {
    fields: [categories.parentId],
    references: [categories.id],
  }),
  children: many(categories),
  products: many(products),
  couponCategories: many(couponCategories),
  navigationItems: many(navigationItems),
}));

// ============================================================
// PRODUCT RELATIONS
// ============================================================
export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
  variants: many(productVariants),
  images: many(productImages),
  inventory: many(inventory),
  reviews: many(reviews),
  orderItems: many(orderItems),
  cartItems: many(cartItems),
  couponProducts: many(couponProducts),
}));

export const productVariantsRelations = relations(productVariants, ({ one, many }) => ({
  product: one(products, {
    fields: [productVariants.productId],
    references: [products.id],
  }),
  options: many(productVariantOptions),
  inventory: many(inventory),
  orderItems: many(orderItems),
  cartItems: many(cartItems),
}));

export const productVariantOptionsRelations = relations(productVariantOptions, ({ one }) => ({
  variant: one(productVariants, {
    fields: [productVariantOptions.variantId],
    references: [productVariants.id],
  }),
}));

export const productImagesRelations = relations(productImages, ({ one }) => ({
  product: one(products, {
    fields: [productImages.productId],
    references: [products.id],
  }),
}));

export const inventoryRelations = relations(inventory, ({ one }) => ({
  product: one(products, {
    fields: [inventory.productId],
    references: [products.id],
  }),
  variant: one(productVariants, {
    fields: [inventory.variantId],
    references: [productVariants.id],
  }),
}));

// ============================================================
// CUSTOMER RELATIONS
// ============================================================
export const customersRelations = relations(customers, ({ many }) => ({
  addresses: many(customerAddresses),
  orders: many(orders),
  reviews: many(reviews),
  bookings: many(bookings),
  walletTransactions: many(walletTransactions),
  sessions: many(sessions),
  carts: many(carts),
  searchAnalytics: many(searchAnalytics),
}));

export const customerAddressesRelations = relations(customerAddresses, ({ one }) => ({
  customer: one(customers, {
    fields: [customerAddresses.customerId],
    references: [customers.id],
  }),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  customer: one(customers, {
    fields: [sessions.customerId],
    references: [customers.id],
  }),
}));

// ============================================================
// ORDER RELATIONS
// ============================================================
export const ordersRelations = relations(orders, ({ one, many }) => ({
  customer: one(customers, {
    fields: [orders.customerId],
    references: [customers.id],
  }),
  items: many(orderItems),
  refunds: many(orderRefunds),
  invoices: many(invoices),
  bookings: many(bookings),
  reviews: many(reviews),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id],
  }),
  variant: one(productVariants, {
    fields: [orderItems.variantId],
    references: [productVariants.id],
  }),
}));

export const orderRefundsRelations = relations(orderRefunds, ({ one }) => ({
  order: one(orders, {
    fields: [orderRefunds.orderId],
    references: [orders.id],
  }),
}));

export const invoicesRelations = relations(invoices, ({ one }) => ({
  order: one(orders, {
    fields: [invoices.orderId],
    references: [orders.id],
  }),
}));

// ============================================================
// REVIEW RELATIONS
// ============================================================
export const reviewsRelations = relations(reviews, ({ one }) => ({
  product: one(products, {
    fields: [reviews.productId],
    references: [products.id],
  }),
  customer: one(customers, {
    fields: [reviews.customerId],
    references: [customers.id],
  }),
  order: one(orders, {
    fields: [reviews.orderId],
    references: [orders.id],
  }),
}));

// ============================================================
// SERVICE & BOOKING RELATIONS
// ============================================================
export const servicesRelations = relations(services, ({ many }) => ({
  availability: many(serviceAvailability),
  bookings: many(bookings),
}));

export const serviceAvailabilityRelations = relations(serviceAvailability, ({ one }) => ({
  service: one(services, {
    fields: [serviceAvailability.serviceId],
    references: [services.id],
  }),
}));

export const bookingsRelations = relations(bookings, ({ one }) => ({
  service: one(services, {
    fields: [bookings.serviceId],
    references: [services.id],
  }),
  customer: one(customers, {
    fields: [bookings.customerId],
    references: [customers.id],
  }),
  order: one(orders, {
    fields: [bookings.orderId],
    references: [orders.id],
  }),
}));

// ============================================================
// WALLET RELATIONS
// ============================================================
export const walletTransactionsRelations = relations(walletTransactions, ({ one }) => ({
  customer: one(customers, {
    fields: [walletTransactions.customerId],
    references: [customers.id],
  }),
}));

// ============================================================
// COUPON RELATIONS
// ============================================================
export const couponsRelations = relations(coupons, ({ many }) => ({
  products: many(couponProducts),
  categories: many(couponCategories),
}));

export const couponProductsRelations = relations(couponProducts, ({ one }) => ({
  coupon: one(coupons, {
    fields: [couponProducts.couponId],
    references: [coupons.id],
  }),
  product: one(products, {
    fields: [couponProducts.productId],
    references: [products.id],
  }),
}));

export const couponCategoriesRelations = relations(couponCategories, ({ one }) => ({
  coupon: one(coupons, {
    fields: [couponCategories.couponId],
    references: [coupons.id],
  }),
  category: one(categories, {
    fields: [couponCategories.categoryId],
    references: [categories.id],
  }),
}));

// ============================================================
// CONTENT RELATIONS
// ============================================================
export const navigationMenusRelations = relations(navigationMenus, ({ many }) => ({
  items: many(navigationItems),
}));

export const navigationItemsRelations = relations(navigationItems, ({ one }) => ({
  menu: one(navigationMenus, {
    fields: [navigationItems.menuId],
    references: [navigationMenus.id],
  }),
  page: one(pages, {
    fields: [navigationItems.pageId],
    references: [pages.id],
  }),
  category: one(categories, {
    fields: [navigationItems.categoryId],
    references: [categories.id],
  }),
  parent: one(navigationItems, {
    fields: [navigationItems.parentId],
    references: [navigationItems.id],
  }),
}));

// ============================================================
// SHIPPING RELATIONS
// ============================================================
export const shippingZonesRelations = relations(shippingZones, ({ many }) => ({
  rules: many(shippingRules),
}));

export const shippingRulesRelations = relations(shippingRules, ({ one }) => ({
  zone: one(shippingZones, {
    fields: [shippingRules.zoneId],
    references: [shippingZones.id],
  }),
}));

// ============================================================
// CART RELATIONS
// ============================================================
export const cartsRelations = relations(carts, ({ one, many }) => ({
  customer: one(customers, {
    fields: [carts.customerId],
    references: [customers.id],
  }),
  items: many(cartItems),
}));

export const cartItemsRelations = relations(cartItems, ({ one }) => ({
  cart: one(carts, {
    fields: [cartItems.cartId],
    references: [carts.id],
  }),
  product: one(products, {
    fields: [cartItems.productId],
    references: [products.id],
  }),
  variant: one(productVariants, {
    fields: [cartItems.variantId],
    references: [productVariants.id],
  }),
}));