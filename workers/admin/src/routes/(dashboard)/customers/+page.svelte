<script lang="ts">
	import Breadcrumbs from '$ui/Breadcrumbs.svelte';
	import Card from '$ui/Card.svelte';
	import DataTable from '$ui/DataTable.svelte';
	import { Users } from 'lucide-svelte';

	const columns = [
		{ key: 'name', label: 'Name', sortable: true, searchable: true },
		{ key: 'email', label: 'Email', sortable: true, searchable: true },
		{ key: 'orderCount', label: 'Orders', sortable: true },
		{ key: 'totalSpent', label: 'Total Spent', sortable: true, render: (row: any) => `$${row.totalSpent.toFixed(2)}` },
		{ key: 'createdAt', label: 'Customer Since', sortable: true }
	];

	let customers = [
		{ name: 'Alice Johnson', email: 'alice@example.com', orderCount: 5, totalSpent: 624.50, createdAt: '2025-01-15' },
		{ name: 'Bob Smith', email: 'bob@example.com', orderCount: 3, totalSpent: 299.97, createdAt: '2025-02-20' },
		{ name: 'Carol Davis', email: 'carol@example.com', orderCount: 8, totalSpent: 1245.00, createdAt: '2024-11-10' }
	];
</script>

<div class="space-y-6">
	<Breadcrumbs items={[{ label: 'Customers' }]} />
	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold tracking-tight">Customers</h1>
			<p class="text-muted-foreground mt-1">View and manage your customers</p>
		</div>
	</div>
	<Card>
		<DataTable data={customers} {columns} searchable={true} selectable={true} pageSize={10} />
	</Card>
</div>
