<script lang="ts">
	import { cn } from '@/utils';
	import { ArrowUpCircle, ArrowDownCircle, ShoppingBag } from 'lucide-svelte';

	interface Props {
		transaction: {
			id: string;
			type: 'deposit' | 'withdrawal' | 'payment';
			amount: number;
			date: string;
			description: string;
			status: 'completed' | 'pending' | 'failed';
		};
	}

	let { transaction }: Props = $props();

	const icons = {
		deposit: { icon: ArrowUpCircle, color: 'text-green-500' },
		withdrawal: { icon: ArrowDownCircle, color: 'text-red-500' },
		payment: { icon: ShoppingBag, color: 'text-blue-500' }
	};

	let config = $derived(icons[transaction.type]);
</script>

<div class="flex items-center justify-between py-4 border-b last:border-0">
	<div class="flex items-center gap-4">
		<div class={cn('rounded-full p-2 bg-muted', config.color)}>
			<config.icon class="h-5 w-5" />
		</div>
		<div>
			<p class="text-sm font-medium">{transaction.description}</p>
			<p class="text-xs text-muted-foreground">{transaction.date}</p>
		</div>
	</div>
	<div class="text-right">
		<p class={cn('text-sm font-bold', transaction.amount > 0 ? 'text-green-500' : 'text-foreground')}>
			{transaction.amount > 0 ? '+' : ''}{transaction.amount.toFixed(2)}
		</p>
		<p class="text-[10px] uppercase tracking-wide text-muted-foreground">{transaction.status}</p>
	</div>
</div>
