<script lang="ts">
	import Breadcrumbs from '$ui/Breadcrumbs.svelte';
	import Card from '$ui/Card.svelte';
	import KPICard from '$dashboard/KPICard.svelte';
	import LineChart from '$charts/LineChart.svelte';
	import BarChart from '$charts/BarChart.svelte';
	import Button from '$ui/Button.svelte';
	import { BarChart3, TrendingUp, Users, ShoppingCart, DollarSign, RefreshCw } from 'lucide-svelte';
	import { onMount } from 'svelte';
	import { analytics } from '$lib/utils/api';
	import { formatCurrency } from '$lib/utils/format';

	let stats = $state({ totalRevenue: 0, totalOrders: 0, totalCustomers: 0, pendingOrders: 0, lowStockItems: 0, abandonedCarts: 0 });
	let revenueData = $state({ labels: [], data: [] });
	let salesData = $state({ labels: [], data: [] });
	let loading = $state(true);

	async function loadDashboard() {
		loading = true;
		try {
			const [dashRes, revRes] = await Promise.all([
				analytics.getDashboard(),
				analytics.getRevenueChart(),
			]);
			if (dashRes.success && dashRes.data) stats = dashRes.data;
			if (revRes.success && revRes.data) revenueData = revRes.data;
		} catch (err) { console.error(err); }
		finally { loading = false; }
	}

	onMount(() => loadDashboard());
</script>

<div class="space-y-6">
	<Breadcrumbs items={[{ label: 'Analytics' }]} />
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold tracking-tight">Analytics</h1>
			<p class="text-muted-foreground mt-1">Sales, revenue, traffic, and conversion insights</p>
		</div>
		<Button variant="outline" onclick={loadDashboard}><RefreshCw class="h-4 w-4" /> Refresh</Button>
	</div>

	{#if loading}
		<div class="flex items-center justify-center py-12 text-muted-foreground">Loading analytics...</div>
	{:else}
		<div class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
			<KPICard title="Total Revenue" value={stats.totalRevenue} format="currency" icon={DollarSign} change={0} trend="increase" description="all time" />
			<KPICard title="Total Orders" value={stats.totalOrders} format="number" icon={ShoppingCart} change={0} trend="neutral" description="all time" />
			<KPICard title="Customers" value={stats.totalCustomers} format="number" icon={Users} change={0} trend="neutral" description="all time" />
			<KPICard title="Pending Orders" value={stats.pendingOrders} format="number" icon={TrendingUp} change={0} trend="neutral" description="needs attention" />
		</div>

		<div class="grid gap-6 lg:grid-cols-2">
			<Card title="Revenue Over Time">
				{#if revenueData.labels.length > 0}
					<LineChart labels={revenueData.labels} datasets={[{ label: 'Revenue', data: revenueData.data, color: '#3b82f6' }]} height={250} />
				{:else}
					<div class="flex items-center justify-center h-48 text-muted-foreground">No revenue data yet</div>
				{/if}
			</Card>

			<Card title="Low Stock Items" description="Products running low on inventory">
				<div class="flex items-center justify-center h-48 text-muted-foreground">
					{stats.lowStockItems} products are low on stock
				</div>
			</Card>
		</div>

		<Card title="Dashboard Stats">
			<div class="grid grid-cols-3 gap-6 text-center">
				<div><p class="text-2xl font-bold">{stats.totalOrders}</p><p class="text-sm text-muted-foreground">Total Orders</p></div>
				<div><p class="text-2xl font-bold">{formatCurrency(stats.totalRevenue)}</p><p class="text-sm text-muted-foreground">Total Revenue</p></div>
				<div><p class="text-2xl font-bold">{stats.totalCustomers}</p><p class="text-sm text-muted-foreground">Customers</p></div>
			</div>
		</Card>
	{/if}
</div>