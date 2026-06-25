<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import { tv } from 'tailwind-variants';

	const toggle = tv({
		base: 'inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors hover:bg-muted hover:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=on]:bg-accent data-[state=on]:text-accent-foreground',
		variants: {
			size: {
				default: 'h-10 px-3',
				sm: 'h-9 px-2.5',
				lg: 'h-11 px-5'
			}
		},
		defaultVariants: {
			size: 'default'
		}
	});

	let {
		pressed = $bindable(false),
		size = 'default' as 'default' | 'sm' | 'lg',
		class: className = '',
		children
	}: {
		pressed?: boolean;
		size?: 'default' | 'sm' | 'lg';
		class?: string;
		children?: import('svelte').Snippet;
	} = $props();
</script>

<button
	type="button"
	role="button"
	aria-pressed={pressed}
	data-state={pressed ? 'on' : 'off'}
	class={cn(toggle({ size }), className)}
	onclick={() => (pressed = !pressed)}
>
	{@render children?.()}
</button>
