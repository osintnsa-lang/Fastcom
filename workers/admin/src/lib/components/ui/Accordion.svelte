<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import { tv } from 'tailwind-variants';
	import { ChevronRight } from 'lucide-svelte';
	import type { Snippet } from 'svelte';

	const accordion = tv({
		slots: {
			item: 'border-b',
			trigger: 'flex w-full items-center justify-between py-4 text-sm font-medium transition-all hover:underline [&[data-state=open]>svg]:rotate-90',
			content: 'overflow-hidden text-sm text-muted-foreground transition-all data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down'
		}
	});

	let {
		items = [],
		class: className = ''
	}: {
		items: { id: string; title: string; children: Snippet }[];
		class?: string;
	} = $props();

	let openItem = $state<string | null>(null);

	const { item, trigger, content } = accordion();
</script>

<div class={cn('w-full', className)}>
	{#each items as it}
		<div class={item()}>
			<button
				class={trigger()}
				onclick={() => (openItem = openItem === it.id ? null : it.id)}
				data-state={openItem === it.id ? 'open' : 'closed'}
			>
				{it.title}
				<ChevronRight class="h-4 w-4 shrink-0 transition-transform duration-200" />
			</button>
			{#if openItem === it.id}
				<div class={content()} data-state="open">
					<div class="pb-4 pt-0">
						{@render it.children()}
					</div>
				</div>
			{/if}
		</div>
	{/each}
</div>
