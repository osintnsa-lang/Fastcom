<script lang="ts">
	import Card from './ui/Card.svelte';
	import Button from './ui/Button.svelte';
	import { Wallet, ArrowUpRight, ArrowDownLeft } from 'lucide-svelte';

	interface Props {
		balance: number;
		currency?: string;
	}

	let { balance, currency = 'USD' }: Props = $props();
</script>

<Card class="bg-primary text-primary-foreground">
	<div class="p-6">
		<div class="flex items-center justify-between">
			<div class="rounded-full bg-primary-foreground/10 p-3">
				<Wallet class="h-6 w-6" />
			</div>
			<div class="text-right">
				<p class="text-xs font-medium uppercase tracking-wider text-primary-foreground/70">Total Balance</p>
				<h2 class="text-3xl font-bold">${balance.toFixed(2)} {currency}</h2>
			</div>
		</div>
		<div class="mt-8 flex gap-3">
			<Button variant="secondary" class="flex-1 gap-2">
				<ArrowUpRight class="h-4 w-4" />
				Top Up
			</a>
			<Button variant="secondary" class="flex-1 gap-2 bg-primary-foreground/10 hover:bg-primary-foreground/20 text-primary-foreground border-transparent">
				<ArrowDownLeft class="h-4 w-4" />
				Withdraw
			</Button>
		</div>
	</div>
</Card>
