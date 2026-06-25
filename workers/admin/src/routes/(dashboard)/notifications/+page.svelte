<script lang="ts">
	import Breadcrumbs from '$ui/Breadcrumbs.svelte';
	import Card from '$ui/Card.svelte';
	import DataTable from '$ui/DataTable.svelte';
	import Button from '$ui/Button.svelte';
	import Input from '$ui/Input.svelte';
	import { onMount } from 'svelte';
	import { webhooks } from '$lib/utils/api';
	import { RefreshCw, Bell, Zap, Mail } from 'lucide-svelte';
	import KPICard from '$dashboard/KPICard.svelte';

	let activeTab = $state<'alerts' | 'triggers' | 'webhooks'>('alerts');
	let webhookList = $state<any[]>([]);

	onMount(async () => {
		try { const r = await webhooks.list({ limit: '50' }); if (r.success && r.data) webhookList = r.data.data; } catch (err) { console.error(err); }
	});
</script>

<div class="space-y-6">
	<Breadcrumbs items={[{ label: 'Notifications' }]} />
	<div><h1 class="text-2xl font-bold tracking-tight">Notifications</h1><p class="text-muted-foreground mt-1">In-app alerts, email triggers, and webhooks</p></div>

	<div class="flex gap-1 rounded-lg bg-muted p-1 w-fit mb-4">
		<button onclick={() => (activeTab = 'alerts')} class="px-3 py-1.5 text-sm font-medium rounded-md transition-colors {activeTab === 'alerts' ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground'}">In-App Alerts</button>
		<button onclick={() => (activeTab = 'triggers')} class="px-3 py-1.5 text-sm font-medium rounded-md transition-colors {activeTab === 'triggers' ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground'}">Email Triggers</button>
		<button onclick={() => (activeTab = 'webhooks')} class="px-3 py-1.5 text-sm font-medium rounded-md transition-colors {activeTab === 'webhooks' ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground'}">Webhooks</button>
	</div>

	{#if activeTab === 'alerts'}
		<Card title="In-App Notifications"><p class="text-muted-foreground">Configure in-app alert preferences for admin users.</p></Card>
	{:else if activeTab === 'triggers'}
		<Card title="Email Trigger Configuration"><p class="text-muted-foreground">Configure which events trigger email notifications (order confirmation, shipment, password reset, etc.).</p></Card>
	{:else}
		<Card title="Webhooks">
			<DataTable data={webhookList}
				columns={[{ key: 'name', label: 'Name', searchable: true }, { key: 'url', label: 'URL' }, { key: 'events', label: 'Events', render: (w: any) => w.events?.join(', ') || '-' }, { key: 'is_active', label: 'Active' }]}
				pageSize={10} />
		</Card>
	{/if}
</div>