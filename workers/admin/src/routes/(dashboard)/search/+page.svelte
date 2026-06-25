<script lang="ts">
	import Breadcrumbs from '$ui/Breadcrumbs.svelte';
	import Card from '$ui/Card.svelte';
	import DataTable from '$ui/DataTable.svelte';
	import Button from '$ui/Button.svelte';
	import Input from '$ui/Input.svelte';
	import { onMount } from 'svelte';
	import { products } from '$lib/utils/api';
	import { RefreshCw, Search as SearchIcon, TrendingUp, TrendingDown } from 'lucide-svelte';
	import KPICard from '$dashboard/KPICard.svelte';

	let searchCount = $state(1247);
	let noResultSearches = $state(89);

	let topSearches = [
		{ term: 'wireless headphones', count: 142 },
		{ term: 'summer dress', count: 98 },
		{ term: 'running shoes', count: 76 },
		{ term: 'smart watch', count: 54 },
		{ term: 'phone case', count: 43 },
	];

	let noResults = [
		{ term: 'xyz product', count: 12 },
		{ term: 'nike shoes', count: 8 },
		{ term: 'iphone 20', count: 5 },
	];
</script>

<div class="space-y-6">
	<Breadcrumbs items={[{ label: 'Search', href: '/admin/search' }]} />
	<div><h1 class="text-2xl font-bold tracking-tight">Search Management</h1><p class="text-muted-foreground mt-1">Autocomplete configuration and search analytics</p></div>

	<div class="grid gap-4 md:grid-cols-2">
		<KPICard title="Total Searches" value={searchCount} format="number" icon={SearchIcon} change={8.3} trend="increase" />
		<KPICard title="No-Result Searches" value={noResultSearches} format="number" icon={TrendingDown} change={-3.2} trend="decrease" />
	</div>

	<div class="grid gap-6 lg:grid-cols-2">
		<Card title="Top Search Terms">
			<DataTable data={topSearches}
				columns={[{ key: 'term', label: 'Search Term', searchable: true }, { key: 'count', label: 'Searches', sortable: true }]}
				pageSize={10} />
		</Card>

		<Card title="Searches With No Results">
			<DataTable data={noResults}
				columns={[{ key: 'term', label: 'Search Term', searchable: true }, { key: 'count', label: 'Attempts', sortable: true }]}
				pageSize={10} />
		</Card>
	</div>
</div>