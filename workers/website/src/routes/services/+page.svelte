<script lang="ts">
	import Button from '$lib/components/ui/Button.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import Badge from '$lib/components/ui/Badge.svelte';
	import { Calendar, Clock, Star, ArrowRight } from 'lucide-svelte';

	const services = [
		{
			id: 's1',
			name: 'Edge Performance Audit',
			description: 'Deep dive into your worker performance and optimization opportunities.',
			price: 299,
			duration: '60 min',
			rating: 4.9,
			image: 'https://placehold.co/600x400?text=Performance+Audit'
		},
		{
			id: 's2',
			name: 'Database Architecture Review',
			description: 'Optimize your D1 schema and queries for maximum efficiency.',
			price: 199,
			duration: '45 min',
			rating: 4.8,
			image: 'https://placehold.co/600x400?text=DB+Review'
		},
		{
			id: 's3',
			name: 'Cloudflare Zero Trust Setup',
			description: 'Help your team secure their infrastructure with Zero Trust.',
			price: 499,
			duration: '120 min',
			rating: 5.0,
			image: 'https://placehold.co/600x400?text=Zero+Trust'
		}
	];
</script>

<div class="space-y-12">
	<div class="max-w-2xl">
		<h1 class="text-4xl font-bold tracking-tight">Professional Services</h1>
		<p class="mt-4 text-xl text-muted-foreground">
			Book expert consultations and audits to level up your Cloudflare infrastructure.
		</p>
	</div>

	<div class="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
		{#each services as service}
			<Card class="overflow-hidden flex flex-col h-full">
				<div class="aspect-video bg-muted overflow-hidden">
					<img src={service.image} alt={service.name} class="h-full w-full object-cover transition-transform hover:scale-105" />
				</div>
				<div class="p-6 flex flex-col flex-1">
					<div class="flex justify-between items-start mb-2">
						<h3 class="text-xl font-bold">{service.name}</h3>
						<div class="flex items-center gap-1 text-sm font-medium">
							<Star class="h-4 w-4 fill-yellow-400 text-yellow-400" />
							<span>{service.rating}</span>
						</div>
					</div>
					<p class="text-muted-foreground text-sm flex-1">{service.description}</p>
					
					<div class="mt-6 space-y-4">
						<div class="flex items-center justify-between text-sm">
							<div class="flex items-center gap-2 text-muted-foreground">
								<Clock class="h-4 w-4" />
								<span>{service.duration}</span>
							</div>
							<div class="font-bold text-lg">${service.price}</div>
						</div>
						<Button class="w-full gap-2">
							Book Now
							<ArrowRight class="h-4 w-4" />
						</Button>
					</div>
				</div>
			</Card>
		{/each}
	</div>
</div>
