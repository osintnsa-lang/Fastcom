<script lang="ts">
	import Breadcrumbs from '$ui/Breadcrumbs.svelte';
	import Card from '$ui/Card.svelte';
	import Button from '$ui/Button.svelte';
	import Input from '$ui/Input.svelte';
	import Badge from '$ui/Badge.svelte';
	import { RefreshCw, ShoppingCart, Mail, Clock } from 'lucide-svelte';
	import KPICard from '$dashboard/KPICard.svelte';

	let recoveryRate = $state(12.5);
	let abandonedCarts = $state(47);
	let recoveredCarts = $state(6);
	let emailDelay = $state(60);
	let reminderEnabled = $state(true);
	let saving = $state(false);
</script>

<div class="space-y-6">
	<Breadcrumbs items={[{ label: 'Cart Recovery' }]} />
	<div><h1 class="text-2xl font-bold tracking-tight">Abandoned Cart Recovery</h1><p class="text-muted-foreground mt-1">Configure triggers, templates, and view recovery analytics</p></div>

	<div class="grid gap-4 md:grid-cols-3">
		<KPICard title="Abandoned Carts" value={abandonedCarts} format="number" icon={ShoppingCart} change={0} trend="neutral" />
		<KPICard title="Recovered Carts" value={recoveredCarts} format="number" icon={Mail} change={0} trend="neutral" />
		<KPICard title="Recovery Rate" value={recoveryRate / 100} format="percent" icon={Clock} change={0} trend="neutral" />
	</div>

	<Card title="Recovery Settings">
		<div class="space-y-4 max-w-md">
			<div class="flex items-center justify-between">
				<span class="text-sm font-medium">Enable Cart Recovery Emails</span>
				<label class="relative inline-flex h-6 w-11 cursor-pointer items-center">
					<input type="checkbox" bind:checked={reminderEnabled} class="peer sr-only" />
					<span class="absolute inset-0 rounded-full bg-muted peer-checked:bg-primary transition-colors"></span>
					<span class="absolute left-0.5 h-5 w-5 rounded-full bg-white transition-transform peer-checked:translate-x-5"></span>
				</label>
			</div>

			<div>
				<label class="text-sm font-medium">Email Delay (minutes after abandonment)</label>
				<input type="range" bind:value={emailDelay} min={15} max={1440} class="w-full mt-2" />
				<p class="text-xs text-muted-foreground mt-1">Send first reminder {emailDelay} minutes after cart abandonment</p>
			</div>

			<Button disabled={saving}>Save Settings</Button>
		</div>
	</Card>

	<Card title="Email Templates">
		<div class="text-sm text-muted-foreground">
			<p>Configure email templates for abandoned cart reminders:</p>
			<ul class="list-disc pl-5 mt-2 space-y-1">
				<li>First reminder - sent after delay</li>
				<li>Second reminder - sent 24 hours later</li>
				<li>Final reminder - sent 72 hours later</li>
			</ul>
		</div>
	</Card>
</div>