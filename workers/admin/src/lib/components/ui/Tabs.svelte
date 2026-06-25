<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import { tv } from 'tailwind-variants';
	import type { Snippet } from 'svelte';

	const tabs = tv({
		slots: {
			list: 'inline-flex h-10 items-center justify-center rounded-md bg-muted p-1 text-muted-foreground',
			trigger: 'inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
			triggerActive: 'bg-background text-foreground shadow-xs',
			content: 'mt-2 ring-offset-background focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'
		}
	});

	let {
		tabs: tabDefs = [],
		activeTab = $bindable(''),
		class: className = '',
		children
	}: {
		tabs: { id: string; label: string; disabled?: boolean }[];
		activeTab?: string;
		class?: string;
		children?: Snippet;
	} = $props();

	const { list, trigger, triggerActive, content } = tabs();
</script>

<div class={cn('w-full', className)}>
	<div role="tablist" class={list()}>
		{#each tabDefs as tab}
			<button
				role="tab"
				aria-selected={activeTab === tab.id}
				disabled={tab.disabled}
				class={trigger({ class: activeTab === tab.id ? triggerActive() : '' })}
				onclick={() => (activeTab = tab.id)}
			>
				{tab.label}
			</button>
		{/each}
	</div>
	{@render children?.()}
</div>
