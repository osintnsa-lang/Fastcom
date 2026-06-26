<script lang="ts">
    import { ShoppingCart, Heart, Repeat } from 'lucide-svelte';
    import Button from './ui/Button.svelte';
    import Card from './ui/Card.svelte';
    import WishlistButton from './wishlist/WishlistButton.svelte';
    import { cn } from '@/utils';

    interface Props {
        product: {
            id: string;
            name: string;
            price: number;
            image: string;
            category?: string;
        };
        class?: string;
    }

    let { product, class: className }: Props = $props();
</script>

<Card class={cn('group overflow-hidden', className)}>
    <div class="relative aspect-square overflow-hidden bg-muted">
        <img
            src={product.image}
            alt={product.name}
            class="h-full w-full object-cover transition-transform group-hover:scale-105"
        />
        <div class="absolute right-2 top-2 flex flex-col gap-2 opacity-0 transition-opacity group-hover:opacity-100">
            <WishlistButton productId={product.id} class="h-8 w-8 shadow-md" />
            <Button variant="secondary" size="icon" class="h-8 w-8 rounded-full shadow-md">
                <Repeat class="h-4 w-4" />
            </Button>
        </div>
    </div>
    <div class="p-4">
        <div class="flex flex-col gap-1">
            {#if product.category}
                <span class="text-xs text-muted-foreground">{product.category}</span>
            {/if}
            <h3 class="font-semibold">{product.name}</h3>
            <p class="text-lg font-bold">${product.price.toFixed(2)}</p>
        </div>
        <div class="mt-4">
            <Button class="w-full gap-2">
                <ShoppingCart class="h-4 w-4" />
                Add to Cart
            </Button>
        </div>
    </div>
</Card>
