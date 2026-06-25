<script lang="ts">
    import { User, Search, Menu } from 'lucide-svelte';
    import Button from './ui/Button.svelte';
    import CartDrawer from './CartDrawer.svelte';
    import SearchBar from './SearchBar.svelte';
</script>

<header class="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
    <div class="container flex h-16 items-center justify-between">
        <div class="flex items-center gap-6 md:gap-10">
            <a href="/" class="flex items-center space-x-2">
                <span class="inline-block font-bold sm:inline-block">SvelteShop</span>
            </a>
            <nav class="hidden gap-6 md:flex">
                <a href="/products" class="text-sm font-medium transition-colors hover:text-primary">Products</a>
                <a href="/services" class="text-sm font-medium transition-colors hover:text-primary">Services</a>
                <a href="/about" class="text-sm font-medium transition-colors hover:text-primary">About</a>
            </nav>
        </div>

        <div class="flex flex-1 items-center justify-end space-x-4">
            <div class="hidden w-full max-w-sm items-center lg:flex">
                <SearchBar />
            </div>
            <nav class="flex items-center space-x-2">
                <CartDrawer />
                <Button variant="ghost" size="icon">
                    <User class="h-5 w-5" />
                    <span class="sr-only">Account</span>
                </Button>
                <Button variant="ghost" size="icon" class="md:hidden">
                    <Menu class="h-5 w-5" />
                    <span class="sr-only">Menu</span>
                </Button>
            </nav>
        </div>
    </div>
</header>
