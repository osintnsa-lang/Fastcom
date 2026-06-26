<script lang="ts">
	import { Heart } from 'lucide-svelte';
	import { wishlistStore } from '$lib/wishlist.svelte';
	import Button from '../ui/Button.svelte';
	import { cn } from '$lib/utils';

	let { productId, class: className } = $props<{ productId: string; class?: string }>();

	const inWishlist = $derived(wishlistStore.isInWishlist(productId));
	const item = $derived(wishlistStore.items.find(i => i.productId === productId));

	async function toggle() {
		if (inWishlist && item) {
			await wishlistStore.removeItem(item.id);
		} else {
			await wishlistStore.addItem(productId);
		}
	}
</script>

<Button
	variant="outline"
	size="icon"
	onclick={toggle}
	class={cn(
		'rounded-full transition-all duration-300 hover:scale-110',
		inWishlist ? 'border-primary bg-primary/5 text-primary' : 'text-muted-foreground',
		className
	)}
	aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
>
	<Heart class={cn('h-5 w-5', inWishlist && 'fill-current')} />
</Button>
