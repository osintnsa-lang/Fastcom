<script lang="ts">
	import OrderCard from '$lib/components/OrderCard.svelte';
	import Tabs, { Root as TabsRoot } from '$lib/components/ui/Tabs.svelte';

	const orders = [
		{
			id: '1234',
			date: 'June 20, 2026',
			total: 32.40,
			status: 'shipped',
			items: [
				{ name: 'Cloudflare Pro Plan', image: 'https://placehold.co/100x100' },
				{ name: 'Edge Worker Subscription', image: 'https://placehold.co/100x100' }
			]
		},
		{
			id: '5678',
			date: 'May 12, 2026',
			total: 19.99,
			status: 'delivered',
			items: [
				{ name: 'SvelteShop T-Shirt', image: 'https://placehold.co/100x100' }
			]
		}
	];
</script>

<div class="space-y-8">
	<div>
		<h1 class="text-3xl font-bold tracking-tight">Order History</h1>
		<p class="text-muted-foreground">View and track your previous orders.</p>
	</div>

	<div class="space-y-6">
		<TabsRoot value="all">
			<Tabs>
				<button data-bits-tabs-trigger value="all">All Orders</button>
				<button data-bits-tabs-trigger value="processing">Processing</button>
				<button data-bits-tabs-trigger value="shipped">Shipped</button>
				<button data-bits-tabs-trigger value="delivered">Delivered</button>
			</Tabs>
		</TabsRoot>

		<div class="grid gap-6">
			{#each orders as order}
				<OrderCard {order} />
			{/each}
		</div>
	</div>
</div>
