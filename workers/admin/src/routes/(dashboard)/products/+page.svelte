<script lang="ts">
	import Breadcrumbs from '$ui/Breadcrumbs.svelte';
	import Card from '$ui/Card.svelte';
	import Button from '$ui/Button.svelte';
	import DataTable from '$ui/DataTable.svelte';
	import Badge from '$ui/Badge.svelte';
	import Modal from '$ui/Modal.svelte';
	import Input from '$ui/Input.svelte';
	import ConfirmDialog from '$ui/ConfirmDialog.svelte';
	import { Plus, Pencil, Trash2, Eye, Search, RefreshCw } from 'lucide-svelte';
	import { onMount } from 'svelte';
	import { products, categories } from '$lib/utils/api';

	let productList = $state<any[]>([]);
	let categoryList = $state<any[]>([]);
	let loading = $state(true);
	let searchQuery = $state('');
	let selectedProduct = $state<any | null>(null);
	let showCreateModal = $state(false);
	let showEditModal = $state(false);
	let showDeleteConfirm = $state(false);
	let saving = $state(false);

	// Form state
	let formTitle = $state('');
	let formSku = $state('');
	let formPrice = $state(0);
	let formComparePrice = $state(0);
	let formDescription = $state('');
	let formCategoryId = $state('');
	let formIsActive = $state(true);
	let formSlug = $state('');

	const columns = [
		{ key: 'title', label: 'Product', sortable: true, searchable: true },
		{ key: 'sku', label: 'SKU', sortable: true },
		{ key: 'price', label: 'Price', sortable: true },
		{ key: 'is_active', label: 'Status', sortable: true },
		{ key: 'created_at', label: 'Created', sortable: true },
	];

	async function loadProducts(q = '') {
		loading = true;
		try {
			const res = await products.list(q ? { q, limit: '50' } : { limit: '50' });
			if (res.success && res.data) {
				productList = res.data.data;
			}
		} catch (err) {
			console.error('Failed to load products:', err);
		} finally {
			loading = false;
		}
	}

	async function loadCategories() {
		try {
			const res = await categories.list({ limit: '100' });
			if (res.success && res.data) {
				categoryList = res.data.data;
			}
		} catch (err) {
			console.error('Failed to load categories:', err);
		}
	}

	async function saveProduct() {
		saving = true;
		try {
			const payload = {
				title: formTitle,
				sku: formSku,
				price: formPrice,
				compare_at_price: formComparePrice || undefined,
				description: formDescription,
				category_id: formCategoryId || undefined,
				is_active: formIsActive,
				slug: formSlug || formTitle.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
			};

			if (showEditModal && selectedProduct) {
				await products.update(selectedProduct.id, payload);
			} else {
				await products.create(payload);
			}

			showCreateModal = false;
			showEditModal = false;
			resetForm();
			await loadProducts(searchQuery);
		} catch (err) {
			console.error('Failed to save product:', err);
		} finally {
			saving = false;
		}
	}

	async function deleteProduct() {
		if (!selectedProduct) return;
		try {
			await products.delete(selectedProduct.id);
			showDeleteConfirm = false;
			selectedProduct = null;
			await loadProducts(searchQuery);
		} catch (err) {
			console.error('Failed to delete product:', err);
		}
	}

	function editProduct(product: any) {
		selectedProduct = product;
		formTitle = product.title || '';
		formSku = product.sku || '';
		formPrice = product.price || 0;
		formComparePrice = product.compare_at_price || 0;
		formDescription = product.description || '';
		formCategoryId = product.category_id || '';
		formIsActive = product.is_active !== false;
		formSlug = product.slug || '';
		showEditModal = true;
	}

	function resetForm() {
		formTitle = '';
		formSku = '';
		formPrice = 0;
		formComparePrice = 0;
		formDescription = '';
		formCategoryId = '';
		formIsActive = true;
		formSlug = '';
		selectedProduct = null;
	}

	$effect(() => {
		if (searchQuery) {
			loadProducts(searchQuery);
		}
	});

	onMount(() => {
		loadProducts();
		loadCategories();
	});
</script>

<div class="space-y-6">
	<Breadcrumbs items={[{ label: 'Products' }]} />

	<div class="flex items-center justify-between gap-4">
		<div>
			<h1 class="text-2xl font-bold tracking-tight">Products</h1>
			<p class="text-muted-foreground mt-1">Manage your product catalog</p>
		</div>
		<div class="flex items-center gap-2">
			<Button variant="outline" onclick={() => loadProducts(searchQuery)}>
				<RefreshCw class="h-4 w-4" />
				Refresh
			</Button>
			<Button onclick={() => { resetForm(); showCreateModal = true; }}>
				<Plus class="h-4 w-4" />
				Add Product
			</Button>
		</div>
	</div>

	<Card>
		<DataTable
			data={productList.map((p) => ({
				...p,
				price: `$${(p.price || 0).toFixed(2)}`,
				is_active: p.is_active ? 'Active' : 'Draft',
				created_at: p.created_at ? new Date(p.created_at).toLocaleDateString() : '-'
			}))}
			{columns}
			searchable={true}
			selectable={false}
			pageSize={10}
			onRowClick={(row: any) => editProduct(productList.find(p => p.title === row.title))}
		/>
	</Card>

	<!-- Create/Edit Modal -->
	<Modal
		bind:open={showCreateModal || showEditModal}
		title={showEditModal ? 'Edit Product' : 'Create Product'}
		description={showEditModal ? 'Update product details' : 'Add a new product to your catalog'}
	>
		<div class="space-y-4">
			<div class="grid grid-cols-2 gap-4">
				<Input label="Product Title" bind:value={formTitle} placeholder="Wireless Headphones" />
				<Input label="SKU" bind:value={formSku} placeholder="WH-001" />
			</div>
			<div class="grid grid-cols-2 gap-4">
				<Input label="Price ($)" type="number" bind:value={formPrice} placeholder="29.99" />
				<Input label="Compare At Price ($)" type="number" bind:value={formComparePrice} placeholder="39.99" />
			</div>
			<div>
				<label class="text-sm font-medium">Description</label>
				<textarea
					bind:value={formDescription}
					placeholder="Product description..."
					class="mt-1.5 flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
				></textarea>
			</div>
			<div class="grid grid-cols-2 gap-4">
				<div>
					<label class="text-sm font-medium">Category</label>
					<select
						bind:value={formCategoryId}
						class="mt-1.5 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
					>
						<option value="">No category</option>
						{#each categoryList as cat}
							<option value={cat.id}>{cat.name}</option>
						{/each}
					</select>
				</div>
				<div class="flex items-end pb-2">
					<label class="flex items-center gap-2 cursor-pointer">
						<input type="checkbox" bind:checked={formIsActive} class="h-4 w-4 rounded border-gray-300" />
						<span class="text-sm font-medium">Active</span>
					</label>
				</div>
			</div>
		</div>

		<div slot="footer">
			<Button variant="outline" onclick={() => { showCreateModal = false; showEditModal = false; }} disabled={saving}>
				Cancel
			</Button>
			<Button onclick={saveProduct} disabled={saving || !formTitle}>
				{#if saving}
					<div class="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"></div>
				{/if}
				{showEditModal ? 'Update' : 'Create'} Product
			</Button>
		</div>
	</Modal>

	<!-- Delete Confirm -->
	<ConfirmDialog
		bind:open={showDeleteConfirm}
		title="Delete Product"
		description="Are you sure you want to delete this product? This action cannot be undone."
		confirmText="Delete"
		onConfirm={deleteProduct}
	/>
</div>