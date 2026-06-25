<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import { tv } from 'tailwind-variants';
	import { TrendingUp, TrendingDown, Minus } from 'lucide-svelte';
	import { formatCurrency, formatNumber, formatPercent } from '$lib/utils/format';

	const card = tv({
		slots: {
			container: 'rounded-lg border bg-card text-card-foreground shadow-xs',
			content: 'p-6',
			header: 'flex flex-row items-center justify-between space-y-0 pb-2',
			title: 'text-sm font-medium text-muted-foreground',
			value: 'text-3xl font-bold tracking-tight',
			change: 'inline-flex items-center gap-1 text-sm font-medium mt-1'
		}
	});

	let {
		title = '',
		value = 0,
		change = 0,
		format = 'number' as 'currency' | 'number' | 'percent',
		icon,
		trend = 'neutral' as 'increase' | 'decrease' | 'neutral',
		class: className = '',
		description = ''
	} = $props();

	const { container, content: cnt, header, title: titleCls, value: valueCls, change: changeCls } = card();

	const formattedValue = $derived.by(() => {
		switch (format) {
			case 'currency': return formatCurrency(value);
			case 'percent': return formatPercent(value);
			default: return formatNumber(value);
		}
	});

	const changeIcon = trend === 'increase' ? TrendingUp : trend === 'decrease' ? TrendingDown : Minus;
	const changeColor = trend === 'increase' ? 'text-green-500' : trend === 'decrease' ? 'text-red-500' : 'text-muted-foreground';
	const changeArrow = trend === 'increase' ? '↑' : trend === 'decrease' ? '↓' : '→';
</script>

<div class={cn(container(), className)}>
	<div class={cnt()}>
		<div class={header()}>
			<h3 class={titleCls()}>{title}</h3>
			{#if icon}
				<svelte:component this={icon} class="h-5 w-5 text-muted-foreground" />
			{/if}
		</div>
		<div class={valueCls()}>{formattedValue}</div>

		{#if change !== 0 || description}
			<div class={changeCls()}>
				<span class={changeColor}>
					<svelte:component this={changeIcon} class="h-4 w-4 inline" />
					{changeArrow}{Math.abs(change).toFixed(1)}%
				</span>
				{#if description}
					<span class="text-muted-foreground ml-1">{description}</span>
				{/if}
			</div>
		{/if}
	</div>
</div>
