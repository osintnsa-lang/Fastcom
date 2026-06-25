<script lang="ts">
	import Breadcrumbs from '$ui/Breadcrumbs.svelte';
	import Card from '$ui/Card.svelte';
	import Button from '$ui/Button.svelte';
	import Input from '$ui/Input.svelte';
	import DataTable from '$ui/DataTable.svelte';
	import { onMount } from 'svelte';
	import { RefreshCw, Globe, DollarSign, Languages } from 'lucide-svelte';

	let currencies = [
		{ code: 'USD', name: 'US Dollar', rate: '1.0000', symbol: '$' },
		{ code: 'EUR', name: 'Euro', rate: '0.9200', symbol: '€' },
		{ code: 'GBP', name: 'British Pound', rate: '0.7900', symbol: '£' },
		{ code: 'CAD', name: 'Canadian Dollar', rate: '1.3600', symbol: 'C$' },
		{ code: 'AUD', name: 'Australian Dollar', rate: '1.5200', symbol: 'A$' },
	];

	let locales = [
		{ code: 'en-US', name: 'English (US)', default: true },
		{ code: 'en-GB', name: 'English (UK)' },
		{ code: 'fr-FR', name: 'French (France)' },
		{ code: 'de-DE', name: 'German (Germany)' },
		{ code: 'es-ES', name: 'Spanish (Spain)' },
	];
</script>

<div class="space-y-6">
	<Breadcrumbs items={[{ label: 'Localization' }]} />
	<div><h1 class="text-2xl font-bold tracking-tight">Localization</h1><p class="text-muted-foreground mt-1">Multi-currency, multi-language, and locale configuration</p></div>

	<div class="grid gap-6 lg:grid-cols-2">
		<Card title="Exchange Rates">
			<DataTable data={currencies}
				columns={[{ key: 'code', label: 'Code' }, { key: 'name', label: 'Name' }, { key: 'rate', label: 'Rate to USD' }, { key: 'symbol', label: 'Symbol' }]}
				pageSize={10} />
		</Card>

		<Card title="Languages & Locales">
			<DataTable data={locales}
				columns={[{ key: 'code', label: 'Locale' }, { key: 'name', label: 'Name' }, { key: 'default', label: 'Default', render: (l: any) => l.default ? '✓' : '' }]}
				pageSize={10} />
		</Card>
	</div>
</div>