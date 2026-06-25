<script lang="ts">
	import Breadcrumbs from '$ui/Breadcrumbs.svelte';
	import Card from '$ui/Card.svelte';
	import Button from '$ui/Button.svelte';
	import DataTable from '$ui/DataTable.svelte';
	import Modal from '$ui/Modal.svelte';
	import Input from '$ui/Input.svelte';
	import Badge from '$ui/Badge.svelte';
	import { RefreshCw, Plus, Percent, DollarSign, Tag } from 'lucide-svelte';
	import { onMount } from 'svelte';
	import { coupons } from '$lib/utils/api';
	import { formatCurrency, formatDateTime } from '$lib/utils/format';

	let couponList = $state<any[]>([]);
	let loading = $state(true);
	let showCreate = $state(false);
	let saving = $state(false);
	let formCode = $state('');
	let formType = $state('percentage');
	let formValue = $state(0);
	let formMinAmount = $state(0);
	let formMaxUses = $state(0);
	let formExpires = $state('');

	const columns = [
		{ key: 'code', label: 'Code', sortable: true, searchable: true },
		{ key: 'discount_type', label: 'Type', sortable: true },
		{ key: 'discount_value', label: 'Value', sortable: true },
		{ key: 'used_count', label: 'Used', sortable: true },
		{ key: 'expires_at', label: 'Expires', sortable: true },
		{ key: 'is_active', label: 'Active', sortable: true },
	];

	async function loadCoupons() {
		loading = true;
		try {
			const res = await coupons.list({ limit: '50' });
			if (res.success && res.data) couponList = res.data.data;
		} catch (err) { console.error(err); }
		finally { loading = false; }
	}

	async function saveCoupon() {
		saving = true;
		try {
			await coupons.create({
				code: formCode.toUpperCase(),
				discount_type: formType,
				discount_value: formValue,
				min_order_amount: formMinAmount || undefined,
				max_uses: formMaxUses || undefined,
				expires_at: formExpires ? new Date(formExpires).toISOString() : undefined,
			});
			showCreate = false;
			resetForm();
			await loadCoupons();
		} catch (err) { console.error(err); }
		finally { saving = false; }
	}

	function resetForm() { formCode = ''; formType = 'percentage'; formValue = 0; formMinAmount = 0; formMaxUses = 0; formExpires = ''; }

	onMount(() => loadCoupons());
</script>

<div class="space-y-6">
	<Breadcrumbs items={[{ label: 'Marketing', href: '/admin/marketing' }, { label: 'Coupons' }]} />
	<div class="flex items-center justify-between">
		<div><h1 class="text-2xl font-bold tracking-tight">Coupons & Promotions</h1><p class="text-muted-foreground mt-1">Create and manage discount codes</p></div>
		<div class="flex gap-2">
			<Button variant="outline" onclick={loadCoupons}><RefreshCw class="h-4 w-4" /></Button>
			<Button onclick={() => { resetForm(); showCreate = true; }}><Plus class="h-4 w-4" /> Add Coupon</Button>
		</div>
	</div>

	<Card>
		<DataTable
			data={couponList.map((c) => ({
				...c,
				discount_type: c.discount_type === 'percentage' ? '% Off' : c.discount_type === 'fixed_amount' ? '$ Off' : 'Free Ship',
				discount_value: c.discount_type === 'percentage' ? `${c.discount_value}%` : formatCurrency(c.discount_value),
				expires_at: c.expires_at ? formatDateTime(c.expires_at) : 'Never',
				is_active: c.is_active ? 'Active' : 'Inactive',
			}))}
			{columns}
			searchable={true}
			pageSize={10}
		/>
	</Card>

	<Modal bind:open={showCreate} title="Create Coupon" description="Add a new discount code">
		<div class="space-y-4">
			<Input label="Coupon Code" bind:value={formCode} placeholder="SUMMER20" />
			<div class="grid grid-cols-2 gap-4">
				<div><label class="text-sm font-medium">Discount Type</label>
					<select bind:value={formType} class="mt-1.5 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
						<option value="percentage">Percentage</option><option value="fixed_amount">Fixed Amount</option><option value="free_shipping">Free Shipping</option>
					</select></div>
				<Input label="Value" type="number" bind:value={formValue} placeholder={formType === 'percentage' ? '20' : '10'} />
			</div>
			<div class="grid grid-cols-2 gap-4">
				<Input label="Min Order Amount ($)" type="number" bind:value={formMinAmount} placeholder="0" />
				<Input label="Max Uses" type="number" bind:value={formMaxUses} placeholder="Unlimited" />
			</div>
			<Input label="Expires At" type="date" bind:value={formExpires} />
		</div>
		<div slot="footer">
			<Button variant="outline" onclick={() => (showCreate = false)} disabled={saving}>Cancel</Button>
			<Button onclick={saveCoupon} disabled={saving || !formCode || !formValue}>
				{#if saving}<div class="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"></div>{/if}
				Create Coupon
			</Button>
		</div>
	</Modal>
</div>