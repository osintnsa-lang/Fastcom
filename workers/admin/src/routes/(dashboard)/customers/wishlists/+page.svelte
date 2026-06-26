<script lang="ts">
	import Breadcrumbs from '$ui/Breadcrumbs.svelte';
	import Card from '$ui/Card.svelte';
	import DataTable from '$ui/DataTable.svelte';
	import Modal from '$ui/Modal.svelte';
	import Badge from '$ui/Badge.svelte';
	import Button from '$ui/Button.svelte';
	import ConfirmDialog from '$ui/ConfirmDialog.svelte';
	import EmptyState from '$ui/EmptyState.svelte';
	import { RefreshCw, Heart, Trash2, Mail, Calendar, Package, Eye } from 'lucide-svelte';
	import { onMount } from 'svelte';
	import { wishlists } from '$lib/utils/api';
	import { formatCurrency, formatDateTime, formatRelativeTime } from '$lib/utils/format';
	import type { WishlistSummary, WishlistWithItems } from '$lib/types';

	// ----------------------------------------------------------------
	// State
	// ----------------------------------------------------------------
	let wishlistList = $state<WishlistSummary[]>([]);
	let loading = $state(true);
	let selectedWishlist = $state<WishlistWithItems | null>(null);
	let detailItems = $state<WishlistWithItems['items']>([]);
	let detailLoading = $state(false);

	let showDetail = $state(false);
	let showRemoveItemConfirm = $state(false);
	let showClearWishlistConfirm = $state(false);
	let pendingItemId = $state<string | null>(null);
	let pendingItemName = $state('');
	let actionPending = $state(false);

	// ----------------------------------------------------------------
	// Table columns
	// ----------------------------------------------------------------
	const columns = [
		{ key: 'customerName', label: 'Customer', sortable: true, searchable: true },
		{ key: 'customerEmail', label: 'Email', sortable: true, searchable: true },
		{ key: 'name', label: 'Wishlist', sortable: true, searchable: true },
		{ key: 'itemCount', label: 'Items', sortable: true },
		{ key: 'totalValue', label: 'Total Value', sortable: true },
		{ key: 'updatedAt', label: 'Last Updated', sortable: true }
	];

	// ----------------------------------------------------------------
	// Data loading
	// ----------------------------------------------------------------
	async function loadWishlists(q = '') {
		loading = true;
		try {
			const params: Record<string, string> = { limit: '50' };
			if (q) params.q = q;
			const res = await wishlists.list(params);
			if (res.success && res.data) {
				wishlistList = res.data.data;
			}
		} catch (err) {
			console.error('Failed to load wishlists:', err);
		} finally {
			loading = false;
		}
	}

	async function openDetail(row: WishlistSummary) {
		showDetail = true;
		detailLoading = true;
		detailItems = [];
		selectedWishlist = { ...row, items: [] };
		try {
			const res = await wishlists.getByCustomer(row.customerId);
			if (res.success && res.data) {
				selectedWishlist = res.data;
				detailItems = res.data.items || [];
			}
		} catch (err) {
			console.error('Failed to load wishlist detail:', err);
		} finally {
			detailLoading = false;
		}
	}

	// ----------------------------------------------------------------
	// Item removal
	// ----------------------------------------------------------------
	function askRemoveItem(itemId: string, productName: string) {
		pendingItemId = itemId;
		pendingItemName = productName;
		showRemoveItemConfirm = true;
	}

	async function confirmRemoveItem() {
		if (!pendingItemId) return;
		actionPending = true;
		try {
			await wishlists.deleteItem(pendingItemId);
			// Remove from local list so the modal updates immediately
			detailItems = detailItems.filter((it) => it.id !== pendingItemId);
			if (selectedWishlist) {
				selectedWishlist = {
					...selectedWishlist,
					items: detailItems,
					itemCount: detailItems.length
				};
			}
			// Refresh the aggregated row in the table
			const idx = wishlistList.findIndex(
				(w) => w.customerId === selectedWishlist?.customerId
			);
			if (idx >= 0 && selectedWishlist) {
				const updated = { ...wishlistList[idx] };
				updated.itemCount = detailItems.length;
				updated.updatedAt = new Date().toISOString();
				wishlistList = [
					...wishlistList.slice(0, idx),
					updated,
					...wishlistList.slice(idx + 1)
				];
			}
			showRemoveItemConfirm = false;
			pendingItemId = null;
			pendingItemName = '';
		} catch (err) {
			console.error('Failed to remove wishlist item:', err);
		} finally {
			actionPending = false;
		}
	}

	// ----------------------------------------------------------------
	// Clear whole wishlist
	// ----------------------------------------------------------------
	function askClearWishlist() {
		if (!selectedWishlist) return;
		showClearWishlistConfirm = true;
	}

	async function confirmClearWishlist() {
		if (!selectedWishlist) return;
		actionPending = true;
		try {
			// Backend supports either deleting the wishlist row directly,
			// or removing items one-by-one. The wishlist row id is canonical.
			await wishlists.deleteWishlist(selectedWishlist.id);
			detailItems = [];
			selectedWishlist = { ...selectedWishlist, items: [], itemCount: 0 };
			// Drop / zero out the row in the table
			wishlistList = wishlistList.map((w) =>
				w.id === selectedWishlist!.id
					? { ...w, itemCount: 0, updatedAt: new Date().toISOString() }
					: w
			);
			showClearWishlistConfirm = false;
		} catch (err) {
			console.error('Failed to clear wishlist:', err);
		} finally {
			actionPending = false;
		}
	}

	// ----------------------------------------------------------------
	// Table row mapping (format for display)
	// ----------------------------------------------------------------
	const tableData = $derived(
		wishlistList.map((w) => ({
			...w,
			id: w.id,
			customerName: w.customerName || w.customerEmail || 'Unknown',
			name: w.name || 'Default',
			itemCount: w.itemCount ?? 0,
			totalValue:
				w.totalValue != null ? formatCurrency(w.totalValue) : '—',
			updatedAt: w.updatedAt ? formatRelativeTime(w.updatedAt) : '—'
		}))
	);

	onMount(() => loadWishlists());
</script>

<div class="space-y-6">
	<Breadcrumbs items={[{ label: 'Customers', href: '/admin/customers' }, { label: 'Wishlists' }]} />

	<div class="flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-bold tracking-tight flex items-center gap-2">
				<Heart class="h-6 w-6 text-rose-500" />
				Wishlists
			</h1>
			<p class="text-muted-foreground mt-1">
				View and manage customer wishlists across the store
			</p>
		</div>
		<Button variant="outline" onclick={() => loadWishlists()}>
			<RefreshCw class="h-4 w-4" /> Refresh
		</Button>
	</div>

	<Card>
		<DataTable
			data={tableData}
			{columns}
			searchable={true}
			searchPlaceholder="Search by customer or wishlist name…"
			pageSize={15}
			emptyMessage="No wishlists yet — customers haven't saved any items."
			loading={loading}
			onRowClick={(row: unknown) => {
				const r = row as WishlistSummary;
				const original = wishlistList.find((w) => w.id === r.id);
				if (original) openDetail(original);
			}}
		/>
	</Card>

	<!-- ============================================================ -->
	<!-- Detail modal: customer's wishlist items                       -->
	<!-- ============================================================ -->
	<Modal
		bind:open={showDetail}
		title={selectedWishlist
			? `${selectedWishlist.customerName || selectedWishlist.customerEmail}'s Wishlist`
			: 'Wishlist'}
		description={selectedWishlist
			? `${selectedWishlist.itemCount} item${selectedWishlist.itemCount === 1 ? '' : 's'} · Last updated ${selectedWishlist.updatedAt ? formatDateTime(selectedWishlist.updatedAt) : '—'}`
			: ''}
		size="xl"
	>
		{#if detailLoading}
			<div class="flex items-center justify-center py-12 text-muted-foreground">
				<div class="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
				<span class="ml-2">Loading wishlist…</span>
			</div>
		{:else if !selectedWishlist}
			<EmptyState title="No wishlist selected" description="Choose a row to view its items." />
		{:else if detailItems.length === 0}
			<EmptyState
				icon={Heart}
				title="This wishlist is empty"
				description="The customer hasn't saved any products yet."
			/>
		{:else}
			<div class="space-y-3">
				<!-- Customer strip -->
				<div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground border-b pb-3">
					<span class="flex items-center gap-1.5">
						<Mail class="h-3.5 w-3.5" />
						{selectedWishlist.customerEmail}
					</span>
					<span class="flex items-center gap-1.5">
						<Calendar class="h-3.5 w-3.5" />
						Added {formatDateTime(detailItems[0].addedAt)}
					</span>
					{#if selectedWishlist.totalValue != null}
						<Badge variant="secondary">
							Total: {formatCurrency(selectedWishlist.totalValue)}
						</Badge>
					{/if}
				</div>

				<!-- Items list -->
				<div class="divide-y rounded-md border">
					{#each detailItems as item (item.id)}
						<div class="flex items-center gap-4 p-3 hover:bg-muted/30 transition-colors">
							<!-- Product thumbnail / placeholder -->
							<div class="h-12 w-12 shrink-0 rounded-md border bg-muted overflow-hidden flex items-center justify-center">
								{#if item.productImage}
									<img
										src={item.productImage}
										alt={item.productName}
										class="h-full w-full object-cover"
									/>
								{:else}
									<Package class="h-5 w-5 text-muted-foreground" />
								{/if}
							</div>

							<!-- Product info -->
							<div class="flex-1 min-w-0">
								<p class="font-medium truncate">{item.productName}</p>
								<div class="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground">
									<span>{formatCurrency(item.price, item.currency || 'USD')}</span>
									{#if item.inStock === false}
										<Badge variant="destructive">Out of stock</Badge>
									{:else if item.inStock === true}
										<Badge variant="success">In stock</Badge>
									{/if}
									<span class="hidden sm:inline">·</span>
									<span class="hidden sm:inline">Added {formatRelativeTime(item.addedAt)}</span>
								</div>
							</div>

							<!-- Remove action -->
							<Button
								variant="ghost"
								size="icon"
								onclick={() => askRemoveItem(item.id, item.productName)}
								aria-label="Remove item"
							>
								<Trash2 class="h-4 w-4 text-destructive" />
							</Button>
						</div>
					{/each}
				</div>
			</div>
		{/if}

		<div slot="footer" class="flex w-full items-center justify-between">
			{#if selectedWishlist && detailItems.length > 0}
				<Button
					variant="outline"
					onclick={askClearWishlist}
					disabled={actionPending}
				>
					<Trash2 class="h-4 w-4" /> Clear wishlist
				</Button>
			{:else}
				<span></span>
			{/if}
			<Button variant="outline" onclick={() => (showDetail = false)}>Close</Button>
		</div>
	</Modal>

	<!-- ============================================================ -->
	<!-- Confirm: remove a single item                                -->
	<!-- ============================================================ -->
	<ConfirmDialog
		bind:open={showRemoveItemConfirm}
		title="Remove from wishlist"
		description={`Remove "${pendingItemName}" from this customer's wishlist?`}
		confirmText="Remove"
		variant="destructive"
		loading={actionPending}
		onConfirm={confirmRemoveItem}
	/>

	<!-- ============================================================ -->
	<!-- Confirm: clear entire wishlist                               -->
	<!-- ============================================================ -->
	<ConfirmDialog
		bind:open={showClearWishlistConfirm}
		title="Clear entire wishlist"
		description={`This will remove all ${detailItems.length} item${detailItems.length === 1 ? '' : 's'} from ${selectedWishlist?.customerName || selectedWishlist?.customerEmail}'s wishlist. This cannot be undone.`}
		confirmText="Clear wishlist"
		variant="destructive"
		loading={actionPending}
		onConfirm={confirmClearWishlist}
	/>
</div>