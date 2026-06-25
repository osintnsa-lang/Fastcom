<script lang="ts">
	import Breadcrumbs from '$ui/Breadcrumbs.svelte';
	import Card from '$ui/Card.svelte';
	import Button from '$ui/Button.svelte';
	import DataTable from '$ui/DataTable.svelte';
	import Modal from '$ui/Modal.svelte';
	import Input from '$ui/Input.svelte';
	import { onMount } from 'svelte';
	import { pages, blogPosts, media } from '$lib/utils/api';
	import { RefreshCw, Plus, FileText, Image } from 'lucide-svelte';
	import { formatDateTime } from '$lib/utils/format';

	let pagesList = $state<any[]>([]);
	let postsList = $state<any[]>([]);
	let mediaList = $state<any[]>([]);
	let loading = $state(true);
	let activeTab = $state<'pages' | 'blog' | 'media'>('pages');
	let showCreatePage = $state(false);
	let saving = $state(false);
	let formTitle = $state(''); let formSlug = $state(''); let formContent = $state('');

	async function loadAll() {
		loading = true;
		try {
			const [pRes, bRes, mRes] = await Promise.all([
				pages.list({ limit: '50' }), blogPosts.list({ limit: '50' }), media.list({ limit: '50' }),
			]);
			if (pRes.success && pRes.data) pagesList = pRes.data.data;
			if (bRes.success && bRes.data) postsList = bRes.data.data;
			if (mRes.success && mRes.data) mediaList = mRes.data.data;
		} catch (err) { console.error(err); }
		finally { loading = false; }
	}

	async function savePage() {
		saving = true;
		try {
			await pages.create({ title: formTitle, slug: formSlug || formTitle.toLowerCase().replace(/\s+/g, '-'), content: formContent });
			showCreatePage = false; formTitle = ''; formContent = ''; formSlug = '';
			await loadAll();
		} catch (err) { console.error(err); } finally { saving = false; }
	}

	onMount(() => loadAll());
</script>

<div class="space-y-6">
	<Breadcrumbs items={[{ label: 'Content' }]} />
	<div class="flex items-center justify-between">
		<div><h1 class="text-2xl font-bold tracking-tight">Content Management</h1><p class="text-muted-foreground mt-1">Pages, blog posts, and media library</p></div>
		<Button variant="outline" onclick={loadAll}><RefreshCw class="h-4 w-4" /></Button>
	</div>

	<div class="flex gap-1 rounded-lg bg-muted p-1 w-fit mb-4">
		<button onclick={() => (activeTab = 'pages')} class="px-3 py-1.5 text-sm font-medium rounded-md transition-colors {activeTab === 'pages' ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground'}">Pages</button>
		<button onclick={() => (activeTab = 'blog')} class="px-3 py-1.5 text-sm font-medium rounded-md transition-colors {activeTab === 'blog' ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground'}">Blog Posts</button>
		<button onclick={() => (activeTab = 'media')} class="px-3 py-1.5 text-sm font-medium rounded-md transition-colors {activeTab === 'media' ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground'}">Media Library</button>
	</div>

	{#if activeTab === 'pages'}
		<div class="flex justify-end mb-4"><Button onclick={() => { formSlug = ''; formTitle = ''; formContent = ''; showCreatePage = true; }}><Plus class="h-4 w-4" /> New Page</Button></div>
		<Card>
			<DataTable data={pagesList.map(p => ({ ...p, created_at: p.created_at ? formatDateTime(p.created_at) : '-', status: p.is_published ? 'Published' : 'Draft' }))}
				columns={[{ key: 'title', label: 'Title', sortable: true, searchable: true }, { key: 'slug', label: 'Slug' }, { key: 'status', label: 'Status' }, { key: 'created_at', label: 'Created' }]}
				pageSize={10} />
		</Card>

	{:else if activeTab === 'blog'}
		<Card>
			<DataTable data={postsList.map(b => ({ ...b, created_at: b.created_at ? formatDateTime(b.created_at) : '-', status: b.is_published ? 'Published' : 'Draft' }))}
				columns={[{ key: 'title', label: 'Title', sortable: true, searchable: true }, { key: 'author_name', label: 'Author' }, { key: 'status', label: 'Status' }, { key: 'created_at', label: 'Created' }]}
				pageSize={10} />
		</Card>

	{:else}
		<Card>
			<DataTable data={mediaList.map(m => ({ ...m, size: m.size ? `${(m.size / 1024).toFixed(0)} KB` : '-' }))}
				columns={[{ key: 'original_name', label: 'Name', searchable: true }, { key: 'mime_type', label: 'Type' }, { key: 'size', label: 'Size' }]}
				pageSize={10} />
		</Card>
	{/if}

	<Modal bind:open={showCreatePage} title="Create Page">
		<div class="space-y-4">
			<Input label="Page Title" bind:value={formTitle} />
			<Input label="Slug" bind:value={formSlug} placeholder="Auto-generated from title" />
			<div><label class="text-sm font-medium">Content</label>
				<textarea bind:value={formContent} rows={8} class="mt-1.5 flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm" placeholder="Page content (HTML supported)"></textarea>
			</div>
		</div>
		<div slot="footer">
			<Button variant="outline" onclick={() => (showCreatePage = false)}>Cancel</Button>
			<Button onclick={savePage} disabled={saving || !formTitle}>Create Page</Button>
		</div>
	</Modal>
</div>