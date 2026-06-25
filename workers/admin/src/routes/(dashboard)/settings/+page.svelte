<script lang="ts">
	import Breadcrumbs from '$ui/Breadcrumbs.svelte';
	import Card from '$ui/Card.svelte';
	import Button from '$ui/Button.svelte';
	import Input from '$ui/Input.svelte';
	import Tabs from '$ui/Tabs.svelte';
	import Badge from '$ui/Badge.svelte';
	import DataTable from '$ui/DataTable.svelte';
	import { RefreshCw, Save, Globe, CreditCard, Truck, Mail, Zap, Users, DollarSign } from 'lucide-svelte';
	import { onMount } from 'svelte';
	import { settings, shippingZones, taxRates, paymentGateways, emailTemplates, webhooks } from '$lib/utils/api';

	let activeTab = $state('general');
	let settingGroups = $state<Record<string, any>>({});
	let shippingZonesList = $state<any[]>([]);
	let taxRatesList = $state<any[]>([]);
	let gatewaysList = $state<any[]>([]);
	let webhooksList = $state<any[]>([]);
	let saving = $state(false);

	const tabs = [
		{ id: 'general', label: 'General', icon: Globe },
		{ id: 'shipping', label: 'Shipping', icon: Truck },
		{ id: 'taxes', label: 'Taxes', icon: DollarSign },
		{ id: 'payments', label: 'Payments', icon: CreditCard },
		{ id: 'email', label: 'Email Templates', icon: Mail },
		{ id: 'webhooks', label: 'Webhooks', icon: Zap },
		{ id: 'team', label: 'Team & Roles', icon: Users },
	];

	async function loadSettings() {
		try {
			const res = await settings.list({ limit: '200' });
			if (res.success && res.data) {
				const groups: Record<string, any> = {};
				res.data.data.forEach((s: any) => {
					if (!groups[s.group]) groups[s.group] = {};
					groups[s.group][s.key] = s;
				});
				settingGroups = groups;
			}
		} catch (err) { console.error(err); }
	}

	async function loadShippingZones() {
		try { const res = await shippingZones.list({ limit: '50' }); if (res.success && res.data) shippingZonesList = res.data.data; } catch (err) { console.error(err); }
	}

	async function loadTaxRates() {
		try { const res = await taxRates.list({ limit: '50' }); if (res.success && res.data) taxRatesList = res.data.data; } catch (err) { console.error(err); }
	}

	async function loadGateways() {
		try { const res = await paymentGateways.list({ limit: '50' }); if (res.success && res.data) gatewaysList = res.data.data; } catch (err) { console.error(err); }
	}

	async function loadWebhooks() {
		try { const res = await webhooks.list({ limit: '50' }); if (res.success && res.data) webhooksList = res.data.data; } catch (err) { console.error(err); }
	}

	async function saveSetting(key: string, value: string, group = 'general') {
		try {
			const existing = settingGroups[group]?.[key];
			if (existing) await settings.update(existing.id, { value });
			else await settings.create({ key, value, group });
		} catch (err) { console.error(err); }
	}

	onMount(() => { loadSettings(); loadShippingZones(); loadTaxRates(); loadGateways(); loadWebhooks(); });
</script>

<div class="space-y-6">
	<Breadcrumbs items={[{ label: 'Settings' }]} />
	<div class="flex items-center justify-between">
		<div><h1 class="text-2xl font-bold tracking-tight">Settings</h1><p class="text-muted-foreground mt-1">Manage your store configuration</p></div>
		<Button variant="outline" onclick={() => { loadSettings(); loadShippingZones(); loadTaxRates(); loadGateways(); loadWebhooks(); }}>
			<RefreshCw class="h-4 w-4" /> Refresh
		</Button>
	</div>

	<Tabs tabs={tabs.map(t => ({ id: t.id, label: t.label }))} bind:activeTab />

	{#if activeTab === 'general'}
		<Card title="General Settings" description="Store name, currency, timezone">
			<div class="space-y-4 max-w-md">
				<div>
					<label class="text-sm font-medium">Store Name</label>
					<input
						bind:value={settingGroups.general?.store_name?.value || ''}
						onchange={(e) => saveSetting('store_name', (e.target as HTMLInputElement).value)}
						class="mt-1.5 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
					/>
				</div>
				<div>
					<label class="text-sm font-medium">Default Currency</label>
					<select
						bind:value={settingGroups.general?.currency?.value || 'USD'}
						onchange={(e) => saveSetting('currency', (e.target as HTMLSelectElement).value)}
						class="mt-1.5 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
					>
						<option value="USD">USD ($)</option><option value="EUR">EUR (€)</option>
						<option value="GBP">GBP (£)</option><option value="CAD">CAD (C$)</option>
					</select>
				</div>
				<div>
					<label class="text-sm font-medium">Timezone</label>
					<input
						bind:value={settingGroups.general?.timezone?.value || 'UTC'}
						onchange={(e) => saveSetting('timezone', (e.target as HTMLInputElement).value)}
						class="mt-1.5 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
					/>
				</div>
			</div>
		</Card>

	{:else if activeTab === 'shipping'}
		<Card title="Shipping Zones">
			<DataTable data={shippingZonesList.map(z => ({ ...z, countries: z.countries?.join(', ') || '-' }))}
				columns={[{ key: 'name', label: 'Name' }, { key: 'countries', label: 'Countries' }]}
				pageSize={10} />
		</Card>

	{:else if activeTab === 'taxes'}
		<Card title="Tax Rates">
			<DataTable data={taxRatesList}
				columns={[{ key: 'name', label: 'Name' }, { key: 'country', label: 'Country' }, { key: 'rate', label: 'Rate %', render: (r: any) => `${r.rate}%` }, { key: 'is_active', label: 'Active' }]}
				pageSize={10} />
		</Card>

	{:else if activeTab === 'payments'}
		<Card title="Payment Gateways">
			<DataTable data={gatewaysList}
				columns={[{ key: 'name', label: 'Gateway' }, { key: 'code', label: 'Code' }, { key: 'is_active', label: 'Active' }]}
				pageSize={10} />
		</Card>

	{:else if activeTab === 'email'}
		<Card title="Email Templates">
			<div class="text-muted-foreground">Email templates will be loaded from the backend. Configure your transactional email templates here.</div>
		</Card>

	{:else if activeTab === 'webhooks'}
		<Card title="Webhooks">
			<DataTable data={webhooksList}
				columns={[{ key: 'name', label: 'Name' }, { key: 'url', label: 'URL' }, { key: 'events', label: 'Events', render: (w: any) => w.events?.join(', ') }, { key: 'is_active', label: 'Active' }]}
				pageSize={10} />
		</Card>

	{:else if activeTab === 'team'}
		<Card title="Team & Roles">
			<div class="text-muted-foreground">Team management will be built here. Manage admin users and their roles/permissions.</div>
		</Card>
	{/if}
</div>