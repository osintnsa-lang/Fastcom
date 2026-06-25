<script lang="ts">
	import { sidebarCollapsed } from '$lib/stores/app';
	import { cn } from '$lib/utils/cn';
	import Sidebar from './Sidebar.svelte';
	import TopBar from './TopBar.svelte';
	import type { Snippet } from 'svelte';

	let {
		children,
		class: className = ''
	}: {
		children?: Snippet;
		class?: string;
	} = $props();

	let collapsed = $state(false);
	sidebarCollapsed.subscribe(v => collapsed = v);
</script>

<div class="flex min-h-screen">
	<Sidebar />
	<div class={cn('flex flex-1 flex-col transition-all duration-300', collapsed ? 'ml-16' : 'ml-64')}>
		<TopBar />
		<main class={cn('flex-1 p-6', className)}>
			{@render children?.()}
		</main>
	</div>
</div>
