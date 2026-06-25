<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import { ArrowUpDown, ArrowUp, ArrowDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Search, X } from 'lucide-svelte';
	import { tv } from 'tailwind-variants';
	import Input from './Input.svelte';
	import Select from './Select.svelte';
	import Button from './Button.svelte';

	const table = tv({
		slots: {
			wrapper: 'relative w-full overflow-auto',
			table: 'w-full caption-bottom text-sm',
			header: 'border-b bg-muted/50',
			headerRow: '[&>th]:h-12 [&>th]:px-4 [&>th]:text-left [&>th]:align-middle [&>th]:font-medium [&>th]:text-muted-foreground',
			body: '[&>tr:last-child]:border-0',
			row: 'border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted cursor-pointer',
			cell: 'p-4 align-middle [&:has([role=checkbox])]:pr-0',
			footer: 'flex items-center justify-between px-2 py-4 border-t'
		}
	});

	type Column<T> = {
		key: string;
		label: string;
		sortable?: boolean;
		searchable?: boolean;
		filterType?: 'text' | 'select' | 'date' | 'number';
		filterOptions?: { value: string; label: string }[];
		width?: string;
		render?: (row: T) => string;
	};

	type SortDirection = 'asc' | 'desc';

	let {
		data = [],
		columns = [],
		pageSize = 10,
		selectable = false,
		searchable: globalSearchable = false,
		searchPlaceholder = 'Search...',
		class: className = '',
		loading = false,
		emptyMessage = 'No results found.',
		onRowClick
	}: {
		data: unknown[];
		columns: Column<unknown>[];
		pageSize?: number;
		selectable?: boolean;
		searchable?: boolean;
		searchPlaceholder?: string;
		class?: string;
		loading?: boolean;
		emptyMessage?: string;
		onRowClick?: (row: unknown) => void;
	} = $props();

	let currentPage = $state(1);
	let sortKey = $state<string | null>(null);
	let sortDir = $state<SortDirection>('asc');
	let globalSearch = $state('');
	let selectedRows = $state<Set<number>>(new Set());
	let columnFilters = $state<Record<string, string>>({});

	const { wrapper, table: tbl, header, headerRow, body, row, cell, footer } = table();

	// Sorting
	function toggleSort(key: string) {
		if (sortKey === key) {
			sortDir = sortDir === 'asc' ? 'desc' : 'asc';
		} else {
			sortKey = key;
			sortDir = 'asc';
		}
	}

	// Filtering and searching
	const filtered = $derived.by(() => {
		let result = [...data];

		// Global search
		if (globalSearch) {
			const q = globalSearch.toLowerCase();
			result = result.filter((row: Record<string, unknown>) =>
				columns.some((col) => {
					if (!col.searchable) return false;
					const val = String(row[col.key] ?? '');
					return val.toLowerCase().includes(q);
				})
			);
		}

		// Column filters
		Object.entries(columnFilters).forEach(([key, filterVal]) => {
			if (!filterVal) return;
			result = result.filter((row: Record<string, unknown>) => {
				const val = String(row[key] ?? '');
				return val.toLowerCase().includes(filterVal.toLowerCase());
			});
		});

		// Sorting
		if (sortKey) {
			result.sort((a: Record<string, unknown>, b: Record<string, unknown>) => {
				const aVal = a[sortKey!];
				const bVal = b[sortKey!];
				const cmp = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
				return sortDir === 'asc' ? cmp : -cmp;
			});
		}

		return result;
	});

	const totalPages = $derived(Math.max(1, Math.ceil(filtered.length / pageSize)));
	const paginated = $derived(filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize));

	function selectAll() {
		if (selectedRows.size === paginated.length) {
			selectedRows = new Set();
		} else {
			selectedRows = new Set(paginated.map((_, i) => (currentPage - 1) * pageSize + i));
		}
	}

	function toggleRow(index: number) {
		const newSet = new Set(selectedRows);
		if (newSet.has(index)) {
			newSet.delete(index);
		} else {
			newSet.add(index);
		}
		selectedRows = newSet;
	}
</script>

<div class={cn('space-y-4', className)}>
	<!-- Toolbar -->
	<div class="flex items-center justify-between gap-4">
		{#if globalSearchable}
			<div class="relative w-full max-w-sm">
				<Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
				<input
					type="text"
					bind:value={globalSearch}
					placeholder={searchPlaceholder}
					class="flex h-10 w-full rounded-md border border-input bg-background pl-10 pr-10 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
				/>
				{#if globalSearch}
					<button class="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" onclick={() => (globalSearch = '')}>
						<X class="h-4 w-4" />
					</button>
				{/if}
			</div>
		{/if}

		{#if selectedRows.size > 0}
			<span class="text-sm text-muted-foreground">{selectedRows.size} selected</span>
		{/if}
	</div>

	<!-- Table -->
	<div class={wrapper()}>
		<table class={tbl()}>
			<thead class={header()}>
				<tr class={headerRow()}>
					{#if selectable}
						<th class="w-12">
							<input
								type="checkbox"
								checked={selectedRows.size === paginated.length && paginated.length > 0}
								onchange={selectAll}
								class="h-4 w-4 rounded border-gray-300"
							/>
						</th>
					{/if}
					{#each columns as col}
						<th class={cn('relative', col.sortable && 'cursor-pointer select-none')} onclick={() => col.sortable && toggleSort(col.key)} style={col.width ? `width: ${col.width}` : ''}>
							<div class="flex items-center gap-1">
								{col.label}
								{#if col.sortable}
									{#if sortKey === col.key}
										{#if sortDir === 'asc'}
											<ArrowUp class="h-3.5 w-3.5" />
										{:else}
											<ArrowDown class="h-3.5 w-3.5" />
										{/if}
									{:else}
										<ArrowUpDown class="h-3.5 w-3.5 opacity-30" />
									{/if}
								{/if}
							</div>
						</th>
					{/each}
				</tr>
			</thead>
			<tbody class={body()}>
				{#if loading}
					<tr>
						<td colspan={columns.length + (selectable ? 1 : 0)} class="text-center py-12">
							<div class="flex items-center justify-center gap-2 text-muted-foreground">
								<div class="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
								Loading...
							</div>
						</td>
					</tr>
				{:else if paginated.length === 0}
					<tr>
						<td colspan={columns.length + (selectable ? 1 : 0)} class="text-center py-12 text-muted-foreground">
							{emptyMessage}
						</td>
					</tr>
				{:else}
					{#each paginated as row, i}
						<tr
							class={row()}
							data-state={selectedRows.has((currentPage - 1) * pageSize + i) ? 'selected' : ''}
							onclick={() => onRowClick?.(row)}
							role="row"
						>
							{#if selectable}
								<td class={cell()}>
									<input
										type="checkbox"
										checked={selectedRows.has((currentPage - 1) * pageSize + i)}
										onchange={() => toggleRow((currentPage - 1) * pageSize + i)}
										onclick={(e) => e.stopPropagation()}
										class="h-4 w-4 rounded border-gray-300"
									/>
								</td>
							{/if}
							{#each columns as col}
								<td class={cell()}>
									{col.render?.(row as Record<string, unknown>) ?? String((row as Record<string, unknown>)[col.key] ?? '')}
								</td>
							{/each}
						</tr>
					{/each}
				{/if}
			</tbody>
		</table>
	</div>

	<!-- Pagination -->
	<div class={footer()}>
		<span class="text-sm text-muted-foreground">
			{filtered.length} result{filtered.length !== 1 ? 's' : ''}
		</span>
		<div class="flex items-center gap-1">
			<button
				class="inline-flex h-8 w-8 items-center justify-center rounded-md border hover:bg-accent disabled:opacity-50"
				disabled={currentPage === 1}
				onclick={() => (currentPage = 1)}
			>
				<ChevronsLeft class="h-4 w-4" />
			</button>
			<button
				class="inline-flex h-8 w-8 items-center justify-center rounded-md border hover:bg-accent disabled:opacity-50"
				disabled={currentPage === 1}
				onclick={() => currentPage > 1 && currentPage--}
			>
				<ChevronLeft class="h-4 w-4" />
			</button>

			{#each { length: totalPages } as _, i}
				<button
					class={cn(
						'inline-flex h-8 w-8 items-center justify-center rounded-md text-sm',
						currentPage === i + 1 ? 'bg-primary text-primary-foreground' : 'hover:bg-accent'
					)}
					onclick={() => (currentPage = i + 1)}
				>
					{i + 1}
				</button>
			{/each}

			<button
				class="inline-flex h-8 w-8 items-center justify-center rounded-md border hover:bg-accent disabled:opacity-50"
				disabled={currentPage === totalPages}
				onclick={() => currentPage < totalPages && currentPage++}
			>
				<ChevronRight class="h-4 w-4" />
			</button>
			<button
				class="inline-flex h-8 w-8 items-center justify-center rounded-md border hover:bg-accent disabled:opacity-50"
				disabled={currentPage === totalPages}
				onclick={() => (currentPage = totalPages)}
			>
				<ChevronsRight class="h-4 w-4" />
			</button>
		</div>
	</div>
</div>
