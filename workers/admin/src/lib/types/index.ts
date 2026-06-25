// Placeholder types until @svelteshop/shared-schema is available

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

// Product types
export interface Product {
	id: string;
	title: string;
	slug: string;
	description: string;
	price: number;
	compareAtPrice?: number;
	costPrice?: number;
	sku: string;
	barcode?: string;
	status: 'active' | 'draft' | 'archived';
	stock: number;
	stockTracked: boolean;
	categoryId?: string;
	images: ProductImage[];
	variants: ProductVariant[];
	seoTitle?: string;
	seoDescription?: string;
	createdAt: string;
	updatedAt: string;
}

export interface ProductImage {
	id: string;
	url: string;
	alt?: string;
	position: number;
}

export interface ProductVariant {
	id: string;
	productId: string;
	title: string;
	sku: string;
	price: number;
	stock: number;
	options: Record<string, string>;
}

// Order types
export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded' | 'partial_refund';

export interface Order {
	id: string;
	orderNumber: string;
	customerId?: string;
	customerEmail: string;
	customerName: string;
	status: OrderStatus;
	paymentStatus: PaymentStatus;
	items: OrderItem[];
	total: number;
	subtotal: number;
	tax: number;
	shipping: number;
	discount: number;
	currency: string;
	shippingAddress?: Address;
	billingAddress?: Address;
	notes?: string;
	createdAt: string;
	updatedAt: string;
}

export interface OrderItem {
	id: string;
	productId: string;
	variantId?: string;
	title: string;
	sku: string;
	quantity: number;
	unitPrice: number;
	total: number;
	image?: string;
}

export interface Address {
	line1: string;
	line2?: string;
	city: string;
	state: string;
	zip: string;
	country: string;
}

// Customer types
export interface Customer {
	id: string;
	email: string;
	name: string;
	phone?: string;
	shippingAddress?: Address;
	billingAddress?: Address;
	orderCount: number;
	totalSpent: number;
	tags: string[];
	notes?: string;
	createdAt: string;
	updatedAt: string;
}

// Dashboard types
export interface KPIData {
	label: string;
	value: number;
	change: number;
	changeType: 'increase' | 'decrease' | 'neutral';
	format?: 'currency' | 'number' | 'percent';
}

export interface ChartData {
	labels: string[];
	datasets: {
		label: string;
		data: number[];
		color?: string;
	}[];
}

// Service types
export interface Service {
	id: string;
	title: string;
	description: string;
	duration: number; // minutes
	price: number;
	category?: string;
	status: 'active' | 'inactive';
	image?: string;
}

// Booking types
export interface Booking {
	id: string;
	serviceId: string;
	serviceName: string;
	customerId: string;
	customerName: string;
	customerEmail: string;
	date: string;
	time: string;
	status: 'confirmed' | 'pending' | 'cancelled' | 'completed';
	notes?: string;
	createdAt: string;
}

// Coupon types
export interface Coupon {
	id: string;
	code: string;
	type: 'percentage' | 'fixed' | 'free_shipping';
	value: number;
	minOrderAmount?: number;
	maxUses?: number;
	usedCount: number;
	expiresAt?: string;
	isActive: boolean;
	createdAt: string;
}

// Notification
export interface Notification {
	id: string;
	title: string;
	message: string;
	type: 'info' | 'success' | 'warning' | 'error';
	read: boolean;
	createdAt: string;
}
