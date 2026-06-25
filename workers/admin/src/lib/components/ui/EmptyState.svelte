<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import { Package } from 'lucide-svelte';
	import Button from './Button.svelte';
	import type { Snippet } from 'svelte';

	let {
		icon,
		title = 'No data',
		description = 'There are no items to display.',
		action,
		actionLabel,
		onAction,
		class: className = '',
		children
	}: {
		icon?: import('svelte').Component;
		title?: string;
		description?: string;
		action?: Snippet;
		actionLabel?: string;
		onAction?: () => void;
		class?: string;
		children?: Snippet;
	} = $props();
</script>

<div class={cn('flex flex-col items-center justify-center py-16 text-center', className)}>
	<div class="flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
		<svelte:component this={icon || Package} class="h-8 w-8 text-muted-foreground" />
	</div>
	<h3 class="text-lg font-semibold">{title}</h3>
	<p class="text-sm text-muted-foreground mt-1 max-w-sm">{description}</p>

	{#if children}
		<div class="mt-4">
			{@render children()}
		</div>
	{/if}

	{#if actionLabel}
		<Button class="mt-4" onclick={onAction}>{actionLabel}</Button>
	{/if}

	{#if action}
		<div class="mt-4">
			{@render action()}
		</div>
	{/if}
</div>
