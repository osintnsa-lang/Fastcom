<script lang="ts">
	import Breadcrumbs from '$ui/Breadcrumbs.svelte';
	import Card from '$ui/Card.svelte';
	import Button from '$ui/Button.svelte';
	import DataTable from '$ui/DataTable.svelte';
	import Badge from '$ui/Badge.svelte';
	import { onMount } from 'svelte';
	import { orders, paymentGateways } from '$lib/utils/api';
	import { RefreshCw, CreditCard, DollarSign, ArrowUpRight } from 'lucide-svelte';
	import { formatCurrency, formatDateTime } from '$lib/utils/format';
	import KPICard from '$dashboard/KPICard.svelte';

	let payments = $state<any[]>([]);
	let gateways = $state<any[]>([]);
	let loading = $state(true);

	async function loadData() {
		loading = true;
		try {
			const [oRes, gRes] = await Promise.all([
				orders.list({ limit: '50' }),
				paymentGateways.list({ limit: '50' }),
			]);
			if (oRes.success && oRes.data) payments = oRes.data.data;
			if (gRes.success && gRes.data) gateways = gRes.data.data;
		} catch (err) { console.error(err); }
		finally { loading = false; }
	}

	onMount(() => loadData());
</script>

<div class="space-y-6">
	<Breadcrumbs items={[{ label: 'Payments' }]} />
	<div class="flex items-center justify-between">
		<div><h1 class="text-2xl font-bold tracking-tight">Payments</h1><p class="text-muted-foreground mt-1">Gateway configuration, transactions, refunds</p></div>
		<Button variant="outline" onclick={loadData}><RefreshCw class="h-4 w-4" /></Button>
	</div>

	<div class="grid gap-4 md:grid-cols-2">
		<KPICard title="Payment Gateways" value={gateways.filter(g => g.is_active).length} format="number" icon={CreditCard} change={0} trend="neutral" description="active" />
		<KPICard title="Total Paid Orders" value={payments.filter(o => o.payment_status === 'paid').length} format="number" icon={DollarSign} change={0} trend="neutral" />
	</div>

	<Card title="Active Gateways">
		<div class="grid gap-3 md:grid-cols-3">
			{#each gateways.filter(g => g.is_active) as gw}
				<div class="rounded-lg border p-4"><p class="font-medium">{gw.name}</p><p class="text-xs text-muted-foreground">{gw.code}</p></div>
			{/each}
			{#if gateways.filter(g => g.is_active).length === 0}
				<div class="col-span-full text-sm text-muted-foreground py-4">No active payment gateways configured.</div>
			{/if}
		</div>
	</Card>

	<Card title="Recent Transactions">
		<DataTable
			data={payments.filter(o => o.payment_status && o.payment_status !== 'pending').map(o => ({
				order: o.order_number || o.id,
				amount: formatCurrency(o.total || 0, o.currency),
				status: o.payment_status,
				date: o.created_at ? formatDateTime(o.created_at) : '-',
			}))}
			columns={[{ key: 'order', label: 'Order' }, { key: 'amount', label: 'Amount' }, { key: 'status', label: 'Status' }, { key: 'date', label: 'Date' }]}
			pageSize={10} />
	</Card>
</div>