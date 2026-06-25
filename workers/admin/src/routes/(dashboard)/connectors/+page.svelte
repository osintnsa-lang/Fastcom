<script lang="ts">
	import Breadcrumbs from '$ui/Breadcrumbs.svelte';
	import Card from '$ui/Card.svelte';
	import Button from '$ui/Button.svelte';
	import Badge from '$ui/Badge.svelte';
	import Modal from '$ui/Modal.svelte';
	import Input from '$ui/Input.svelte';
	import DataTable from '$ui/DataTable.svelte';
	import { onMount } from 'svelte';
	import { connectors } from '$lib/utils/api';
	import { RefreshCw, Puzzle, Power, PowerOff, Store } from 'lucide-svelte';
	import EmptyState from '$ui/EmptyState.svelte';

	let connectorList = $state<any[]>([]);
	let loading = $state(true);

	async function loadConnectors() {
		loading = true;
		try {
			const r = await connectors.list();
			if (r.success && r.data) connectorList = r.data as any[];
		} catch (err) { console.error(err); }
		finally { loading = false; }
	}

	async function toggleConnector(id: string, active: boolean) {
		try {
			if (active) await connectors.deactivate(id);
			else await connectors.activate(id);
			await loadConnectors();
		} catch (err) { console.error(err); }
	}

	onMount(() => loadConnectors());
</script>

<div class="space-y-6">
	<Breadcrumbs items={[{ label: 'Connectors' }]} />
	<div class="flex items-center justify-between">
		<div><h1 class="text-2xl font-bold tracking-tight">Connector Manager</h1><p class="text-muted-foreground mt-1">Install, activate, deactivate, and configure connectors</p></div>
		<Button variant="outline" onclick={loadConnectors}><RefreshCw class="h-4 w-4" /></Button>
	</div>

	{#if connectorList.length === 0}
		<EmptyState
			icon={Puzzle}
			title="No connectors installed"
			description="Extend your store by installing connectors. Connectors add features like wishlists, multi-vendor, subscriptions, and more."
			actionLabel="Browse Connector Marketplace"
		/>
	{:else}
		<div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
			{#each connectorList as conn}
				<div class="rounded-lg border bg-card p-4 space-y-3">
					<div class="flex items-start justify-between">
						<div class="flex items-center gap-2">
							<div class="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
								<Store class="h-5 w-5" />
							</div>
							<div>
								<h3 class="font-medium text-sm">{conn.name || conn.id}</h3>
								<p class="text-xs text-muted-foreground">{conn.version || '1.0.0'}</p>
							</div>
						</div>
						<Badge variant={conn.active ? 'success' : 'secondary'}>{conn.active ? 'Active' : 'Inactive'}</Badge>
					</div>
					<p class="text-xs text-muted-foreground">{conn.description || 'No description'}</p>
					<Button
						variant={conn.active ? 'destructive' : 'default'}
						size="sm"
						class="w-full"
						onclick={() => toggleConnector(conn.id, conn.active)}
					>
						<svelte:component this={conn.active ? PowerOff : Power} class="h-4 w-4" />
						{conn.active ? 'Deactivate' : 'Activate'}
					</Button>
				</div>
			{/each}
		</div>
	{/if}
</div>