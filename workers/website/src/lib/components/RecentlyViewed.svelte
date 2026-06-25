<script lang="ts">
	import * as Sheet from './ui/Sheet.svelte';
	import Button from './ui/Button.svelte';
	import { History } from 'lucide-svelte';

	// Mock recently viewed
	let products = $state([
		{ id: '1', name: 'Product 1', price: 29.99, image: 'https://placehold.co/60x60' },
		{ id: '3', name: 'Product 3', price: 19.99, image: 'https://placehold.co/60x60' }
	]);
</script>

<Sheet.Root>
	<Sheet.Trigger>
		<Button variant="ghost" size="icon">
			<History class="h-5 w-5" />
			<span class="sr-only">Recently Viewed</span>
		</Button>
	</Sheet.Trigger>
	<Sheet.Content side="right">
		<div class="flex flex-col gap-2 py-4">
			<h2 class="text-lg font-semibold">Recently Viewed</h2>
			<p class="text-sm text-muted-foreground">Products you've recently explored</p>
		</div>
		<div class="flex flex-col gap-4 py-4">
			{#if products.length === 0}
				<p class="text-center text-sm text-muted-foreground">No products viewed yet.</p>
			{:else}
				{#each products as product (product.id)}
					<a href="/product/{product.id}" class="flex items-center gap-4 group">
						<div class="h-16 w-16 shrink-0 overflow-hidden rounded border bg-muted">
							<img src={product.image} alt={product.name} class="h-full w-full object-cover transition-transform group-hover:scale-110" />
						</div>
						<div class="flex flex-1 flex-col">
							<span class="text-sm font-medium group-hover:underline">{product.name}</span>
							<span class="text-sm font-semibold">${product.price}</span>
						</div>
					</a>
				{/each}
			{/if}
		</div>
	</Sheet.Content>
</Sheet.Root>
