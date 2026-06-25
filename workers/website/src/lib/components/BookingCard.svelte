<script lang="ts">
	import Card from './ui/Card.svelte';
	import Badge from './ui/Badge.svelte';
	import Button from './ui/Button.svelte';
	import { Calendar, Clock, MapPin } from 'lucide-svelte';

	interface Props {
		booking: {
			id: string;
			serviceName: string;
			date: string;
			time: string;
			location: string;
			status: 'confirmed' | 'pending' | 'cancelled' | 'completed';
		};
	}

	let { booking }: Props = $props();

	const statusVariants = {
		confirmed: 'default',
		pending: 'secondary',
		cancelled: 'destructive',
		completed: 'outline'
	} as const;
</script>

<Card class="overflow-hidden">
	<div class="p-6">
		<div class="flex justify-between items-start mb-4">
			<div>
				<h3 class="font-bold text-lg">{booking.serviceName}</h3>
				<p class="text-sm text-muted-foreground">Booking ID: {booking.id}</p>
			</div>
			<Badge variant={statusVariants[booking.status]}>
				{booking.status.toUpperCase()}
			</Badge>
		</div>
		<div class="space-y-2">
			<div class="flex items-center gap-2 text-sm text-muted-foreground">
				<Calendar class="h-4 w-4" />
				<span>{booking.date}</span>
			</div>
			<div class="flex items-center gap-2 text-sm text-muted-foreground">
				<Clock class="h-4 w-4" />
				<span>{booking.time}</span>
			</div>
			<div class="flex items-center gap-2 text-sm text-muted-foreground">
				<MapPin class="h-4 w-4" />
				<span>{booking.location}</span>
			</div>
		</div>
		<div class="mt-6 flex gap-2">
			<Button variant="outline" size="sm" class="flex-1">Reschedule</Button>
			<Button variant="outline" size="sm" class="flex-1 text-destructive hover:bg-destructive/10">Cancel</Button>
		</div>
	</div>
</Card>
