// Re-export shared-schema types for local use
export type {
    ApiResponse,
    PaginatedResult,
    DashboardStats,
    SalesSummary,
    AuthUser,
    SessionInfo,
    SearchResult,
    SidebarItem,
    DashboardWidget,
    SettingsTab,
    AdminRoute,
    WebhookEvent,
    ActivityAction,
    EmailSettings,
    PaymentSettings,
    SEOIntegrationSettings,
} from '@svelteshop/shared-schema';

export type AdminRole = 'super_admin' | 'admin' | 'manager' | 'support';

export interface AdminUser {
    id: string;
    email: string;
    name: string;
    role: AdminRole;
    avatar?: string;
}

export interface NavigationSection {
    id: string;
    label: string;
    icon: string;
    href?: string;
    children?: NavigationItem[];
    badge?: number;
    roles?: AdminRole[];
}

export interface NavigationItem {
    label: string;
    href: string;
    icon: string;
    badge?: number;
}

export interface ChartData {
    labels: string[];
    datasets: {
        label: string;
        data: number[];
        color?: string;
    }[];
}

export interface KPIData {
    label: string;
    value: number;
    change: number;
    changeType: 'increase' | 'decrease' | 'neutral';
    format?: 'currency' | 'number' | 'percent';
}

export interface Notification {
    id: string;
    title: string;
    message: string;
    type: 'info' | 'success' | 'warning' | 'error';
    read: boolean;
    createdAt: string;
}

// ============================================================
// Wishlist Connector types
// ============================================================

/**
 * Aggregated wishlist row shown on /admin/customers/wishlists.
 * One row per customer (or one per customer × wishlist name if a
 * customer has multiple lists). Server can collapse either way.
 */
export interface WishlistSummary {
    id: string;             // wishlist row id (use this for DELETE)
    customerId: string;
    customerName: string;
    customerEmail: string;
    name?: string | null;   // wishlist name (defaults to "Default")
    itemCount: number;
    totalValue?: number;    // sum of current product prices, optional
    updatedAt: string;
    createdAt: string;
}

/**
 * A single wishlist item — joined with product snapshot fields so the
 * admin UI can render without a second product lookup.
 */
export interface WishlistItem {
    id: string;             // wishlist_item id (DELETE target)
    wishlistId: string;
    productId: string;
    productName: string;
    productSlug?: string;
    productImage?: string;
    price: number;
    currency?: string;
    inStock?: boolean;
    addedAt: string;
    notes?: string | null;
}

export interface WishlistWithItems extends WishlistSummary {
    items: WishlistItem[];
}