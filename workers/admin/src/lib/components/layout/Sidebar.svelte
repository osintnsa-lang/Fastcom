<script lang="ts">
    import { cn } from '$lib/utils/cn';
    import { sidebarCollapsed } from '$lib/stores/app';
    import {
        LayoutDashboard,
        ShoppingBag,
        Truck,
        Users,
        BarChart3,
        Megaphone,
        FileText,
        CreditCard,
        Wallet,
        Calendar,
        Wrench,
        ShoppingCart,
        Search,
        Settings,
        Bell,
        Globe,
        Puzzle,
        ChevronLeft,
        Store,
        ChevronDown,
        Heart,
        type LucideIcon
    } from 'lucide-svelte';
    import type { NavigationSection } from '$lib/types';

    interface NavItem {
        label: string;
        href: string;
        icon: LucideIcon;
        badge?: number;
    }

    interface NavGroup {
        label: string;
        icon: LucideIcon;
        items: NavItem[];
    }

    const navGroups: NavGroup[] = [
        {
            label: 'Overview',
            icon: LayoutDashboard,
            items: [
                { label: 'Dashboard', href: '/admin', icon: LayoutDashboard }
            ]
        },
        {
            label: 'Commerce',
            icon: ShoppingBag,
            items: [
                { label: 'Products', href: '/admin/products', icon: Store },
                { label: 'Services', href: '/admin/services', icon: Wrench },
                { label: 'Orders', href: '/admin/orders', icon: Truck },
                { label: 'Customers', href: '/admin/customers', icon: Users },
                { label: 'Wishlists', href: '/admin/customers/wishlists', icon: Heart },
                { label: 'Bookings', href: '/admin/bookings', icon: Calendar }
            ]
        },
        {
            label: 'Finance',
            icon: CreditCard,
            items: [
                { label: 'Payments', href: '/admin/payments', icon: CreditCard },
                { label: 'Wallet', href: '/admin/wallet', icon: Wallet }
            ]
        },
        {
            label: 'Marketing',
            icon: Megaphone,
            items: [
                { label: 'Promotions', href: '/admin/marketing', icon: Megaphone },
                { label: 'Cart Recovery', href: '/admin/cart-recovery', icon: ShoppingCart }
            ]
        },
        {
            label: 'Content',
            icon: FileText,
            items: [
                { label: 'Content', href: '/admin/content', icon: FileText },
                { label: 'Search', href: '/admin/search', icon: Search }
            ]
        },
        {
            label: 'Insights',
            icon: BarChart3,
            items: [
                { label: 'Analytics', href: '/admin/analytics', icon: BarChart3 }
            ]
        },
        {
            label: 'System',
            icon: Settings,
            items: [
                { label: 'Settings', href: '/admin/settings', icon: Settings },
                { label: 'Notifications', href: '/admin/notifications', icon: Bell },
                { label: 'Localization', href: '/admin/localization', icon: Globe },
                { label: 'Connectors', href: '/admin/connectors', icon: Puzzle }
            ]
        }
    ];

    let collapsed = $state(false);
    let expandedGroups = $state<Set<string>>(new Set(navGroups.map(g => g.label)));

    sidebarCollapsed.subscribe(v => collapsed = v);

    function toggleGroup(label: string) {
        const next = new Set(expandedGroups);
        if (next.has(label)) next.delete(label);
        else next.add(label);
        expandedGroups = next;
    }
</script>

<aside
    class={cn(
        'fixed left-0 top-0 z-30 flex h-screen flex-col border-r bg-sidebar transition-all duration-300',
        collapsed ? 'w-16' : 'w-64'
    )}
>
    <!-- Logo -->
    <div class="flex h-14 items-center border-b px-4">
        <a href="/admin" class="flex items-center gap-2 font-semibold text-sidebar-foreground">
            <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground text-sm font-bold">
                SA
            </div>
            <span class={cn('text-sm font-semibold transition-opacity', collapsed && 'hidden')}>
                SvelteShop
            </span>
        </a>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 overflow-y-auto p-2 space-y-1">
        {#each navGroups as group}
            <div>
                <button
                    onclick={() => toggleGroup(group.label)}
                    class="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors"
                >
                    <svelte:component this={group.icon} class="h-4 w-4 shrink-0" />
                    <span class={cn('flex-1 text-left', collapsed && 'hidden')}>{group.label}</span>
                    <ChevronDown
                        class={cn(
                            'h-3.5 w-3.5 transition-transform shrink-0',
                            expandedGroups.has(group.label) ? 'rotate-0' : '-rotate-90',
                            collapsed && 'hidden'
                        )}
                    />
                </button>

                {#if expandedGroups.has(group.label)}
                    <div class={cn('mt-0.5 space-y-0.5', collapsed ? 'hidden' : 'pl-2')}>
                        {#each group.items as item}
                            <a
                                href={item.href}
                                class="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors"
                            >
                                <svelte:component this={item.icon} class="h-4 w-4 shrink-0" />
                                <span class="flex-1">{item.label}</span>
                                {#if item.badge}
                                    <span class="flex h-5 min-w-5 items-center justify-center rounded-full bg-sidebar-primary text-sidebar-primary-foreground text-xs font-medium px-1">
                                        {item.badge}
                                    </span>
                                {/if}
                            </a>
                        {/each}
                    </div>
                {/if}
            </div>
        {/each}
    </nav>

    <!-- Collapse button -->
    <div class="border-t p-2">
        <button
            onclick={() => sidebarCollapsed.set(!collapsed)}
            class="flex w-full items-center justify-center gap-2 rounded-md px-2 py-2 text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors"
        >
            <ChevronLeft class={cn('h-4 w-4 transition-transform', collapsed && 'rotate-180')} />
        </button>
    </div>
</aside>
