<script lang="ts">
	import Breadcrumbs from '$ui/Breadcrumbs.svelte';
	import Card from '$ui/Card.svelte';
</script>

<Breadcrumbs items={[{label: 'Cart Recovery'}]} />
<div><h1 class="text-2xl font-bold tracking-tight">Abandoned Cart Recovery</h1><p class="text-muted-foreground mt-1">Configure triggers, templates, view recovery analytics</p></div>
<Card><p class="text-muted-foreground">Cart recovery UI: trigger configuration (timing rules, email/SMS templates), recovery rate analytics.</p></Card>
