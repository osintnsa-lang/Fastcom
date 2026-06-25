<script lang="ts">
	import Breadcrumbs from '$ui/Breadcrumbs.svelte';
	import Card from '$ui/Card.svelte';
</script>

<Breadcrumbs items={[{label: 'Services'}]} />
<div><h1 class="text-2xl font-bold tracking-tight">Services</h1><p class="text-muted-foreground mt-1">Manage bookable services</p></div>
<Card><p class="text-muted-foreground">Service management UI: create/manage bookable services, availability, pricing, scheduling.</p></Card>
