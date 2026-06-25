<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '$lib/utils/cn';

	let {
		class: className = '',
		type = 'text',
		label,
		error,
		hint,
		placeholder = '',
		value = $bindable(''),
		disabled = false,
		...rest
	}: {
		class?: string;
		type?: string;
		label?: string;
		error?: string;
		hint?: string;
		placeholder?: string;
		value?: string;
		disabled?: boolean;
		[key: string]: unknown;
	} = $props();
</script>

<div class="space-y-1.5">
	{#if label}
		<label class="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
			{label}
		</label>
	{/if}
	<input
		{type}
		{placeholder}
		bind:value
		{disabled}
		class={cn(
			'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
			error && 'border-destructive focus-visible:ring-destructive',
			className
		)}
		{...rest}
	/>
	{#if error}
		<p class="text-sm text-destructive">{error}</p>
	{:else if hint}
		<p class="text-sm text-muted-foreground">{hint}</p>
	{/if}
</div>
