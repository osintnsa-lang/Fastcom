<script lang="ts">
	import * as Sheet from './ui/Sheet.svelte';
	import Button from './ui/Button.svelte';
	import { Repeat, X, ArrowRight } from 'lucide-svelte';
	import { cn } from '@/utils';

	// Mock selected products for comparison
	let selectedIds = $state(['1', '2']);
	let products = $state([
		{ id: '1', name: 'Product 1', price: 29.99, image: 'https://placehold.co/60x60' },
		{ id: '2', name: 'Product 2', price: 49.99, image: 'https://placehold.co/60x60' }
	]);

	function remove(id: string) {
		selectedIds = selectedIds.filter((i) => i !== id);
		products = products.filter((p) => p.id !== id);
	}
</script>

{#if selectedIds.length > 0}
	<div class="fixed bottom-0 left-0 right-0 z-40 flex h-24 items-center border-t bg-background px-4 shadow-lg animate-in slide-in-from-bottom">
		<div class="container flex items-center justify-between gap-4">
			<div class="flex items-center gap-4">
				<div class="flex items-center gap-2">
					<Repeat class="h-5 w-5 text-primary" />
					<span class="text-sm font-semibold">Compare ({selectedIds.length})</span>
				</div>
				<div class="hidden items-center gap-2 sm:flex">
					{#each products as product (product.id)}
						<div class="relative group">
							<div class="h-12 w-12 overflow-hidden rounded border bg-muted">
								<img src={product.image} alt={product.name} class="h-full w-full object-cover" />
							</div>
							<button
								class="absolute -right-1 -top-1 hidden h-4 w-4 items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow group-hover:flex"
								onclick={() => remove(product.id)}
							>
								<X class="h-3 w-3" />
							</button>
						</div>
					{/each}
				</div>
			</div>
			<div class="flex items-center gap-2">
				<Button variant="ghost" onclick={() => { selectedIds = []; products = []; }}>Clear</Button>
				<Button href="/compare" class="gap-2">
					Compare Now
					<ArrowRight class="h-4 w-4" />
				</Button>
			</div>
		</div>
	</div>
{/if}
