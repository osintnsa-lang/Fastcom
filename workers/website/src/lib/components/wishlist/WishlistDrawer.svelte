<script lang="ts">
	import { Heart, ShoppingCart, Trash2, X } from 'lucide-svelte';
	import { wishlistStore } from '$lib/wishlist.svelte';
	import * as Sheet from '../ui/Sheet.svelte';
	import Button from '../ui/Button.svelte';
	import { Separator } from '../ui/Separator.svelte';
	import { cn } from '$lib/utils';
	import { toast } from '../ui/Toast.svelte';

	let { open = $bindable() } = $props<{ open: boolean }>();

	async function moveToCart(item: any) {
		// Mock cart functionality for now, as I don't have the cart store yet
		// In a real app, you'd import the cartStore and call cartStore.addItem()
		toast.success(`Moved ${item.product.title} to cart`);
		await wishlistStore.removeItem(item.id);
	}
</script>

<Sheet.Root bind:open>
	<Sheet.Content side="right" class="w-full sm:max-w-md">
		<Sheet.Header>
			<div class="flex items-center justify-between">
				<Sheet.Title class="flex items-center gap-2">
					<Heart class="h-5 w-5 fill-primary text-primary" />
					Your Wishlist ({wishlistStore.count})
				</Sheet.Title>
			</div>
			<Sheet.Description>
				Save items you love for later.
			</Sheet.Description>
		</Sheet.Header>

		<div class="mt-8 flex-1 overflow-y-auto">
			{#if wishlistStore.items.length === 0}
				<div class="flex h-[60vh] flex-col items-center justify-center text-center">
					<div class="rounded-full bg-muted p-6">
						<Heart class="h-12 w-12 text-muted-foreground" />
					</div>
					<h3 class="mt-4 text-lg font-semibold">Your wishlist is empty</h3>
					<p class="mt-2 text-sm text-muted-foreground">
						Start adding items you're interested in!
					</p>
					<Button variant="outline" class="mt-6" onclick={() => (open = false)}>
						Continue Shopping
					</Button>
				</div>
			{:else}
				<div class="space-y-6">
					{#each wishlistStore.items as item (item.id)}
						<div class="flex gap-4">
							<div class="h-20 w-20 shrink-0 overflow-hidden rounded-md border bg-muted">
								<img
									src={item.product.imageUrl}
									alt={item.product.title}
									class="h-full w-full object-cover"
								/>
							</div>
							<div class="flex flex-1 flex-col justify-between">
								<div>
									<h4 class="text-sm font-medium line-clamp-1">{item.product.title}</h4>
									<p class="mt-1 text-sm font-semibold">${item.product.price}</p>
								</div>
								<div class="mt-2 flex items-center gap-2">
									<Button variant="outline" size="sm" class="h-8 gap-2" onclick={() => moveToCart(item)}>
										<ShoppingCart class="h-3.5 w-3.5" />
										Add to Cart
									</Button>
									<Button
										variant="ghost"
										size="icon"
										class="h-8 w-8 text-muted-foreground hover:text-destructive"
										onclick={() => wishlistStore.removeItem(item.id)}
									>
										<Trash2 class="h-4 w-4" />
										<span class="sr-only">Remove</span>
									</Button>
								</div>
							</div>
						</div>
						<Separator />
					{/each}
				</div>
			{/if}
		</div>

		{#if wishlistStore.items.length > 0}
			<Sheet.Footer class="mt-auto pt-6">
				<Button class="w-full" href="/account/wishlist" onclick={() => (open = false)}>
					View Full Wishlist
				</Button>
			</Sheet.Footer>
		{/if}
	</Sheet.Content>
</Sheet.Root>
