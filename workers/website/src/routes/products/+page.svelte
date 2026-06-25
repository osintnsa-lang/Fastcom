<script lang="ts">
	import { products, categories } from '$lib/mock';
	import ProductGrid from '$lib/components/ProductGrid.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import { Grid2X2, List, Filter } from 'lucide-svelte';

	let selectedCategory = $state('All');
	let searchQuery = $state('');
	let viewMode = $state<'grid' | 'list'>('grid');

	let filteredProducts = $derived(
		products.filter((p) => {
			const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
			const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
			return matchesCategory && matchesSearch;
		})
	);
</script>

<div class="space-y-8">
	<div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
		<div>
			<h1 class="text-3xl font-bold tracking-tight">Products</h1>
			<p class="text-muted-foreground">Browse our collection of edge-ready tools and apparel.</p>
		</div>
		<div class="flex items-center gap-2">
			<Button
				variant={viewMode === 'grid' ? 'default' : 'outline'}
				size="icon"
				onclick={() => (viewMode = 'grid')}
			>
				<Grid2X2 class="h-4 w-4" />
			</Button>
			<Button
				variant={viewMode === 'list' ? 'default' : 'outline'}
				size="icon"
				onclick={() => (viewMode = 'list')}
			>
				<List class="h-4 w-4" />
			</Button>
		</div>
	</div>

	<div class="grid grid-cols-1 gap-8 md:grid-cols-4">
		<!-- Sidebar Filters -->
		<aside class="space-y-6">
			<div class="space-y-2">
				<h3 class="font-semibold">Search</h3>
				<Input placeholder="Search products..." bind:value={searchQuery} />
			</div>

			<div class="space-y-2">
				<h3 class="font-semibold">Category</h3>
				<div class="flex flex-col gap-2">
					{#each categories as category}
						<button
							class="text-left text-sm transition-colors hover:text-primary {selectedCategory ===
							category
								? 'font-bold text-primary'
								: 'text-muted-foreground'}"
							onclick={() => (selectedCategory = category)}
						>
							{category}
						</button>
					{/each}
				</div>
			</div>
		</aside>

		<!-- Product Display -->
		<div class="md:col-span-3">
			{#if filteredProducts.length === 0}
				<div class="flex h-64 flex-col items-center justify-center rounded-lg border border-dashed">
					<p class="text-muted-foreground">No products found matching your criteria.</p>
					<Button
						variant="link"
						onclick={() => {
							selectedCategory = 'All';
							searchQuery = '';
						}}
					>
						Clear filters
					</Button>
				</div>
			{:else}
				<ProductGrid products={filteredProducts} class={viewMode === 'list' ? 'grid-cols-1 sm:grid-cols-1 lg:grid-cols-1 xl:grid-cols-1' : ''} />
			{/if}
		</div>
	</div>
</div>
