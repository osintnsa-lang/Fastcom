<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import { Check, ChevronsUpDown } from 'lucide-svelte';
	import { tv } from 'tailwind-variants';
	import { flip } from 'svelte/animate';

	const sel = tv({
		slots: {
			trigger: 'flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 [&>span]:line-clamp-1',
			content: 'z-50 min-w-[8rem] overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md animate-in fade-in-80 zoom-in-95',
			item: 'relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-hidden focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50'
		}
	});

	let {
		options = [],
		value = $bindable(''),
		placeholder = 'Select...',
		class: className = '',
		label,
		error,
		searchable = false
	}: {
		options: { value: string; label: string }[];
		value?: string;
		placeholder?: string;
		class?: string;
		label?: string;
		error?: string;
		searchable?: boolean;
	} = $props();

	let open = $state(false);
	let search = $state('');
	const { trigger, content, item } = sel();

	const filteredOptions = $derived(
		searchable && search ? options.filter((o) => o.label.toLowerCase().includes(search.toLowerCase())) : options
	);

	const selectedLabel = $derived(options.find((o) => o.value === value)?.label ?? '');
</script>

<div class={cn('relative', className)}>
	{#if label}
		<label class="text-sm font-medium leading-none mb-1.5 block">{label}</label>
	{/if}
	<button class={trigger()} onclick={() => (open = !open)} type="button" aria-expanded={open}>
		<span>{selectedLabel || placeholder}</span>
		<ChevronsUpDown class="h-4 w-4 shrink-0 opacity-50" />
	</button>

	{#if open}
		<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
		<div
			class={content()}
			style="position: absolute; top: 100%; left: 0; right: 0; margin-top: 4px;"
			onclick={(e) => e.stopPropagation()}
			role="listbox"
		>
			{#if searchable}
				<input
					type="text"
					bind:value={search}
					placeholder="Search..."
					class="flex h-9 w-full rounded-md border-0 bg-transparent px-3 py-1 text-sm outline-hidden placeholder:text-muted-foreground focus:outline-hidden mb-1"
					onclick={(e) => e.stopPropagation()}
				/>
			{/if}
			<div class="max-h-60 overflow-auto" role="listbox">
				{#each filteredOptions as opt (opt.value)}
					<button
						class={item()}
						onclick={() => {
							value = opt.value;
							open = false;
							search = '';
						}}
						role="option"
						aria-selected={value === opt.value}
						type="button"
					>
						<span class="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
							{#if value === opt.value}
								<Check class="h-4 w-4" />
							{/if}
						</span>
						{opt.label}
					</button>
				{/each}
				{#if filteredOptions.length === 0}
					<div class="py-6 text-center text-sm text-muted-foreground">No results found.</div>
				{/if}
			</div>
		</div>
	{/if}

	{#if error}
		<p class="text-sm text-destructive mt-1">{error}</p>
	{/if}
</div>

{#if open}
	<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
	<div class="fixed inset-0 z-40" onclick={() => (open = false)}></div>
{/if}
