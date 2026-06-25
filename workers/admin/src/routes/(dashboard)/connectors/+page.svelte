<script lang="ts">
	import Breadcrumbs from '$ui/Breadcrumbs.svelte';
	import Card from '$ui/Card.svelte';
	import Button from '$ui/Button.svelte';
	import Badge from '$ui/Badge.svelte';
	import { Puzzle, Plus } from 'lucide-svelte';
	import EmptyState from '$ui/EmptyState.svelte';
</script>

<Breadcrumbs items={[{label: 'Connectors'}]} />
<div><h1 class="text-2xl font-bold tracking-tight">Connector Manager</h1><p class="text-muted-foreground mt-1">Install, activate, deactivate, and configure connectors</p></div>
<EmptyState
	icon={Puzzle}
	title="No connectors installed"
	description="Extend your store by installing connectors. Connectors add features like wishlists, multi-vendor, subscriptions, and more."
	actionLabel="Browse Connector Marketplace"
/>
