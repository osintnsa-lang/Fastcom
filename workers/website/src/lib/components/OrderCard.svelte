<script lang="ts">
	import Card from './ui/Card.svelte';
	import Badge from './ui/Badge.svelte';
	import Button from './ui/Button.svelte';
	import { Package, Truck, CheckCircle2 } from 'lucide-svelte';

	interface Props {
		order: {
			id: string;
			date: string;
			total: number;
			status: 'shipped' | 'processing' | 'delivered' | 'cancelled';
			items: any[];
		};
	}

	let { order }: Props = $props();

	const statusConfig = {
		processing: { label: 'Processing', variant: 'secondary', icon: Package },
		shipped: { label: 'Shipped', variant: 'default', icon: Truck },
		delivered: { label: 'Delivered', variant: 'outline', icon: CheckCircle2 },
		cancelled: { label: 'Cancelled', variant: 'destructive', icon: CheckCircle2 }
	} as const;

	let config = $derived(statusConfig[order.status]);
</script>

<Card>
	<div class="p-6">
		<div class="flex flex-wrap justify-between items-center gap-4 mb-6">
			<div class="flex items-center gap-3">
				<div class="rounded-full bg-muted p-2">
					<config.icon class="h-5 w-5" />
				</div>
				<div>
					<h3 class="font-bold">Order #{order.id}</h3>
					<p class="text-sm text-muted-foreground">{order.date}</p>
				</div>
			</div>
			<div class="flex items-center gap-4">
				<div class="text-right">
					<p class="text-xs text-muted-foreground uppercase tracking-wider">Total</p>
					<p class="font-bold">${order.total.toFixed(2)}</p>
				</div>
				<Badge variant={config.variant}>{config.label}</Badge>
			</div>
		</div>

		<div class="flex gap-4 overflow-x-auto pb-4">
			{#each order.items as item}
				<div class="h-16 w-16 shrink-0 overflow-hidden rounded border bg-muted">
					<img src={item.image} alt={item.name} title={item.name} class="h-full w-full object-cover" />
				</div>
			{/each}
		</div>

		<div class="mt-6 flex justify-end gap-3">
			<Button variant="outline" size="sm" href="/account/orders/{order.id}">Order Details</Button>
			{#if order.status === 'delivered'}
				<Button size="sm">Buy it again</Button>
			{/if}
		</div>
	</div>
</Card>
