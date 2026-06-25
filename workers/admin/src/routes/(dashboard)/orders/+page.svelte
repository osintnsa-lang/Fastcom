<script lang="ts">
	import Breadcrumbs from '$ui/Breadcrumbs.svelte';
	import Card from '$ui/Card.svelte';
	import Button from '$ui/Button.svelte';
	import DataTable from '$ui/DataTable.svelte';
	import Badge from '$ui/Badge.svelte';
	import Modal from '$ui/Modal.svelte';
	import Input from '$ui/Input.svelte';
	import ConfirmDialog from '$ui/ConfirmDialog.svelte';
	import { RefreshCw, Eye, Truck, Ban } from 'lucide-svelte';
	import { onMount } from 'svelte';
	import { orders } from '$lib/utils/api';
	import { formatCurrency, formatDateTime } from '$lib/utils/format';

	let orderList = $state<any[]>([]);
	let loading = $state(true);
	let selectedOrder = $state<any | null>(null);
	let showDetailModal = $state(false);
	let showStatusModal = $state(false);
	let showCancelConfirm = $state(false);
	let newStatus = $state('');
	let saving = $state(false);

	const statusColors: Record<string, 'warning' | 'info' | 'success' | 'destructive' | 'secondary'> = {
		pending: 'warning',
		confirmed: 'info',
		processing: 'info',
		shipped: 'secondary',
		delivered: 'success',
		cancelled: 'destructive',
		refunded: 'destructive',
	};

	const statusLabels: Record<string, string> = {
		pending: 'Pending', confirmed: 'Confirmed', processing: 'Processing',
		shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled', refunded: 'Refunded',
	};

	const columns = [
		{ key: 'order_number', label: 'Order', sortable: true, searchable: true },
		{ key: 'customer_name', label: 'Customer', sortable: true, searchable: true },
		{ key: 'total', label: 'Total', sortable: true },
		{ key: 'status', label: 'Status', sortable: true },
		{ key: 'payment_status', label: 'Payment', sortable: true },
		{ key: 'created_at', label: 'Date', sortable: true },
	];

	async function loadOrders(q = '') {
		loading = true;
		try {
			const res = await orders.list(q ? { q, limit: '50' } : { limit: '50' });
			if (res.success && res.data) {
				orderList = res.data.data;
			}
		} catch (err) {
			console.error('Failed to load orders:', err);
		} finally {
			loading = false;
		}
	}

	async function updateOrderStatus() {
		if (!selectedOrder || !newStatus) return;
		saving = true;
		try {
			await orders.update(selectedOrder.id, { status: newStatus });
			showStatusModal = false;
			showCancelConfirm = false;
			await loadOrders();
		} catch (err) {
			console.error('Failed to update order:', err);
		} finally {
			saving = false;
		}
	}

	onMount(() => loadOrders());
</script>

<div class="space-y-6">
	<Breadcrumbs items={[{ label: 'Orders' }]} />

	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold tracking-tight">Orders</h1>
			<p class="text-muted-foreground mt-1">Manage customer orders, fulfillments, and refunds</p>
		</div>
		<Button variant="outline" onclick={() => loadOrders()}>
			<RefreshCw class="h-4 w-4" /> Refresh
		</Button>
	</div>

	<Card>
		<DataTable
			data={orderList.map((o) => ({
				...o,
				total: formatCurrency(o.total || 0, o.currency),
				status: statusLabels[o.status] || o.status,
				payment_status: o.payment_status ? statusLabels[o.payment_status] || o.payment_status : '-',
				created_at: o.created_at ? formatDateTime(o.created_at) : '-',
				customer_name: o.customer_name || o.email || 'Guest',
			}))}
			{columns}
			searchable={true}
			pageSize={15}
			onRowClick={(row: any) => {
				selectedOrder = orderList.find(o => o.order_number === row.order_number || o.id === row.id);
				if (selectedOrder) showDetailModal = true;
			}}
		/>
	</Card>

	<!-- Order Detail Modal -->
	<Modal bind:open={showDetailModal} title={`Order ${selectedOrder?.order_number || ''}`} size="lg">
		{#if selectedOrder}
			<div class="space-y-6">
				<div class="grid grid-cols-3 gap-4">
					<div>
						<p class="text-sm font-medium text-muted-foreground">Status</p>
						<Badge variant={statusColors[selectedOrder.status] || 'default'}>
							{statusLabels[selectedOrder.status] || selectedOrder.status}
						</Badge>
					</div>
					<div>
						<p class="text-sm font-medium text-muted-foreground">Payment</p>
						<Badge variant={statusColors[selectedOrder.payment_status] || 'default'}>
							{selectedOrder.payment_status || 'N/A'}
						</Badge>
					</div>
					<div>
						<p class="text-sm font-medium text-muted-foreground">Total</p>
						<p class="font-semibold">{formatCurrency(selectedOrder.total || 0, selectedOrder.currency)}</p>
					</div>
				</div>

				<div>
					<p class="text-sm font-medium text-muted-foreground mb-2">Customer</p>
					<p class="text-sm">{selectedOrder.customer_name || selectedOrder.email || 'Guest'}</p>
					<p class="text-sm text-muted-foreground">{selectedOrder.email}</p>
				</div>

				<div>
					<p class="text-sm font-medium text-muted-foreground mb-2">Order Items</p>
					<div class="border rounded-md divide-y">
						{(selectedOrder.items || []).map((item: any) => (
							<div class="flex items-center justify-between px-4 py-2 text-sm">
								<span>{item.product_name || item.title} x{item.quantity}</span>
								<span>{formatCurrency(item.total_price || item.unit_price * item.quantity)}</span>
							</div>
						))}
						{(!selectedOrder.items || selectedOrder.items.length === 0) && (
							<div class="px-4 py-2 text-sm text-muted-foreground">No items data available</div>
						)}
					</div>
				</div>

				<div class="flex justify-between">
					<div class="flex gap-2">
						<Button
							variant="outline"
							onclick={() => {
								newStatus = 'shipped';
								showStatusModal = true;
							}}
						>
							<Truck class="h-4 w-4" /> Mark Shipped
						</Button>
						<Button
							variant="outline"
							onclick={() => {
								newStatus = 'delivered';
								showStatusModal = true;
							}}
						>
							Mark Delivered
						</Button>
					</div>
					<Button
						variant="destructive"
						onclick={() => {
							newStatus = 'cancelled';
							showCancelConfirm = true;
						}}
					>
						<Ban class="h-4 w-4" /> Cancel Order
					</Button>
				</div>
			</div>
		{/if}

		<div slot="footer">
			<Button variant="outline" onclick={() => (showDetailModal = false)}>Close</Button>
		</div>
	</Modal>

	<!-- Status Change Confirm -->
	<ConfirmDialog
		bind:open={showStatusModal}
		title="Update Order Status"
		description={`Change status to "${newStatus}" for order ${selectedOrder?.order_number}?`}
		confirmText="Update"
		onConfirm={updateOrderStatus}
	/>

	<ConfirmDialog
		bind:open={showCancelConfirm}
		title="Cancel Order"
		description={`Are you sure you want to cancel order ${selectedOrder?.order_number}?`}
		confirmText="Cancel Order"
		variant="destructive"
		onConfirm={updateOrderStatus}
	/>
</div>