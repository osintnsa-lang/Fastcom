<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import { formatCurrency, formatNumber, formatPercent } from '$lib/utils/format';

	type StatDef = {
		label: string;
		value: number;
		format?: 'currency' | 'number' | 'percent' | 'string';
		formatted?: string;
	};

	let {
		title = '',
		stats = [],
		class: className = '',
		columns = 2 as 1 | 2 | 3 | 4
	} = $props();

	function fmt(stat: StatDef): string {
		if (stat.formatted) return stat.formatted;
		switch (stat.format) {
			case 'currency': return formatCurrency(stat.value);
			case 'percent': return formatPercent(stat.value);
			case 'number': return formatNumber(stat.value);
			default: return String(stat.value);
		}
	}

	const gridCols = { 1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4' };
</script>

<div class={cn('rounded-lg border bg-card text-card-foreground shadow-xs p-6', className)}>
	{#if title}
		<h3 class="text-sm font-medium text-muted-foreground mb-4">{title}</h3>
	{/if}
	<div class={cn('grid gap-4', gridCols[columns])}>
		{#each stats as stat}
			<div>
				<p class="text-2xl font-bold">{fmt(stat)}</p>
				<p class="text-xs text-muted-foreground mt-1">{stat.label}</p>
			</div>
		{/each}
	</div>
</div>
