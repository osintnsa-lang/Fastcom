<script lang="ts">
	import Button from '$lib/components/ui/Button.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import { CheckCircle2, ShoppingBag, ArrowRight } from 'lucide-svelte';

	const orderId = 'ORD-2026-X99Y';
</script>

<div class="flex flex-col items-center justify-center py-12 space-y-8 text-center">
	<div class="rounded-full bg-green-100 p-6 dark:bg-green-900/20">
		<CheckCircle2 class="h-16 w-16 text-green-600" />
	</div>

	<div class="space-y-2">
		<h1 class="text-4xl font-bold tracking-tight">Order Confirmed!</h1>
		<p class="text-xl text-muted-foreground">Thank you for your purchase.</p>
		<p class="text-sm font-mono bg-muted px-4 py-2 rounded-lg inline-block mt-4">Order ID: {orderId}</p>
	</div>

	<Card class="max-w-md w-full p-8 space-y-6">
		<div class="space-y-4 text-left">
			<h2 class="font-semibold text-lg">What happens next?</h2>
			<ul class="space-y-3">
				<li class="flex gap-3 text-sm">
					<div class="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center shrink-0">1</div>
					<p>You'll receive a confirmation email with your order details shortly.</p>
				</li>
				<li class="flex gap-3 text-sm">
					<div class="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center shrink-0">2</div>
					<p>We'll notify you as soon as your items have been shipped.</p>
				</li>
				<li class="flex gap-3 text-sm">
					<div class="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center shrink-0">3</div>
					<p>You can track your order status anytime in your dashboard.</p>
				</li>
			</ul>
		</div>

		<div class="flex flex-col gap-3 pt-4">
			<Button href="/account/orders" class="w-full h-12 gap-2">
				View Order History
				<ArrowRight class="h-4 w-4" />
			</Button>
			<Button variant="outline" href="/" class="w-full h-12 gap-2">
				<ShoppingBag class="h-4 w-4" />
				Continue Shopping
			</Button>
		</div>
	</Card>
</div>
