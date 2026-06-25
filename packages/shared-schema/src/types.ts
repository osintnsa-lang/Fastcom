// ============================================================
// SHARED TYPES
// ============================================================

// Generic pagination types
export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

// Cache-related types
export interface CacheConfig {
  ttl: number;
  namespace: string;
  tags?: string[];
}

export interface CacheEntry<T> {
  data: T;
  expiresAt: number;
  tags: string[];
}

export type EntityCacheKey =
  | 'product'
  | 'category'
  | 'customer'
  | 'order'
  | 'setting'
  | 'coupon'
  | 'page'
  | 'blog'
  | 'service'
  | 'media';

export interface CacheOptions {
  ttl?: number;
  tags?: string[];
  bypass?: boolean;
}

// Auth types
export interface SessionInfo {
  id: string;
  customerId?: string;
  isAdmin: boolean;
  expiresAt: string;
}

export interface AuthUser {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: 'customer' | 'admin' | 'super_admin';
}

// Webhook event types
export type WebhookEvent =
  | 'order.created'
  | 'order.updated'
  | 'order.cancelled'
  | 'order.refunded'
  | 'product.created'
  | 'product.updated'
  | 'product.deleted'
  | 'customer.created'
  | 'customer.updated'
  | 'booking.created'
  | 'booking.updated'
  | 'booking.cancelled'
  | 'review.created';

// Activity log action types
export type ActivityAction =
  | 'create'
  | 'update'
  | 'delete'
  | 'login'
  | 'logout'
  | 'refund'
  | 'cancel'
  | 'ship'
  | 'fulfill'
  | 'top_up'
  | 'export'
  | 'import';

// Search types
export interface SearchResult {
  id: string;
  title: string;
  slug: string;
  description?: string;
  price?: number;
  compareAtPrice?: number;
  imageUrl?: string;
  categoryName?: string;
  relevance?: number;
}

// Analytics types
export interface SalesSummary {
  totalSales: number;
  totalOrders: number;
  averageOrderValue: number;
  totalRefunds: number;
  netRevenue: number;
}

export interface DashboardStats {
  totalProducts: number;
  totalOrders: number;
  totalCustomers: number;
  totalRevenue: number;
  pendingOrders: number;
  lowStockItems: number;
  abandonedCarts: number;
  recentOrders: number;
}

// Environment type
export interface WorkerEnv {
  DB: D1Database;
  KV_CACHE: KVNamespace;
  MEDIA_BUCKET: R2Bucket;
  ENVIRONMENT: string;
  CACHE_TTL_DEFAULT?: string;
  CACHE_TTL_PRODUCT?: string;
  CACHE_TTL_CATEGORY?: string;
  CACHE_TTL_SETTINGS?: string;
  [key: string]: unknown;
}

// Settings group types
export interface EmailSettings {
  provider: 'sendgrid' | 'resend' | 'smtp';
  apiKey?: string;
  fromEmail: string;
  fromName: string;
}

export interface PaymentSettings {
  currency: string;
  defaultGateway: string;
}

export interface SEOIntegrationSettings {
  googleVerificationCode?: string;
  googleAnalyticsId?: string;
  googleTagManagerId?: string;
  facebookPixelId?: string;
  customHeadScripts?: string;
  customBodyScripts?: string;
}

// D1 result type helper
export type D1Result<T> = {
  success: boolean;
  meta: {
    duration: number;
    changes?: number;
    last_row_id?: number;
    served_by?: string;
    served_by_primary?: boolean;
  };
  results?: T[];
};

// Connector extension point types (used by Connector Registry)
export interface SidebarItem {
  id: string;
  label: string;
  icon: string;
  href: string;
  parentId?: string;
  sortOrder: number;
  permissions?: string[];
}

export interface DashboardWidget {
  id: string;
  title: string;
  component: string;
  width: 'full' | 'half' | 'third';
  sortOrder: number;
  permissions?: string[];
}

export interface SettingsTab {
  id: string;
  label: string;
  component: string;
  icon: string;
  sortOrder: number;
}

export interface AdminRoute {
  path: string;
  component: string;
  layout?: string;
  permissions?: string[];
}