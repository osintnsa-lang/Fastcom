<script lang="ts">
	import { cn } from '$lib/utils/cn';

	let {
		name,
		options = [],
		value = $bindable(''),
		label,
		class: className = ''
	}: {
		name: string;
		options: { value: string; label: string }[];
		value?: string;
		label?: string;
		class?: string;
	} = $props();
</script>

<fieldset class={cn('space-y-2', className)}>
	{#if label}
		<legend class="text-sm font-medium">{label}</legend>
	{/if}
	<div class="flex flex-wrap gap-4">
		{#each options as opt}
			<label class="flex items-center gap-2 cursor-pointer">
				<input
					type="radio"
					{name}
					value={opt.value}
					bind:group={value}
					class="h-4 w-4 border-gray-300 text-primary focus:ring-primary"
				/>
				<span class="text-sm">{opt.label}</span>
			</label>
		{/each}
	</div>
</fieldset>
