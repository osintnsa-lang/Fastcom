<script lang="ts">
	import { cn } from '@/utils';
	import type { HTMLAttributes } from 'svelte/elements';

	interface Props extends HTMLAttributes<HTMLDivElement> {}

	let { class: className, ...props }: Props = $props();
</script>

<div class={cn('animate-pulse rounded-md bg-muted', className)} {...props}></div>
