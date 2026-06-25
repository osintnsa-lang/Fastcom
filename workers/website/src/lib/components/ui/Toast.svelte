<script lang="ts" module>
	import { writable } from 'svelte/store';

	export interface Toast {
		id: string;
		title: string;
		description?: string;
		type?: 'default' | 'success' | 'error';
	}

	export const toasts = writable<Toast[]>([]);

	export function addToast(toast: Omit<Toast, 'id'>) {
		const id = Math.random().toString(36).substring(2, 9);
		toasts.update((t) => [...t, { ...toast, id }]);
		setTimeout(() => {
			removeToast(id);
		}, 5000);
	}

	export function removeToast(id: string) {
		toasts.update((t) => t.filter((toast) => toast.id !== id));
	}
</script>

<script lang="ts">
	import { X, CheckCircle2, AlertCircle, Info } from 'lucide-svelte';
	import { cn } from '@/utils';
	import { flip } from 'svelte/animate';
	import { fly } from 'svelte/transition';

	const icons = {
		default: Info,
		success: CheckCircle2,
		error: AlertCircle
	};
</script>

<div class="fixed bottom-0 right-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px]">
	{#each $toasts as toast (toast.id)}
		<div
			animate:flip={{ duration: 300 }}
			transition:fly={{ x: 100, duration: 300 }}
			class={cn(
				'group pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-md border p-6 pr-8 shadow-lg transition-all bg-background text-foreground',
				toast.type === 'success' && 'border-green-500 bg-green-50 dark:bg-green-950',
				toast.type === 'error' && 'border-red-500 bg-red-50 dark:bg-red-950'
			)}
		>
			<div class="flex gap-3">
				{#if toast.type}
					{@const Icon = icons[toast.type]}
					<Icon class={cn('h-5 w-5', toast.type === 'success' ? 'text-green-500' : 'text-red-500')} />
				{/if}
				<div class="grid gap-1">
					<p class="text-sm font-semibold">{toast.title}</p>
					{#if toast.description}
						<p class="text-sm opacity-90">{toast.description}</p>
					{/if}
				</div>
			</div>
			<button
				class="absolute right-2 top-2 rounded-md p-1 text-foreground/50 opacity-0 transition-opacity hover:text-foreground focus:opacity-100 focus:outline-none focus:ring-2 group-hover:opacity-100"
				onclick={() => removeToast(toast.id)}
			>
				<X class="h-4 w-4" />
			</button>
		</div>
	{/each}
</div>
