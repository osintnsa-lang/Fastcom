<script lang="ts">
	import Breadcrumbs from '$ui/Breadcrumbs.svelte';
	import Card from '$ui/Card.svelte';
	import Button from '$ui/Button.svelte';
	import DataTable from '$ui/DataTable.svelte';
	import { Plus, Package } from 'lucide-svelte';

	const columns = [
		{ key: 'title', label: 'Product', sortable: true, searchable: true, render: (row: any) => `<div class="font-medium">${row.title}</div>` },
		{ key: 'sku', label: 'SKU', sortable: true },
		{ key: 'price', label: 'Price', sortable: true, render: (row: any) => `$${row.price.toFixed(2)}` },
		{ key: 'stock', label: 'Stock', sortable: true },
		{ key: 'status', label: 'Status', sortable: true, render: (row: any) => `<span class="inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${row.status === 'active' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100' : 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100'}">${row.status}</span>` }
	];

	let products = [
		{ title: 'Wireless Headphones', sku: 'WH-001', price: 149.99, stock: 45, status: 'active' },
		{ title: 'Cotton T-Shirt', sku: 'CT-002', price: 29.99, stock: 230, status: 'active' },
		{ title: 'Smart Watch', sku: 'SW-003', price: 299.99, stock: 12, status: 'active' },
		{ title: 'Leather Wallet', sku: 'LW-004', price: 59.99, stock: 78, status: 'active' },
		{ title: 'Running Shoes', sku: 'RS-005', price: 99.99, stock: 34, status: 'draft' }
	];
</script>

<div class="space-y-6">
	<Breadcrumbs items={[{ label: 'Products' }]} />

	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold tracking-tight">Products</h1>
			<p class="text-muted-foreground mt-1">Manage your product catalog</p>
		</div>
		<Button>
			<Plus class="h-4 w-4" />
			Add Product
		</Button>
	</div>

	<Card>
		<DataTable
			data={products}
			{columns}
			searchable={true}
			selectable={true}
			pageSize={10}
		/>
	</Card>
</div>
