<script lang="ts" module>
	import { Tabs as TabsPrimitive } from 'bits-ui';

	export const Root = TabsPrimitive.Root;
</script>

<script lang="ts">
	import { cn } from '@/utils';

	let {
		class: className,
		children,
		...props
	}: TabsPrimitive.ListProps = $props();
</script>

<TabsPrimitive.List
	class={cn(
		'inline-flex h-10 items-center justify-center rounded-md bg-muted p-1 text-muted-foreground',
		className
	)}
	{...props}
>
	{@render children?.()}
</TabsPrimitive.List>

<style>
	:global([data-bits-tabs-trigger]) {
		@apply inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm;
	}
	:global([data-bits-tabs-content]) {
		@apply mt-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2;
	}
</style>
