<script lang="ts">
	import { cn } from '$lib/utils/cn';

	let {
		value = 0,
		max = 100,
		class: className = '',
		showValue = false,
		variant = 'default' as 'default' | 'success' | 'warning' | 'danger'
	} = $props();

	const barColor = {
		default: 'bg-primary',
		success: 'bg-green-500',
		warning: 'bg-yellow-500',
		danger: 'bg-red-500'
	};
</script>

<div class={cn('w-full', className)}>
	{#if showValue}
		<div class="flex justify-between mb-1">
			<span class="text-sm text-muted-foreground">Progress</span>
			<span class="text-sm font-medium">{Math.round((value / max) * 100)}%</span>
		</div>
	{/if}
	<div class="h-2 w-full overflow-hidden rounded-full bg-secondary">
		<div
			class={cn('h-full rounded-full transition-all duration-300', barColor[variant])}
			style="width: {Math.min((value / max) * 100, 100)}%"
		></div>
	</div>
</div>
