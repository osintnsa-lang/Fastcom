<script lang="ts">
	import ProductCard from './ProductCard.svelte';
	import { ChevronLeft, ChevronRight } from 'lucide-svelte';
	import Button from './ui/Button.svelte';

	interface Props {
		products: any[];
		title?: string;
	}

	let { products, title }: Props = $props();

	let scrollContainer = $state<HTMLDivElement | null>(null);

	function scroll(direction: 'left' | 'right') {
		if (scrollContainer) {
			const scrollAmount = scrollContainer.clientWidth * 0.8;
			scrollContainer.scrollBy({
				left: direction === 'left' ? -scrollAmount : scrollAmount,
				behavior: 'smooth'
			});
		}
	}
</script>

<div class="space-y-4">
	{#if title}
		<div class="flex items-center justify-between">
			<h2 class="text-2xl font-bold tracking-tight">{title}</h2>
			<div class="flex gap-2">
				<Button variant="outline" size="icon" class="h-8 w-8 rounded-full" onclick={() => scroll('left')}>
					<ChevronLeft class="h-4 w-4" />
				</Button>
				<Button variant="outline" size="icon" class="h-8 w-8 rounded-full" onclick={() => scroll('right')}>
					<ChevronRight class="h-4 w-4" />
				</Button>
			</div>
		</div>
	{/if}

	<div
		bind:this={scrollContainer}
		class="flex gap-6 overflow-x-auto pb-4 scrollbar-hide snap-x"
		style="scrollbar-width: none; -ms-overflow-style: none;"
	>
		{#each products as product (product.id)}
			<div class="w-[280px] shrink-0 snap-start">
				<ProductCard {product} />
			</div>
		{/each}
	</div>
</div>
