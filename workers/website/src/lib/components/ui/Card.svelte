<script lang="ts">
	import { cn } from '@/utils';
	import { type HTMLAttributes } from 'svelte/elements';

	interface Props extends HTMLAttributes<HTMLDivElement> {
		children?: import('svelte').Snippet;
	}

	let { class: className, children, ...props }: Props = $props();
</script>

<div
	class={cn('rounded-lg border bg-card text-card-foreground shadow-sm', className)}
	{...props}
>
	{@render children?.()}
</div>
