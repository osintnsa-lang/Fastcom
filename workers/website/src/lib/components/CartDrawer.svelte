<script lang="ts">
	import * as Sheet from './ui/Sheet.svelte';
	import Button from './ui/Button.svelte';
	import { ShoppingCart, Trash2, Plus, Minus } from 'lucide-svelte';
	import { cn } from '@/utils';

	// This would normally come from a store
	let items = $state([
		{ id: '1', name: 'Cloudflare Pro Plan', price: 20, quantity: 1, image: 'https://placehold.co/100x100' },
		{ id: '2', name: 'Edge Worker Subscription', price: 5, quantity: 2, image: 'https://placehold.co/100x100' }
	]);

	let subtotal = $derived(items.reduce((acc, item) => acc + item.price * item.quantity, 0));

	function updateQuantity(id: string, delta: number) {
		const item = items.find((i) => i.id === id);
		if (item) {
			item.quantity = Math.max(1, item.quantity + delta);
		}
	}

	function removeItem(id: string) {
		items = items.filter((i) => i.id !== id);
	}
</script>

<Sheet.Root>
	<Sheet.Trigger>
		<Button variant="ghost" size="icon" class="relative">
			<ShoppingCart class="h-5 w-5" />
			{#if items.length > 0}
				<span class="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">
					{items.length}
				</span>
			{/if}
			<span class="sr-only">Cart</span>
		</Button>
	</Sheet.Trigger>
	<Sheet.Content class="flex flex-col">
		<div class="flex flex-col gap-2 py-4">
			<h2 class="text-lg font-semibold">Shopping Cart</h2>
			<p class="text-sm text-muted-foreground">You have {items.length} items in your cart</p>
		</div>

		<div class="flex-1 overflow-y-auto py-4">
			{#if items.length === 0}
				<div class="flex h-full flex-col items-center justify-center gap-4">
					<ShoppingCart class="h-12 w-12 text-muted-foreground opacity-20" />
					<p class="text-muted-foreground">Your cart is empty</p>
					<Sheet.Close>
						<Button variant="outline">Start Shopping</Button>
					</Sheet.Close>
				</div>
			{:else}
				<div class="flex flex-col gap-6">
					{#each items as item (item.id)}
						<div class="flex gap-4">
							<div class="h-20 w-20 shrink-0 overflow-hidden rounded-md border bg-muted">
								<img src={item.image} alt={item.name} class="h-full w-full object-cover" />
							</div>
							<div class="flex flex-1 flex-col justify-between">
								<div class="flex justify-between gap-2">
									<h3 class="text-sm font-medium">{item.name}</h3>
									<p class="text-sm font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
								</div>
								<div class="flex items-center justify-between">
									<div class="flex items-center rounded-md border">
										<button
											class="p-1 hover:bg-muted"
											onclick={() => updateQuantity(item.id, -1)}
										>
											<Minus class="h-3 w-3" />
										</button>
										<span class="min-w-[2rem] text-center text-xs">{item.quantity}</span>
										<button
											class="p-1 hover:bg-muted"
											onclick={() => updateQuantity(item.id, 1)}
										>
											<Plus class="h-3 w-3" />
										</button>
									</div>
									<button
										class="text-xs text-muted-foreground hover:text-destructive"
										onclick={() => removeItem(item.id)}
									>
										<Trash2 class="h-4 w-4" />
									</button>
								</div>
							</div>
						</div>
					{/each}
				</div>
			{/if}
		</div>

		{#if items.length > 0}
			<div class="border-t py-6">
				<div class="flex justify-between text-base font-medium">
					<p>Subtotal</p>
					<p>${subtotal.toFixed(2)}</p>
				</div>
				<p class="mt-0.5 text-sm text-muted-foreground">Shipping and taxes calculated at checkout.</p>
				<div class="mt-6">
					<Button class="w-full" size="lg" href="/checkout">Checkout</Button>
				</div>
				<div class="mt-4 flex justify-center text-center text-sm text-muted-foreground">
					<p>
						or{' '}
						<Sheet.Close class="font-medium text-primary hover:text-primary/80">
							Continue Shopping
						</Sheet.Close>
					</p>
				</div>
			</div>
		{/if}
	</Sheet.Content>
</Sheet.Root>
