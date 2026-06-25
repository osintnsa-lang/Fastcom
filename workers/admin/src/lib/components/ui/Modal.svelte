<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import { X } from 'lucide-svelte';
	import type { Snippet } from 'svelte';

	let {
		open = $bindable(false),
		title = '',
		description = '',
		size = 'md' as 'sm' | 'md' | 'lg' | 'xl' | 'full',
		class: className = '',
		children,
		footer
	}: {
		open?: boolean;
		title?: string;
		description?: string;
		size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
		class?: string;
		children?: Snippet;
		footer?: Snippet;
	} = $props();

	const sizeClasses = {
		sm: 'max-w-sm',
		md: 'max-w-md',
		lg: 'max-w-lg',
		xl: 'max-w-xl',
		full: 'max-w-[90vw]'
	};

	function close() {
		open = false;
	}

	function handleBackdrop(e: MouseEvent) {
		if (e.target === e.currentTarget) close();
	}

	$effect(() => {
		if (open) {
			document.body.style.overflow = 'hidden';
		} else {
			document.body.style.overflow = '';
		}
		return () => {
			document.body.style.overflow = '';
		};
	});
</script>

{#if open}
	<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in"
		onclick={handleBackdrop}
		role="dialog"
		aria-modal="true"
		aria-label={title || 'Dialog'}
	>
		<div class={cn('relative w-full rounded-lg border bg-background p-6 shadow-lg animate-in', sizeClasses[size], className)}>
			{#if title || description}
				<div class="flex items-start justify-between mb-4">
					<div>
						{#if title}
							<h2 class="text-lg font-semibold leading-none tracking-tight">{title}</h2>
						{/if}
						{#if description}
							<p class="text-sm text-muted-foreground mt-1">{description}</p>
						{/if}
					</div>
					<button onclick={close} class="rounded-md p-1 hover:bg-accent transition-colors" aria-label="Close">
						<X class="h-4 w-4" />
					</button>
				</div>
			{/if}

			<div class="space-y-4">
				{@render children?.()}
			</div>

			{#if footer}
				<div class="flex items-center justify-end gap-3 mt-6 pt-4 border-t">
					{@render footer?.()}
				</div>
			{/if}
		</div>
	</div>
{/if}
