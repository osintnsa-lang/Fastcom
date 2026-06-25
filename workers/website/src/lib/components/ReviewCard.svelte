<script lang="ts">
	import StarRating from './StarRating.svelte';
	import Card from './ui/Card.svelte';

	interface Props {
		review: {
			id: string;
			author: string;
			rating: number;
			date: string;
			content: string;
			authorImage?: string;
		};
	}

	let { review }: Props = $props();
</script>

<Card class="p-6">
	<div class="flex items-start gap-4">
		<div class="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-muted">
			{#if review.authorImage}
				<img src={review.authorImage} alt={review.author} class="h-full w-full object-cover" />
			{:else}
				<div class="flex h-full w-full items-center justify-center bg-primary text-primary-foreground font-bold">
					{review.author.charAt(0)}
				</div>
			{/if}
		</div>
		<div class="flex-1 space-y-2">
			<div class="flex items-center justify-between">
				<div>
					<p class="font-semibold">{review.author}</p>
					<p class="text-xs text-muted-foreground">{review.date}</p>
				</div>
				<StarRating rating={review.rating} />
			</div>
			<p class="text-sm text-muted-foreground leading-relaxed">
				{review.content}
			</p>
		</div>
	</div>
</Card>
