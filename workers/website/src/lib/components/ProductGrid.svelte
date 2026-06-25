<script lang="ts">
	import ProductCard from './ProductCard.svelte';
	import { cn } from '@/utils';

	interface Props {
		products: any[];
		class?: string;
	}

	let { products, class: className }: Props = $props();
</script>

<div class={cn('grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4', className)}>
	{#each products as product (product.id)}
		<ProductCard {product} />
	{/each}
</div>
