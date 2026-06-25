<script lang="ts">
	import Breadcrumbs from '$ui/Breadcrumbs.svelte';
	import Card from '$ui/Card.svelte';
	import Button from '$ui/Button.svelte';
	import DataTable from '$ui/DataTable.svelte';
	import { Plus, Truck } from 'lucide-svelte';

	const columns = [
		{ key: 'orderNumber', label: 'Order', sortable: true, searchable: true },
		{ key: 'customerName', label: 'Customer', sortable: true, searchable: true },
		{ key: 'total', label: 'Total', sortable: true, render: (row: any) => `$${row.total.toFixed(2)}` },
		{ key: 'status', label: 'Status', sortable: true },
		{ key: 'paymentStatus', label: 'Payment', sortable: true },
		{ key: 'createdAt', label: 'Date', sortable: true }
	];

	let orders = [
		{ orderNumber: '#ORD-001', customerName: 'Alice Johnson', total: 124.50, status: 'Shipped', paymentStatus: 'Paid', createdAt: '2025-06-24' },
		{ orderNumber: '#ORD-002', customerName: 'Bob Smith', total: 89.99, status: 'Processing', paymentStatus: 'Paid', createdAt: '2025-06-24' },
		{ orderNumber: '#ORD-003', customerName: 'Carol Davis', total: 245.00, status: 'Pending', paymentStatus: 'Pending', createdAt: '2025-06-23' },
		{ orderNumber: '#ORD-004', customerName: 'David Wilson', total: 67.50, status: 'Delivered', paymentStatus: 'Paid', createdAt: '2025-06-23' }
	];
</script>

<div class="space-y-6">
	<Breadcrumbs items={[{ label: 'Orders' }]} />

	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold tracking-tight">Orders</h1>
			<p class="text-muted-foreground mt-1">Manage customer orders</p>
		</div>
	</div>

	<Card>
		<DataTable data={orders} {columns} searchable={true} selectable={true} pageSize={10} />
	</Card>
</div>
