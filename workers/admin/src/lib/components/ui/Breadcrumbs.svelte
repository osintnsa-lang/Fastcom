<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import { ChevronRight } from 'lucide-svelte';

	let {
		items = [],
		class: className = '',
		homeHref = '/admin'
	}: {
		items: { label: string; href?: string }[];
		class?: string;
		homeHref?: string;
	} = $props();
</script>

<nav aria-label="Breadcrumb" class={cn('mb-4', className)}>
	<ol class="flex items-center gap-1.5 text-sm text-muted-foreground">
		<li>
			<a href={homeHref} class="hover:text-foreground transition-colors">Dashboard</a>
		</li>
		{#each items as item}
			<li class="flex items-center gap-1.5">
				<ChevronRight class="h-3.5 w-3.5" />
				{#if item.href}
					<a href={item.href} class="hover:text-foreground transition-colors">{item.label}</a>
				{:else}
					<span class="text-foreground font-medium">{item.label}</span>
				{/if}
			</li>
		{/each}
	</ol>
</nav>
