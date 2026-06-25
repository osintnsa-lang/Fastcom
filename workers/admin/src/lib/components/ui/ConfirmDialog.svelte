<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import { AlertTriangle, X } from 'lucide-svelte';
	import Button from './Button.svelte';

	let {
		open = $bindable(false),
		title = 'Are you sure?',
		description = 'This action cannot be undone.',
		confirmText = 'Confirm',
		cancelText = 'Cancel',
		variant = 'destructive' as 'destructive' | 'default' | 'warning',
		onConfirm,
		onCancel,
		class: className = '',
		loading = false
	}: {
		open?: boolean;
		title?: string;
		description?: string;
		confirmText?: string;
		cancelText?: string;
		variant?: 'destructive' | 'default' | 'warning';
		onConfirm?: () => void;
		onCancel?: () => void;
		class?: string;
		loading?: boolean;
	} = $props();

	const iconColors = {
		destructive: 'text-destructive bg-destructive/10',
		default: 'text-primary bg-primary/10',
		warning: 'text-yellow-600 bg-yellow-100 dark:text-yellow-400 dark:bg-yellow-900/20'
	};

	function close() {
		open = false;
		onCancel?.();
	}

	$effect(() => {
		if (open) document.body.style.overflow = 'hidden';
		else document.body.style.overflow = '';
		return () => { document.body.style.overflow = ''; };
	});
</script>

{#if open}
	<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
	<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in" onclick={(e) => e.target === e.currentTarget && close()}>
		<div class={cn('relative w-full max-w-md rounded-lg border bg-background p-6 shadow-lg', className)}>
			<button onclick={close} class="absolute right-4 top-4 rounded-sm p-1 hover:bg-accent">
				<X class="h-4 w-4" />
			</button>

			<div class="flex flex-col items-center text-center gap-4">
				<div class={cn('flex h-12 w-12 items-center justify-center rounded-full', iconColors[variant])}>
					<AlertTriangle class="h-6 w-6" />
				</div>
				<div>
					<h2 class="text-lg font-semibold">{title}</h2>
					<p class="text-sm text-muted-foreground mt-1">{description}</p>
				</div>
			</div>

			<div class="flex justify-center gap-3 mt-6">
				<Button variant="outline" onclick={close} disabled={loading}>{cancelText}</Button>
				<Button
					variant={variant === 'destructive' ? 'destructive' : 'default'}
					onclick={onConfirm}
					disabled={loading}
				>
					{#if loading}
						<div class="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"></div>
					{/if}
					{confirmText}
				</Button>
			</div>
		</div>
	</div>
{/if}
