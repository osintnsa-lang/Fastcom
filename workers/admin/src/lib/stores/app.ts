import { writable, derived } from 'svelte/store';
import type { AdminUser, Notification, NavigationSection } from '$lib/types';

// Auth state
export const currentUser = writable<AdminUser | null>(null);
export const isAuthenticated = derived(currentUser, ($user) => $user !== null);
export const userRole = derived(currentUser, ($user) => $user?.role ?? null);

// UI state
export const sidebarCollapsed = writable(false);
export const theme = writable<'light' | 'dark'>('dark');
export const notifications = writable<Notification[]>([]);
export const unreadCount = derived(notifications, ($n) => $n.filter((n) => !n.read).length);

// Navigation
export const navigationSections = writable<NavigationSection[]>([]);
