<script lang="ts">
	import { cn } from '$lib/utils/cn';

	let {
		class: className = '',
		label,
		checked = $bindable(false),
		disabled = false,
		description
	}: {
		class?: string;
		label?: string;
		checked?: boolean;
		disabled?: boolean;
		description?: string;
	} = $props();
</script>

<label class={cn('flex items-start gap-3 cursor-pointer', disabled && 'cursor-not-allowed opacity-50', className)}>
	<input
		type="checkbox"
		bind:checked
		{disabled}
		class="mt-0.5 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
	/>
	<div class="space-y-0.5">
		{#if label}
			<span class="text-sm font-medium leading-none">{label}</span>
		{/if}
		{#if description}
			<p class="text-sm text-muted-foreground">{description}</p>
		{/if}
	</div>
</label>
