<script lang="ts">
	import Breadcrumbs from '$ui/Breadcrumbs.svelte';
	import Card from '$ui/Card.svelte';
</script>

<Breadcrumbs items={[{label: 'Bookings'}]} />
<div><h1 class="text-2xl font-bold tracking-tight">Bookings</h1><p class="text-muted-foreground mt-1">Customer service bookings</p></div>
<Card><p class="text-muted-foreground">Booking management UI: view/manage bookings, reschedule, cancel, calendar view.</p></Card>
