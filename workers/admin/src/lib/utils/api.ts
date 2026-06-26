import type { ApiResponse, PaginatedResult, DashboardStats, SalesSummary } from '@svelteshop/shared-schema';
import type { WishlistSummary, WishlistWithItems } from '$lib/types';

let baseUrl = '';

export function setApiBaseUrl(url: string) {
    baseUrl = url;
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const url = `${baseUrl}${path}`;
    const options: RequestInit = {
        method,
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        credentials: 'include'
    };

    if (body !== undefined && method !== 'GET') {
        options.body = JSON.stringify(body);
    }

    const response = await fetch(url, options);

    if (!response.ok) {
        const error = await response.json().catch(() => ({ message: response.statusText }));
        throw new ApiError(response.status, error?.error?.message ?? error.message ?? 'API request failed');
    }

    return response.json();
}

export class ApiError extends Error {
    constructor(
        public status: number,
        message: string
    ) {
        super(message);
        this.name = 'ApiError';
    }
}

export const api = {
    get: <T>(path: string, params?: Record<string, string>) => {
        const query = params ? '?' + new URLSearchParams(params).toString() : '';
        return request<ApiResponse<T>>('GET', `${path}${query}`);
    },
    post: <T>(path: string, body?: unknown) => request<ApiResponse<T>>('POST', path, body),
    put: <T>(path: string, body?: unknown) => request<ApiResponse<T>>('PUT', path, body),
    patch: <T>(path: string, body?: unknown) => request<ApiResponse<T>>('PATCH', path, body),
    delete: <T>(path: string) => request<ApiResponse<T>>('DELETE', path)
};

// ============================================================
// Data Service — typed CRUD helpers for each entity
// ============================================================

function createEntityService<T>(endpoint: string) {
    return {
        list: (params?: Record<string, string>) =>
            api.get<PaginatedResult<T>>(`/api/${endpoint}`, params),
        getById: (id: string) =>
            api.get<T>(`/api/${endpoint}/${id}`),
        create: (data: Partial<T>) =>
            api.post<T>(`/api/${endpoint}`, data),
        update: (id: string, data: Partial<T>) =>
            api.put<T>(`/api/${endpoint}/${id}`, data),
        delete: (id: string) =>
            api.delete<null>(`/api/${endpoint}/${id}`),
    };
}

// Entity services
export const products = createEntityService<any>('products');
export const categories = createEntityService<any>('categories');
export const customers = createEntityService<any>('customers');
export const orders = createEntityService<any>('orders');
export const coupons = createEntityService<any>('coupons');
export const pages = createEntityService<any>('pages');
export const blogPosts = createEntityService<any>('blog-posts');
export const services = createEntityService<any>('services');
export const bookings = createEntityService<any>('bookings');
export const media = createEntityService<any>('media');
export const settings = createEntityService<any>('settings');
export const shippingZones = createEntityService<any>('shipping-zones');
export const taxRates = createEntityService<any>('tax-rates');
export const paymentGateways = createEntityService<any>('payment-gateways');
export const emailTemplates = createEntityService<any>('email-templates');
export const webhooks = createEntityService<any>('webhooks');
export const reviews = createEntityService<any>('reviews');
export const walletTransactions = createEntityService<any>('wallet-transactions');
export const shippingRules = createEntityService<any>('shipping-rules');
export const connectors = {
    list: () => api.get<unknown[]>('/api/connectors'),
    activate: (id: string) => api.post<unknown>(`/api/connectors/${id}/activate`),
    deactivate: (id: string) => api.post<unknown>(`/api/connectors/${id}/deactivate`),
};

// ============================================================
// Wishlist Connector — admin endpoints
// ============================================================
// Mirrors the backend routes:
//   GET    /api/admin/wishlists                  → list all wishlists (paginated)
//   GET    /api/admin/wishlists/:customerId      → customer's wishlist + items
//   DELETE /api/admin/wishlists/:id              → delete a wishlist row
//   DELETE /api/admin/wishlists/items/:itemId    → remove a single item
// ============================================================

export const wishlists = {
    list: (params?: Record<string, string>) =>
        api.get<PaginatedResult<WishlistSummary>>('/api/admin/wishlists', params),

    getByCustomer: (customerId: string) =>
        api.get<WishlistWithItems>(`/api/admin/wishlists/${customerId}`),

    /** DELETE the whole wishlist row for a customer (removes all items). */
    deleteWishlist: (id: string) =>
        api.delete<null>(`/api/admin/wishlists/${id}`),

    /** DELETE a single wishlist item. */
    deleteItem: (itemId: string) =>
        api.delete<null>(`/api/admin/wishlists/items/${itemId}`)
};

// Analytics
export const analytics = {
    getDashboard: () => api.get<DashboardStats>('/api/analytics/dashboard'),
    getSalesSummary: (params?: Record<string, string>) =>
        api.get<SalesSummary>('/api/analytics/sales', params),
    getRevenueChart: (params?: Record<string, string>) =>
        api.get<{ labels: string[]; data: number[] }>('/api/analytics/revenue', params),
};

// Cache
export const cache = {
    clear: () => api.post<{ message: string }>('/api/cache/clear'),
    invalidate: (tag: string) => api.post<{ message: string }>('/api/cache/invalidate', { tag }),
};