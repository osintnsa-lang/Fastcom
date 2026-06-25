<script lang="ts">
	import WalletBalanceCard from '$lib/components/WalletBalanceCard.svelte';
	import TransactionRow from '$lib/components/TransactionRow.svelte';
	import Card from '$lib/components/ui/Card.svelte';

	const transactions = [
		{
			id: 'T-1',
			type: 'deposit',
			amount: 50.00,
			date: 'June 20, 2026',
			description: 'Wallet Top Up',
			status: 'completed'
		},
		{
			id: 'T-2',
			type: 'payment',
			amount: -32.40,
			date: 'June 20, 2026',
			description: 'Payment for Order #1234',
			status: 'completed'
		},
		{
			id: 'T-3',
			type: 'deposit',
			amount: 19.99,
			date: 'May 12, 2026',
			description: 'Refund for Order #5678',
			status: 'completed'
		}
	];
</script>

<div class="space-y-8">
	<div>
		<h1 class="text-3xl font-bold tracking-tight">Wallet</h1>
		<p class="text-muted-foreground">Manage your credit balance and view transaction history.</p>
	</div>

	<div class="grid gap-8 lg:grid-cols-3">
		<div class="lg:col-span-1">
			<WalletBalanceCard balance={37.59} />
		</div>
		
		<Card class="lg:col-span-2 p-6">
			<h2 class="text-xl font-semibold mb-6">Recent Transactions</h2>
			<div class="flex flex-col">
				{#each transactions as transaction}
					<TransactionRow {transaction} />
				{/each}
			</div>
		</Card>
	</div>
</div>
