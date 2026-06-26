<script lang="ts">
	import { Heart, ShoppingCart, Trash2, ArrowLeft } from 'lucide-svelte';
	import { wishlistStore } from '$lib/wishlist.svelte';
	import Button from '../ui/Button.svelte';
	import { Card } from '../ui/Card.svelte';
	import { Badge } from '../ui/Badge.svelte';
	import { toast } from '../ui/Toast.svelte';

	async function moveToCart(item: any) {
		toast.success(`Moved ${item.product.title} to cart`);
		await wishlistStore.removeItem(item.id);
	}
</script>

<div class="container py-8">
	<div class="mb-8 flex items-center justify-between">
		<div>
			<h1 class="text-3xl font-bold tracking-tight">Your Wishlist</h1>
			<p class="mt-2 text-muted-foreground">
				You have {wishlistStore.count} items saved in your wishlist.
			</p>
		</div>
		<Button variant="outline" href="/products" class="gap-2">
			<ArrowLeft class="h-4 w-4" />
			Continue Shopping
		</Button>
	</div>

	{#if wishlistStore.items.length === 0}
		<div class="flex min-h-[400px] flex-col items-center justify-center rounded-lg border border-dashed text-center">
			<div class="rounded-full bg-muted p-6">
				<Heart class="h-12 w-12 text-muted-foreground" />
			</div>
			<h3 class="mt-4 text-xl font-semibold">Wishlist is empty</h3>
			<p class="mt-2 max-w-sm text-muted-foreground">
				You haven't saved any items yet. Explore our products and click the heart icon to save them here.
			</p>
			<Button href="/products" class="mt-8">
				Explore Products
			</Button>
		</div>
	{:else}
		<div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
			{#each wishlistStore.items as item (item.id)}
				<Card class="group relative overflow-hidden">
					<div class="aspect-square overflow-hidden bg-muted">
						<img
							src={item.product.imageUrl}
							alt={item.product.title}
							class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
						/>
						<div class="absolute right-2 top-2">
							<Button
								variant="secondary"
								size="icon"
								class="h-8 w-8 rounded-full bg-white/80 backdrop-blur-sm hover:bg-destructive hover:text-white"
								onclick={() => wishlistStore.removeItem(item.id)}
							>
								<Trash2 class="h-4 w-4" />
								<span class="sr-only">Remove</span>
							</Button>
						</div>
					</div>
					<div class="p-4">
						<h3 class="font-medium line-clamp-1">
							<a href="/product/{item.product.slug}" class="hover:underline">
								{item.product.title}
							</a>
						</h3>
						<div class="mt-2 flex items-center justify-between">
							<span class="text-lg font-bold">${item.product.price}</span>
							<Badge variant="outline">In Stock</Badge>
						</div>
						<div class="mt-4">
							<Button class="w-full gap-2" onclick={() => moveToCart(item)}>
								<ShoppingCart class="h-4 w-4" />
								Add to Cart
							</Button>
						</div>
					</div>
				</Card>
			{/each}
		</div>
	{/if}
</div>
