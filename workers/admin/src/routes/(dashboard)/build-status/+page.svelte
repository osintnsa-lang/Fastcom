<script lang="ts">
	import Breadcrumbs from '$ui/Breadcrumbs.svelte';

	let pages = [
		{ title: 'Product Management', description: 'CRUD, variants, inventory, categories, bulk editing, media, SEO', status: 'stub' },
		{ title: 'Service Management', description: 'Bookable services, availability, pricing, scheduling', status: 'stub' },
		{ title: 'Order Management', description: 'Lifecycle, refunds, invoices, fulfillment, payment tracking', status: 'stub' },
		{ title: 'Customer Management', description: 'Profiles, order history, segments, activity log', status: 'stub' },
		{ title: 'Analytics Dashboard', description: 'Sales, revenue, traffic, conversions, cohorts, cart metrics', status: 'stub' },
		{ title: 'Marketing & Promotions', description: 'Coupons, discounts, tiered pricing, campaigns', status: 'stub' },
		{ title: 'Content Management', description: 'Pages, blog, media library, navigation', status: 'stub' },
		{ title: 'Payments Management', description: 'Gateway config, transactions, refunds, payouts', status: 'stub' },
		{ title: 'Wallet Management', description: 'Credit system, top-up history, loyalty rewards', status: 'stub' },
		{ title: 'Bookings Management', description: 'View/manage service bookings, reschedule, cancel', status: 'stub' },
		{ title: 'Cart Recovery', description: 'Trigger rules, templates, recovery analytics', status: 'stub' },
		{ title: 'Search Management', description: 'Autocomplete config, search analytics', status: 'stub' },
		{ title: 'Settings', description: 'Shipping, taxes, payments, team, email templates', status: 'stub' },
		{ title: 'Notifications', description: 'In-app alerts, email triggers, webhooks', status: 'stub' },
		{ title: 'Localization', description: 'Multi-currency, multi-language, exchange rates', status: 'stub' },
		{ title: 'Connector Manager', description: 'Install, activate, configure connectors', status: 'stub' },
		{ title: 'Login Page', description: 'Admin authentication with session management', status: 'ready' },
		{ title: 'Dashboard Home', description: 'KPI cards, recent orders, top products', status: 'ready' },
		{ title: 'Admin Shell & Layout', description: 'Sidebar, topbar, dark mode, responsive shell', status: 'ready' },
		{ title: 'Shared UI Components', description: 'DataTable, Modal, Badge, Card, KPICard, Charts, etc.', status: 'ready' }
	];
</script>

<div class="space-y-6">
	<Breadcrumbs items={[{ label: 'Build Status' }]} />
	<div>
		<h1 class="text-2xl font-bold tracking-tight">Scaffold Complete</h1>
		<p class="text-muted-foreground mt-1">The Admin Worker project structure, routes, layout shell, and shared UI components have been scaffolded.</p>
	</div>

	<div class="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
		{#each pages as page}
			<div class="rounded-lg border p-4 {page.status === 'ready' ? 'border-green-200 dark:border-green-800' : ''}">
				<div class="flex items-start justify-between gap-2">
					<div class="min-w-0">
						<h3 class="font-medium text-sm">{page.title}</h3>
						<p class="text-xs text-muted-foreground mt-1">{page.description}</p>
					</div>
					<span class="shrink-0 inline-flex rounded-full px-2 py-0.5 text-xs font-medium {page.status === 'ready' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100'}">
						{page.status}
					</span>
				</div>
			</div>
		{/each}
	</div>
</div>
