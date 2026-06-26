import { browser } from '$app/environment';
import { toast } from './components/ui/Toast.svelte';

export interface WishlistItem {
	id: string;
	productId: string;
	product: {
		id: string;
		title: string;
		price: number;
		imageUrl: string;
		slug: string;
	};
}

class WishlistStore {
	items = $state<WishlistItem[]>([]);
	isLoading = $state(false);
	initialized = $state(false);

	constructor() {
		if (browser) {
			this.init();
		}
	}

	async init() {
		if (this.initialized) return;
		await this.fetchItems();
		this.initialized = true;
	}

	async fetchItems() {
		this.isLoading = true;
		try {
			const res = await fetch('/api/wishlist');
			const json = await res.json();
			if (json.success) {
				this.items = json.data;
			}
		} catch (error) {
			console.error('Failed to fetch wishlist:', error);
		} finally {
			this.isLoading = false;
		}
	}

	async addItem(productId: string) {
		try {
			const res = await fetch('/api/wishlist', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ productId })
			});
			const json = await res.json();
			if (json.success) {
				await this.fetchItems();
				toast.success('Added to wishlist');
			} else {
				toast.error(json.error?.message || 'Failed to add to wishlist');
			}
		} catch (error) {
			toast.error('An error occurred');
		}
	}

	async removeItem(id: string) {
		try {
			const res = await fetch(`/api/wishlist/${id}`, {
				method: 'DELETE'
			});
			const json = await res.json();
			if (json.success) {
				this.items = this.items.filter((item) => item.id !== id);
				toast.success('Removed from wishlist');
			}
		} catch (error) {
			toast.error('Failed to remove item');
		}
	}

	isInWishlist(productId: string) {
		return this.items.some((item) => item.productId === productId);
	}

	get count() {
		return this.items.length;
	}
}

export const wishlistStore = new WishlistStore();
