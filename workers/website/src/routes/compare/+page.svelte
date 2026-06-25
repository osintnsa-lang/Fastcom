<script lang="ts">
	import { products } from '$lib/mock';
	import Button from '$lib/components/ui/Button.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import StarRating from '$lib/components/StarRating.svelte';
	import { X, ShoppingCart, Check, Minus } from 'lucide-svelte';

	// Mock comparison products
	let selectedProducts = $state(products.slice(0, 3));

	function remove(id: string) {
		selectedProducts = selectedProducts.filter((p) => p.id !== id);
	}

	const features = [
		{ name: 'Price', key: 'price', type: 'price' },
		{ name: 'Category', key: 'category', type: 'text' },
		{ name: 'Rating', key: 'rating', type: 'rating' },
		{ name: 'Global CDN', key: 'cdn', type: 'boolean' },
		{ name: 'Custom Domain', key: 'custom_domain', type: 'boolean' },
		{ name: 'Analytics', key: 'analytics', type: 'boolean' }
	];

	// Add mock feature data
	const productFeatures: Record<string, any> = {
		'1': { rating: 4.8, cdn: true, custom_domain: true, analytics: true },
		'2': { rating: 4.5, cdn: true, custom_domain: false, analytics: true },
		'3': { rating: 4.9, cdn: false, custom_domain: false, analytics: false },
		'4': { rating: 4.2, cdn: true, custom_domain: true, analytics: false },
		'5': { rating: 4.7, cdn: true, custom_domain: true, analytics: true }
	};
</script>

<div class="space-y-10">
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-3xl font-bold tracking-tight">Product Comparison</h1>
			<p class="text-muted-foreground">Compare features and pricing of our top products.</p>
		</div>
		<Button variant="outline" href="/products">Add More Products</Button>
	</div>

	{#if selectedProducts.length === 0}
		<div class="flex h-64 flex-col items-center justify-center rounded-lg border border-dashed">
			<p class="text-muted-foreground">No products selected for comparison.</p>
			<Button variant="link" href="/products">Browse products</Button>
		</div>
	{:else}
		<div class="overflow-x-auto">
			<table class="w-full border-collapse">
				<thead>
					<tr>
						<th class="w-48 bg-background p-4 text-left"></th>
						{#each selectedProducts as product (product.id)}
							<th class="min-w-[250px] p-4 text-left align-top">
								<div class="relative space-y-4">
									<button
										class="absolute -right-2 -top-2 rounded-full bg-muted p-1 hover:bg-destructive hover:text-destructive-foreground transition-colors"
										onclick={() => remove(product.id)}
									>
										<X class="h-4 w-4" />
									</button>
									<div class="aspect-square overflow-hidden rounded-lg bg-muted">
										<img src={product.image} alt={product.name} class="h-full w-full object-cover" />
									</div>
									<div class="space-y-1">
										<h3 class="font-bold">{product.name}</h3>
										<p class="text-lg font-bold">${product.price.toFixed(2)}</p>
									</div>
									<Button class="w-full gap-2">
										<ShoppingCart class="h-4 w-4" />
										Add to Cart
									</Button>
								</div>
							</th>
						{/each}
					</tr>
				</thead>
				<tbody>
					{#each features as feature}
						<tr class="border-t">
							<td class="bg-muted/50 p-4 font-semibold text-sm">{feature.name}</td>
							{#each selectedProducts as product (product.id)}
								{@const val = feature.key === 'price' ? product.price : (feature.key === 'category' ? product.category : productFeatures[product.id]?.[feature.key])}
								<td class="p-4 text-center">
									{#if feature.type === 'boolean'}
										{#if val}
											<Check class="mx-auto h-5 w-5 text-green-500" />
										{:else}
											<Minus class="mx-auto h-5 w-5 text-muted-foreground opacity-30" />
										{/if}
									{:else if feature.type === 'price'}
										<span class="font-medium">${val.toFixed(2)}</span>
									{:else if feature.type === 'rating'}
										<StarRating rating={val || 0} class="justify-center" />
									{:else}
										<span class="text-sm">{val || 'N/A'}</span>
									{/if}
								</td>
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</div>
