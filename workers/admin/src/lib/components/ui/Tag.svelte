<script lang="ts">
	import { cn } from '$lib/utils/cn';

	let {
		class: className = '',
		children
	}: {
		class?: string;
		children?: import('svelte').Snippet;
	} = $props();
</script>

<span class={cn('inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium', className)}>
	{@render children?.()}
</span>
