<script lang="ts">
	import Breadcrumbs from '$ui/Breadcrumbs.svelte';
	import Card from '$ui/Card.svelte';

	const sections = ['General', 'Shipping', 'Taxes', 'Payments', 'Team & Roles', 'Email Templates'];

	let activeSection = $state('General');
</script>

<div class="space-y-6">
	<Breadcrumbs items={[{ label: 'Settings' }]} />
	<div>
		<h1 class="text-2xl font-bold tracking-tight">Settings</h1>
		<p class="text-muted-foreground mt-1">Manage your store configuration</p>
	</div>

	<div class="flex gap-6">
		<nav class="w-48 space-y-1 shrink-0">
			{#each sections as section}
				<button
					onclick={() => (activeSection = section)}
					class="w-full text-left px-3 py-2 rounded-md text-sm transition-colors {activeSection === section ? 'bg-accent text-accent-foreground font-medium' : 'hover:bg-accent/50'}"
				>
					{section}
				</button>
			{/each}
		</nav>
		<div class="flex-1">
			<Card title={activeSection}>
				<p class="text-muted-foreground">{activeSection} settings will be built here.</p>
			</Card>
		</div>
	</div>
</div>
