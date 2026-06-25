<script lang="ts">
	import Button from '$lib/components/ui/Button.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import { CreditCard, Wallet, Loader2, Lock } from 'lucide-svelte';
	import { goto } from '$app/navigation';

	let useWalletCredit = $state(false);
	let isProcessing = $state(false);
	let walletBalance = 50.0;
	let orderTotal = 32.40;

	async function handlePayment() {
		isProcessing = true;
		// Simulate payment processing
		await new Promise((resolve) => setTimeout(resolve, 2000));
		isProcessing = false;
		goto('/checkout/success');
	}
</script>

<div class="mx-auto max-w-2xl space-y-8">
	<div class="flex items-center gap-4">
		<a href="/checkout" class="text-sm text-muted-foreground hover:text-primary">← Back to Shipping</a>
		<h1 class="text-3xl font-bold tracking-tight">Payment</h1>
	</div>

	<div class="grid gap-8">
		<!-- Wallet Credit -->
		<Card class="p-6 border-primary/20 bg-primary/5">
			<div class="flex items-center justify-between">
				<div class="flex items-center gap-4">
					<div class="rounded-full bg-primary/10 p-2">
						<Wallet class="h-5 w-5 text-primary" />
					</div>
					<div>
						<p class="font-semibold">Wallet Credit</p>
						<p class="text-sm text-muted-foreground">Available balance: ${walletBalance.toFixed(2)}</p>
					</div>
				</div>
				<div class="flex items-center gap-2">
					<span class="text-sm font-medium">{useWalletCredit ? 'Applied' : 'Apply'}</span>
					<input
						type="checkbox"
						bind:checked={useWalletCredit}
						class="h-5 w-5 rounded border-gray-300 text-primary focus:ring-primary"
					/>
				</div>
			</div>
		</Card>

		<!-- Card Details -->
		<section class="space-y-4">
			<div class="flex items-center justify-between">
				<h2 class="text-xl font-semibold">Credit Card</h2>
				<div class="flex gap-2">
					<div class="h-6 w-8 bg-muted rounded"></div>
					<div class="h-6 w-8 bg-muted rounded"></div>
					<div class="h-6 w-8 bg-muted rounded"></div>
				</div>
			</div>
			<Card class="p-6">
				<form class="space-y-4">
					<div class="space-y-2">
						<label for="cardNumber" class="text-sm font-medium">Card Number</label>
						<div class="relative">
							<CreditCard class="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
							<Input id="cardNumber" placeholder="0000 0000 0000 0000" class="pl-10" />
						</div>
					</div>
					<div class="grid grid-cols-2 gap-4">
						<div class="space-y-2">
							<label for="expiry" class="text-sm font-medium">Expiry Date</label>
							<Input id="expiry" placeholder="MM / YY" />
						</div>
						<div class="space-y-2">
							<label for="cvc" class="text-sm font-medium">CVC</label>
							<Input id="cvc" placeholder="123" />
						</div>
					</div>
				</form>
			</Card>
		</section>

		<!-- Final Summary & Action -->
		<div class="space-y-4 pt-4 border-t">
			<div class="space-y-2">
				<div class="flex justify-between text-sm text-muted-foreground">
					<span>Order Total</span>
					<span>${orderTotal.toFixed(2)}</span>
				</div>
				{#if useWalletCredit}
					<div class="flex justify-between text-sm text-green-600">
						<span>Wallet Credit Applied</span>
						<span>-${orderTotal.toFixed(2)}</span>
					</div>
				{/if}
				<div class="flex justify-between text-xl font-bold pt-2">
					<span>To Pay</span>
					<span>${useWalletCredit ? '0.00' : orderTotal.toFixed(2)}</span>
				</div>
			</div>

			<Button
				size="lg"
				class="w-full h-14 text-lg gap-2"
				disabled={isProcessing}
				onclick={handlePayment}
			>
				{#if isProcessing}
					<Loader2 class="h-5 w-5 animate-spin" />
					Processing...
				{:else}
					<Lock class="h-5 w-5" />
					Complete Purchase
				{/if}
			</Button>
			<p class="text-center text-xs text-muted-foreground">
				Your payment is secured by industry-standard encryption.
			</p>
		</div>
	</div>
</div>
