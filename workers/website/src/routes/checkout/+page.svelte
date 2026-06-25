<script lang="ts">
	import Button from '$lib/components/ui/Button.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import AddressForm from '$lib/components/AddressForm.svelte';
	import { ShoppingCart, Truck, CreditCard, CheckCircle2 } from 'lucide-svelte';

	// Mock items for summary
	const items = [
		{ id: '1', name: 'Cloudflare Pro Plan', price: 20, quantity: 1 },
		{ id: '2', name: 'Edge Worker Subscription', price: 5, quantity: 2 }
	];

	let subtotal = $derived(items.reduce((acc, item) => acc + item.price * item.quantity, 0));
	let shipping = 0;
	let tax = $derived(subtotal * 0.08);
	let total = $derived(subtotal + shipping + tax);

	let promoCode = $state('');
</script>

<div class="space-y-8">
	<h1 class="text-3xl font-bold tracking-tight">Checkout</h1>

	<div class="grid grid-cols-1 gap-12 lg:grid-cols-3">
		<!-- Checkout Form -->
		<div class="lg:col-span-2 space-y-8">
			<!-- Step 1: Shipping Address -->
			<section class="space-y-4">
				<div class="flex items-center gap-4">
					<div class="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">1</div>
					<h2 class="text-xl font-semibold">Shipping Address</h2>
				</div>
				<Card class="p-6">
					<AddressForm />
				</Card>
			</section>

			<!-- Step 2: Shipping Method -->
			<section class="space-y-4">
				<div class="flex items-center gap-4">
					<div class="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">2</div>
					<h2 class="text-xl font-semibold">Shipping Method</h2>
				</div>
				<Card class="p-6">
					<div class="grid gap-4">
						<label class="flex items-center justify-between p-4 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
							<div class="flex items-center gap-4">
								<input type="radio" name="shipping" value="standard" checked class="h-4 w-4 text-primary focus:ring-primary" />
								<div>
									<p class="font-medium">Standard Shipping</p>
									<p class="text-xs text-muted-foreground">3-5 business days</p>
								</div>
							</div>
							<span class="font-bold">Free</span>
						</label>
						<label class="flex items-center justify-between p-4 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
							<div class="flex items-center gap-4">
								<input type="radio" name="shipping" value="express" class="h-4 w-4 text-primary focus:ring-primary" />
								<div>
									<p class="font-medium">Express Shipping</p>
									<p class="text-xs text-muted-foreground">1-2 business days</p>
								</div>
							</div>
							<span class="font-bold">$15.00</span>
						</label>
					</div>
				</Card>
			</section>

			<div class="flex justify-end">
				<Button size="lg" href="/checkout/payment" class="gap-2">
					Continue to Payment
					<CreditCard class="h-4 w-4" />
				</Button>
			</div>
		</div>

		<!-- Order Summary Sidebar -->
		<div class="space-y-6">
			<Card class="p-6">
				<h2 class="text-lg font-semibold mb-4">Order Summary</h2>
				<div class="space-y-4">
					{#each items as item}
						<div class="flex justify-between text-sm">
							<span class="text-muted-foreground">{item.name} x {item.quantity}</span>
							<span>${(item.price * item.quantity).toFixed(2)}</span>
						</div>
					{/each}
					<div class="border-t pt-4 space-y-2">
						<div class="flex justify-between text-sm">
							<span class="text-muted-foreground">Subtotal</span>
							<span>${subtotal.toFixed(2)}</span>
						</div>
						<div class="flex justify-between text-sm">
							<span class="text-muted-foreground">Shipping</span>
							<span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
						</div>
						<div class="flex justify-between text-sm">
							<span class="text-muted-foreground">Tax</span>
							<span>${tax.toFixed(2)}</span>
						</div>
						<div class="flex justify-between font-bold text-lg pt-2">
							<span>Total</span>
							<span>${total.toFixed(2)}</span>
						</div>
					</div>
				</div>

				<div class="mt-6 space-y-2">
					<label for="promo" class="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Promo Code</label>
					<div class="flex gap-2">
						<Input id="promo" placeholder="Enter code" bind:value={promoCode} />
						<Button variant="outline">Apply</Button>
					</div>
				</div>
			</Card>

			<div class="flex items-center gap-2 text-xs text-muted-foreground px-2">
				<Truck class="h-4 w-4" />
				<span>Fast and secure delivery guaranteed.</span>
			</div>
		</div>
	</div>
</div>
