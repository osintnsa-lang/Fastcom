<script lang="ts">
	import Button from './ui/Button.svelte';
	import Input from './ui/Input.svelte';
	import { Star } from 'lucide-svelte';
	import { cn } from '@/utils';

	let rating = $state(0);
	let hoverRating = $state(0);
	let comment = $state('');
	let isSubmitting = $state(false);

	function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		isSubmitting = true;
		// Mock submission
		setTimeout(() => {
			alert('Review submitted for moderation!');
			rating = 0;
			comment = '';
			isSubmitting = false;
		}, 1000);
	}
</script>

<form class="space-y-6 rounded-xl border p-6 bg-muted/30" onsubmit={handleSubmit}>
	<div class="space-y-2">
		<h3 class="text-lg font-bold">Write a Review</h3>
		<p class="text-sm text-muted-foreground">Share your experience with this product.</p>
	</div>

	<div class="space-y-2">
		<span class="text-sm font-medium">Your Rating</span>
		<div class="flex gap-1">
			{#each Array(5) as _, i}
				{@const starValue = i + 1}
				<button
					type="button"
					class="transition-transform hover:scale-110"
					onclick={() => (rating = starValue)}
					onmouseenter={() => (hoverRating = starValue)}
					onmouseleave={() => (hoverRating = 0)}
				>
					<Star
						class={cn(
							'h-8 w-8 transition-colors',
							(hoverRating || rating) >= starValue
								? 'fill-yellow-400 text-yellow-400'
								: 'text-muted-foreground opacity-30'
						)}
					/>
				</button>
			{/each}
		</div>
	</div>

	<div class="space-y-2">
		<label for="comment" class="text-sm font-medium">Your Comment</label>
		<textarea
			id="comment"
			bind:value={comment}
			required
			class="min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
			placeholder="What did you like or dislike?"
		></textarea>
	</div>

	<Button type="submit" class="w-full" disabled={rating === 0 || isSubmitting}>
		{isSubmitting ? 'Submitting...' : 'Submit Review'}
	</Button>
</form>
