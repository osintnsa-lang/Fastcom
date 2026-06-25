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