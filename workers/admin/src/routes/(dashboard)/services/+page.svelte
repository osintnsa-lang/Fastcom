<script lang="ts">
	import Breadcrumbs from '$ui/Breadcrumbs.svelte';
	import Card from '$ui/Card.svelte';
	import Button from '$ui/Button.svelte';
	import DataTable from '$ui/DataTable.svelte';
	import Modal from '$ui/Modal.svelte';
	import Input from '$ui/Input.svelte';
	import { onMount } from 'svelte';
	import { services, bookings } from '$lib/utils/api';
	import { RefreshCw, Plus } from 'lucide-svelte';

	let serviceList = $state<any[]>([]);
	let bookingList = $state<any[]>([]);
	let loading = $state(true);
	let activeTab = $state<'services' | 'bookings'>('services');
	let showCreateService = $state(false);
	let saving = $state(false);
	let formTitle = $state(''); let formPrice = $state(0); let formDuration = $state(60); let formSlug = $state('');

	async function loadServices() {
		try { const r = await services.list({ limit: '50' }); if (r.success && r.data) serviceList = r.data.data; } catch (err) { console.error(err); }
	}

	async function loadBookings() {
		try { const r = await bookings.list({ limit: '50' }); if (r.success && r.data) bookingList = r.data.data; } catch (err) { console.error(err); }
	}

	async function saveService() {
		saving = true;
		try {
			await services.create({ title: formTitle, slug: formSlug || formTitle.toLowerCase().replace(/\s+/g, '-'), price: formPrice, duration_minutes: formDuration });
			showCreateService = false; formTitle = ''; formPrice = 0; formDuration = 60; formSlug = '';
			await loadServices();
		} catch (err) { console.error(err); } finally { saving = false; }
	}

	onMount(async () => { loading = true; await Promise.all([loadServices(), loadBookings()]); loading = false; });
</script>

<div class="space-y-6">
	<Breadcrumbs items={[{ label: 'Services & Bookings' }]} />
	<div class="flex items-center justify-between">
		<div><h1 class="text-2xl font-bold tracking-tight">Services & Bookings</h1><p class="text-muted-foreground mt-1">Manage bookable services and customer bookings</p></div>
		<div class="flex gap-2">
			<Button variant="outline" onclick={() => { loadServices(); loadBookings(); }}><RefreshCw class="h-4 w-4" /></Button>
			<Button onclick={() => { formSlug = ''; formTitle = ''; formPrice = 0; formDuration = 60; showCreateService = true; }}><Plus class="h-4 w-4" /> Add Service</Button>
		</div>
	</div>

	<div class="flex gap-1 rounded-lg bg-muted p-1 w-fit mb-4">
		<button onclick={() => (activeTab = 'services')} class="px-3 py-1.5 text-sm font-medium rounded-md transition-colors {activeTab === 'services' ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground'}">Services</button>
		<button onclick={() => (activeTab = 'bookings')} class="px-3 py-1.5 text-sm font-medium rounded-md transition-colors {activeTab === 'bookings' ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground'}">Bookings</button>
	</div>

	{#if activeTab === 'services'}
		<Card>
			<DataTable data={serviceList.map(s => ({ ...s, price: `$${s.price}`, duration: `${s.duration_minutes} min` }))}
				columns={[{ key: 'title', label: 'Service', sortable: true }, { key: 'price', label: 'Price' }, { key: 'duration', label: 'Duration' }, { key: 'is_active', label: 'Active' }]}
				pageSize={10} searchable={true} />
		</Card>

		<Modal bind:open={showCreateService} title="Add Service">
			<div class="space-y-4">
				<Input label="Service Name" bind:value={formTitle} />
				<Input label="Slug" bind:value={formSlug} placeholder="Auto-generated" />
				<div class="grid grid-cols-2 gap-4">
					<Input label="Price ($)" type="number" bind:value={formPrice} />
					<Input label="Duration (min)" type="number" bind:value={formDuration} />
				</div>
			</div>
			<div slot="footer">
				<Button variant="outline" onclick={() => (showCreateService = false)}>Cancel</Button>
				<Button onclick={saveService} disabled={saving || !formTitle}>Create Service</Button>
			</div>
		</Modal>

	{:else}
		<Card>
			<DataTable data={bookingList.map(b => ({ ...b, start_time: b.start_time ? new Date(b.start_time).toLocaleString() : '-', end_time: b.end_time ? new Date(b.end_time).toLocaleString() : '-' }))}
				columns={[{ key: 'customer_name', label: 'Customer' }, { key: 'customer_email', label: 'Email' }, { key: 'start_time', label: 'Start' }, { key: 'end_time', label: 'End' }, { key: 'status', label: 'Status' }]}
				pageSize={10} searchable={true} />
		</Card>
	{/if}
</div>