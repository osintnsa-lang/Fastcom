<script lang="ts">
    import { Search, Loader2 } from 'lucide-svelte';
    import Input from './ui/Input.svelte';
    import { cn } from '@/utils';
    import { products } from '$lib/mock';

    let query = $state('');
    let results = $state<any[]>([]);
    let isLoading = $state(false);
    let isFocused = $state(false);

    // Mock search function
    async function handleSearch(q: string) {
        if (q.length < 2) {
            results = [];
            return;
        }
        isLoading = true;
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 300));
        results = products.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()));
        isLoading = false;
    }

    $effect(() => {
        handleSearch(query);
    });
</script>

<div class="relative w-full">
    <div class="relative">
        <Search class="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
            type="search"
            placeholder="Search products..."
            class="w-full bg-background pl-8"
            bind:value={query}
            onfocus={() => (isFocused = true)}
            onblur={() => setTimeout(() => (isFocused = false), 200)}
        />
        {#if isLoading}
            <Loader2 class="absolute right-2.5 top-2.5 h-4 w-4 animate-spin text-muted-foreground" />
        {/if}
    </div>

    {#if isFocused && (results.length > 0 || query.length >= 2)}
        <div class="absolute top-full z-50 mt-1 w-full rounded-md border bg-popover text-popover-foreground shadow-md outline-none animate-in fade-in-0 zoom-in-95">
            <div class="p-1">
                {#if results.length > 0}
                    {#each results as result (result.id)}
                        <a
                            href="/product/{result.id}"
                            class="flex items-center gap-4 rounded-sm px-2 py-1.5 text-sm transition-colors hover:bg-accent hover:text-accent-foreground"
                        >
                            <div class="h-10 w-10 shrink-0 overflow-hidden rounded-md border bg-muted">
                                <img src="https://placehold.co/40x40" alt={result.name} class="h-full w-full object-cover" />
                            </div>
                            <div class="flex flex-1 flex-col overflow-hidden">
                                <span class="truncate font-medium">{result.name}</span>
                                <span class="truncate text-xs text-muted-foreground">{result.category}</span>
                            </div>
                            <span class="text-xs font-semibold">${result.price}</span>
                        </a>
                    {/each}
                {:else if !isLoading}
                    <div class="px-2 py-4 text-center text-sm text-muted-foreground">
                        No products found for "{query}"
                    </div>
                {/if}
            </div>
        </div>
    {/if}
</div>
