<script lang="ts">
	import Breadcrumbs from '$ui/Breadcrumbs.svelte';
	import Card from '$ui/Card.svelte';
	import DataTable from '$ui/DataTable.svelte';
	import Button from '$ui/Button.svelte';
	import { onMount } from 'svelte';
	import { walletTransactions, customers } from '$lib/utils/api';
	import { RefreshCw, Wallet, TrendingUp, DollarSign } from 'lucide-svelte';
	import { formatCurrency, formatDateTime } from '$lib/utils/format';
	import KPICard from '$dashboard/KPICard.svelte';

	let txns = $state<any[]>([]);
	let loading = $state(true);

	async function loadTxns() {
		loading = true;
		try { const r = await walletTransactions.list({ limit: '50' }); if (r.success && r.data) txns = r.data.data; } catch (err) { console.error(err); }
		finally { loading = false; }
	}

	onMount(() => loadTxns());
</script>

<div class="space-y-6">
	<Breadcrumbs items={[{ label: 'Wallet' }]} />
	<div class="flex items-center justify-between">
		<div><h1 class="text-2xl font-bold tracking-tight">Wallet Management</h1><p class="text-muted-foreground mt-1">Credit system, top-ups, loyalty rewards</p></div>
		<Button variant="outline" onclick={loadTxns}><RefreshCw class="h-4 w-4" /></Button>
	</div>

	<div class="grid gap-4 md:grid-cols-2">
		<KPICard title="Total Credits Issued" value={txns.filter(t => t.type === 'credit').reduce((s, t) => s + t.amount, 0)} format="currency" icon={TrendingUp} change={0} trend="increase" />
		<KPICard title="Recent Top-ups" value={txns.filter(t => t.type === 'top_up').reduce((s, t) => s + t.amount, 0)} format="currency" icon={DollarSign} change={0} trend="neutral" />
	</div>

	<Card title="Transaction History">
		<DataTable
			data={txns.map(t => ({ ...t, amount: formatCurrency(t.amount), balance: formatCurrency(t.balance || 0), created_at: t.created_at ? formatDateTime(t.created_at) : '-' }))}
			columns={[{ key: 'type', label: 'Type' }, { key: 'amount', label: 'Amount' }, { key: 'balance', label: 'Balance' }, { key: 'reference', label: 'Reference' }, { key: 'description', label: 'Description' }, { key: 'created_at', label: 'Date' }]}
			pageSize={15} searchable={true} />
	</Card>
</div>