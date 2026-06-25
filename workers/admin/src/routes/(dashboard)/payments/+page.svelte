<script lang="ts">
	import Breadcrumbs from '$ui/Breadcrumbs.svelte';
	import Card from '$ui/Card.svelte';
</script>

<Breadcrumbs items={[{label: 'Payments'}]} />
<div><h1 class="text-2xl font-bold tracking-tight">Payments</h1><p class="text-muted-foreground mt-1">Gateway configuration, transactions, refunds</p></div>
<Card><p class="text-muted-foreground">Payment management UI: gateway config, transaction history, refunds, payout reports.</p></Card>
