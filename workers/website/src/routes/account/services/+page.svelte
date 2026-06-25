<script lang="ts">
	import BookingCard from '$lib/components/BookingCard.svelte';
	import Tabs, { Root as TabsRoot } from '$lib/components/ui/Tabs.svelte';

	const bookings = [
		{
			id: 'B-9921',
			serviceName: 'Edge Performance Audit',
			date: 'July 15, 2026',
			time: '10:00 AM',
			location: 'Online (Zoom)',
			status: 'confirmed'
		},
		{
			id: 'B-8832',
			serviceName: 'Database Architecture Review',
			date: 'June 05, 2026',
			time: '02:30 PM',
			location: 'Online (Google Meet)',
			status: 'completed'
		}
	];
</script>

<div class="space-y-8">
	<div>
		<h1 class="text-3xl font-bold tracking-tight">Booked Services</h1>
		<p class="text-muted-foreground">Manage your upcoming and past service bookings.</p>
	</div>

	<div class="space-y-6">
		<TabsRoot value="upcoming">
			<Tabs>
				<button data-bits-tabs-trigger value="upcoming">Upcoming</button>
				<button data-bits-tabs-trigger value="past">Past Services</button>
				<button data-bits-tabs-trigger value="cancelled">Cancelled</button>
			</Tabs>
		</TabsRoot>

		<div class="grid gap-6 md:grid-cols-2">
			{#each bookings as booking}
				<BookingCard {booking} />
			{/each}
		</div>
	</div>
</div>
