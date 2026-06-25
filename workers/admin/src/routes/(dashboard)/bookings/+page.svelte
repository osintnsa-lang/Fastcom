<script lang="ts">
	import Breadcrumbs from '$ui/Breadcrumbs.svelte';
	import Card from '$ui/Card.svelte';
	import DataTable from '$ui/DataTable.svelte';
	import Button from '$ui/Button.svelte';
	import Input from '$ui/Input.svelte';
	import Badge from '$ui/Badge.svelte';
	import { onMount } from 'svelte';
	import { bookings } from '$lib/utils/api';
	import { RefreshCw, Calendar, Check, X, Clock } from 'lucide-svelte';
	import { formatDateTime } from '$lib/utils/format';

	let bookingList = $state<any[]>([]);
	let loading = $state(true);

	async function loadBookings() {
		loading = true;
		try { const r = await bookings.list({ limit: '50' }); if (r.success && r.data) bookingList = r.data.data; } catch (err) { console.error(err); } finally { loading = false; }
	}

	onMount(() => loadBookings());
</script>

<div class="space-y-6">
	<Breadcrumbs items={[{ label: 'Bookings' }]} />
	<div class="flex items-center justify-between">
		<div><h1 class="text-2xl font-bold tracking-tight">Bookings Management</h1><p class="text-muted-foreground mt-1">View and manage all customer service bookings</p></div>
		<Button variant="outline" onclick={loadBookings}><RefreshCw class="h-4 w-4" /></Button>
	</div>

	<Card>
		<DataTable
			data={bookingList.map(b => ({
				...b,
				start_time: b.start_time ? formatDateTime(b.start_time) : '-',
				end_time: b.end_time ? formatDateTime(b.end_time) : '-',
				created_at: b.created_at ? formatDateTime(b.created_at) : '-',
			}))}
			columns={[
				{ key: 'customer_name', label: 'Customer', searchable: true },
				{ key: 'customer_email', label: 'Email', searchable: true },
				{ key: 'start_time', label: 'Start' },
				{ key: 'end_time', label: 'End' },
				{ key: 'status', label: 'Status', sortable: true },
				{ key: 'created_at', label: 'Booked', sortable: true },
			]}
			pageSize={15}
			searchable={true}
		/>
	</Card>
</div>