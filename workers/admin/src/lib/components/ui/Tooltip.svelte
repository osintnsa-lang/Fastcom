<script lang="ts">
	import Tooltip from 'bits-ui';
	import { cn } from '$lib/utils/cn';
	import type { Snippet } from 'svelte';

	let {
		content,
		children,
		side = 'top',
		class: className = ''
	}: {
		content: string;
		children?: Snippet;
		side?: 'top' | 'bottom' | 'left' | 'right';
		class?: string;
	} = $props();
</script>

<Tooltip.Root>
	<Tooltip.Trigger class={cn('inline-flex', className)}>
		{@render children?.()}
	</Tooltip.Trigger>
	<Tooltip.Content {side} class="z-50 overflow-hidden rounded-md border bg-popover px-3 py-1.5 text-sm text-popover-foreground shadow-md animate-in fade-in-0 zoom-in-95">
		{content}
		<Tooltip.Arrow class="fill-popover" />
	</Tooltip.Content>
</Tooltip.Root>
