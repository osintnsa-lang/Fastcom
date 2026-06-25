<script lang="ts">
	import { Star, StarHalf } from 'lucide-svelte';
	import { cn } from '@/utils';

	interface Props {
		rating: number;
		max?: number;
		class?: string;
	}

	let { rating, max = 5, class: className }: Props = $props();

	let fullStars = $derived(Math.floor(rating));
	let hasHalfStar = $derived(rating % 1 >= 0.5);
	let emptyStars = $derived(max - fullStars - (hasHalfStar ? 1 : 0));
</script>

<div class={cn('flex items-center gap-0.5', className)}>
	{#each Array(fullStars) as _}
		<Star class="h-4 w-4 fill-yellow-400 text-yellow-400" />
	{/each}
	{#if hasHalfStar}
		<StarHalf class="h-4 w-4 fill-yellow-400 text-yellow-400" />
	{/if}
	{#each Array(emptyStars) as _}
		<Star class="h-4 w-4 text-muted-foreground" />
	{/each}
	<span class="ml-2 text-sm text-muted-foreground">({rating})</span>
</div>
