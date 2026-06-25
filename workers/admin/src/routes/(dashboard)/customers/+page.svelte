<script lang="ts">
	import Breadcrumbs from '$ui/Breadcrumbs.svelte';
	import Card from '$ui/Card.svelte';
	import DataTable from '$ui/DataTable.svelte';
	import Modal from '$ui/Modal.svelte';
	import Badge from '$ui/Badge.svelte';
	import Button from '$ui/Button.svelte';
	import { RefreshCw, Users, Mail, Phone, MapPin } from 'lucide-svelte';
	import { onMount } from 'svelte';
	import { customers, orders } from '$lib/utils/api';
	import { formatCurrency, formatDateTime } from '$lib/utils/format';

	let customerList = $state<any[]>([]);
	let loading = $state(true);
	let selectedCustomer = $state<any | null>(null);
	let customerOrders = $state<any[]>([]);
	let showDetail = $state(false);

	const columns = [
		{ key: 'name', label: 'Name', sortable: true, searchable: true },
		{ key: 'email', label: 'Email', sortable: true, searchable: true },
		{ key: 'phone', label: 'Phone', sortable: false },
		{ key: 'order_count', label: 'Orders', sortable: true },
		{ key: 'total_spent', label: 'Total Spent', sortable: true },
		{ key: 'created_at', label: 'Customer Since', sortable: true },
	];

	async function loadCustomers(q = '') {
		loading = true;
		try {
			const res = await customers.list(q ? { q, limit: '50' } : { limit: '50' });
			if (res.success && res.data) customerList = res.data.data;
		} catch (err) { console.error(err); }
		finally { loading = false; }
	}

	async function loadCustomerOrders(customerId: string) {
		try {
			const res = await orders.list({ q: customerId, limit: '20' });
			if (res.success && res.data) customerOrders = res.data.data;
		} catch (err) { console.error(err); }
	}

	function viewCustomer(c: any) {
		selectedCustomer = c;
		customerOrders = [];
		loadCustomerOrders(c.id);
		showDetail = true;
	}

	onMount(() => loadCustomers());
</script>

<div class="space-y-6">
	<Breadcrumbs items={[{ label: 'Customers' }]} />
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold tracking-tight">Customers</h1>
			<p class="text-muted-foreground mt-1">View and manage your customers</p>
		</div>
		<Button variant="outline" onclick={() => loadCustomers()}><RefreshCw class="h-4 w-4" /> Refresh</Button>
	</div>

	<Card>
		<DataTable
			data={customerList.map((c) => ({
				...c,
				name: `${c.first_name || ''} ${c.last_name || ''}`.trim() || c.email,
				total_spent: formatCurrency(c.total_spent || 0),
				created_at: c.created_at ? formatDateTime(c.created_at) : '-',
			}))}
			{columns}
			searchable={true}
			pageSize={15}
			onRowClick={(row: any) => viewCustomer(customerList.find(c => c.email === row.email))}
		/>
	</Card>

	<Modal bind:open={showDetail} title={selectedCustomer ? `${selectedCustomer.first_name || ''} ${selectedCustomer.last_name || ''}`.trim() || 'Customer' : ''} size="lg">
		{#if selectedCustomer}
			<div class="space-y-6">
				<div class="grid grid-cols-2 gap-4">
					<div class="flex items-center gap-2"><Mail class="h-4 w-4 text-muted-foreground" /><span class="text-sm">{selectedCustomer.email}</span></div>
					<div class="flex items-center gap-2"><Phone class="h-4 w-4 text-muted-foreground" /><span class="text-sm">{selectedCustomer.phone || 'N/A'}</span></div>
				</div>

				<div>
					<p class="text-sm font-medium text-muted-foreground mb-2">Order History</p>
					<div class="border rounded-md divide-y">
						{customerOrders.length > 0 ? customerOrders.map((o: any) => (
							<div class="flex justify-between px-4 py-2 text-sm">
								<span>{o.order_number || o.id} — {formatCurrency(o.total || 0)}</span>
								<Badge variant="secondary">{o.status}</Badge>
							</div>
						)) : <div class="px-4 py-2 text-sm text-muted-foreground">No orders yet</div>}
					</div>
				</div>
			</div>
		{/if}
		<div slot="footer"><Button variant="outline" onclick={() => (showDetail = false)}>Close</Button></div>
	</Modal>
</div>