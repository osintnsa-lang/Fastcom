<script lang="ts" module>
	import { Select as SelectPrimitive } from 'bits-ui';

	export const Root = SelectPrimitive.Root;
	export const Group = SelectPrimitive.Group;
	export const Value = SelectPrimitive.Value;
</script>

<script lang="ts">
	import { Check, ChevronDown } from 'lucide-svelte';
	import { cn } from '@/utils';

	let {
		class: className,
		portalProps,
		children,
		...props
	}: SelectPrimitive.ContentProps & { portalProps?: SelectPrimitive.PortalProps } = $props();
</script>

<SelectPrimitive.Trigger
	class={cn(
		'flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 [&>span]:line-clamp-1',
		className
	)}
>
	{@render children?.()}
	<SelectPrimitive.Icon>
		<ChevronDown class="h-4 w-4 opacity-50" />
	</SelectPrimitive.Icon>
</SelectPrimitive.Trigger>

<SelectPrimitive.Portal {...portalProps}>
	<SelectPrimitive.Content
		class={cn(
			'relative z-50 max-h-96 min-w-[8rem] overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2',
			className
		)}
		position="popper"
		sideOffset={4}
		{...props}
	>
		<SelectPrimitive.Viewport
			class={cn(
				'p-1',
				props.position === 'popper' &&
					'h-[var(--bits-select-content-available-height)] w-full min-w-[var(--bits-select-trigger-width)]'
			)}
		>
			{@render children?.()}
		</SelectPrimitive.Viewport>
	</SelectPrimitive.Content>
</SelectPrimitive.Portal>

<!-- Item component helper -->
<style>
	:global([data-bits-select-item]) {
		@apply relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50;
	}
</style>
