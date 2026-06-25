<script lang="ts">
	import { cn } from '$lib/utils/cn';

	let {
		class: className = '',
		label,
		error,
		options = [],
		placeholder = 'Select...',
		value = $bindable(''),
		disabled = false
	}: {
		class?: string;
		label?: string;
		error?: string;
		options?: { value: string; label: string }[];
		placeholder?: string;
		value?: string;
		disabled?: boolean;
	} = $props();
</script>

<div class="space-y-1.5">
	{#if label}
		<label class="text-sm font-medium leading-none">{label}</label>
	{/if}
	<select
		bind:value
		{disabled}
		class={cn(
			'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
			error && 'border-destructive',
			className
		)}
	>
		<option value="" disabled>{placeholder}</option>
		{#each options as opt}
			<option value={opt.value}>{opt.label}</option>
		{/each}
	</select>
	{#if error}
		<p class="text-sm text-destructive">{error}</p>
	{/if}
</div>
