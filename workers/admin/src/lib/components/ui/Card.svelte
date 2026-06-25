<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import type { Snippet } from 'svelte';

	let {
		title,
		description,
		children,
		class: className = ''
	}: {
		title?: string;
		description?: string;
		children?: Snippet;
		class?: string;
	} = $props();
</script>

<div class={cn('rounded-lg border bg-card text-card-foreground shadow-xs', className)}>
	{#if title || description}
		<div class="flex flex-col space-y-1.5 p-6 pb-0">
			{#if title}
				<h3 class="text-lg font-semibold leading-none tracking-tight">{title}</h3>
			{/if}
			{#if description}
				<p class="text-sm text-muted-foreground">{description}</p>
			{/if}
		</div>
	{/if}
	<div class="p-6">
		{@render children?.()}
	</div>
</div>
