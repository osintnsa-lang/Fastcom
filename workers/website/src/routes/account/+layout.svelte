<script lang="ts">
    import { page } from '$app/state';
    import { User, Package, Calendar, Wallet, Settings, LogOut, Heart } from 'lucide-svelte';
    import { cn } from '@/utils';

    let { children } = $props();

    const navItems = [
        { name: 'Profile', href: '/account/profile', icon: User },
        { name: 'Orders', href: '/account/orders', icon: Package },
        { name: 'Wishlist', href: '/account/wishlist', icon: Heart },
        { name: 'Booked Services', href: '/account/services', icon: Calendar },
        { name: 'Wallet', href: '/account/wallet', icon: Wallet },
        { name: 'Settings', href: '/account/settings', icon: Settings }
    ];

    let currentPath = $derived(page.url.pathname);
</script>

<div class="flex flex-col gap-8 md:flex-row">
    <aside class="w-full md:w-64 shrink-0">
        <nav class="flex flex-row gap-2 overflow-x-auto pb-4 md:flex-col md:pb-0">
            {#each navItems as item}
                <a
                    href={item.href}
                    class={cn(
                        'flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors hover:bg-muted',
                        currentPath === item.href ? 'bg-muted text-primary' : 'text-muted-foreground'
                    )}
                >
                    <item.icon class="h-5 w-5" />
                    <span class="whitespace-nowrap">{item.name}</span>
                </a>
            {/each}
            <button
                class="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 md:mt-4"
            >
                <LogOut class="h-5 w-5" />
                <span>Logout</span>
            </button>
        </nav>
    </aside>

    <main class="flex-1">
        {@render children()}
    </main>
</div>
