<script lang="ts">
	import Breadcrumbs from '$ui/Breadcrumbs.svelte';
	import Card from '$ui/Card.svelte';
	import KPICard from '$dashboard/KPICard.svelte';
	import { BarChart3, TrendingUp, Users, ShoppingCart } from 'lucide-svelte';

	let kpiData = [
		{ title: 'Total Revenue', value: 45231.89, change: 12.5, format: 'currency' as const, trend: 'increase' as const, icon: TrendingUp, description: 'vs last month' },
		{ title: 'Conversion Rate', value: 3.24, change: 1.8, format: 'percent' as const, trend: 'increase' as const, icon: BarChart3, description: 'vs last month' }
	];
</script>

<div class="space-y-6">
	<Breadcrumbs items={[{ label: 'Analytics' }]} />
	<div>
		<h1 class="text-2xl font-bold tracking-tight">Analytics</h1>
		<p class="text-muted-foreground mt-1">Sales, revenue, traffic, and conversion insights</p>
	</div>

	<div class="grid gap-4 md:grid-cols-2">
		{#each kpiData as kpi}
			<KPICard {...kpi} />
		{/each}
	</div>

	<Card title="Revenue Overview">
		<div class="flex items-center justify-center h-48 text-muted-foreground">
			Chart component will render here — connect to analytics API
		</div>
	</Card>
</div>
