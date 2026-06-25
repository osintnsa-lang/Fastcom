<script lang="ts">
    import { page } from '$app/state';
    import { products } from '$lib/mock';
    import Button from '$lib/components/ui/Button.svelte';
    import Badge from '$lib/components/ui/Badge.svelte';
    import StarRating from '$lib/components/StarRating.svelte';
    import ReviewCard from '$lib/components/ReviewCard.svelte';
    import ReviewForm from '$lib/components/ReviewForm.svelte';
    import ProductCarousel from '$lib/components/ProductCarousel.svelte';
    import Dialog, { Root as DialogRoot, Trigger as DialogTrigger } from '$lib/components/ui/Dialog.svelte';
    import { ShoppingCart, Heart, Share2, ShieldCheck, Truck, RefreshCw } from 'lucide-svelte';

    let productId = $derived(page.params.id);
    let product = $derived(products.find((p) => p.id === productId) || products[0]);

    let selectedSize = $state('M');
    let quantity = $state(1);

    // Mock reviews
    const reviews = [
        {
            id: '1',
            author: 'Jane Doe',
            rating: 5,
            date: '2026-05-15',
            content: 'Absolutely love this! The quality is top-notch and it arrived faster than expected.'
        },
        {
            id: '2',
            author: 'John Smith',
            rating: 4,
            date: '2026-06-02',
            content: 'Great product, works as advertised. Only wish there were more color options.'
        }
    ];
</script>

<div class="space-y-12">
    <div class="grid grid-cols-1 gap-12 lg:grid-cols-2">
        <!-- Image Gallery -->
        <div class="space-y-4">
            <div class="aspect-square overflow-hidden rounded-xl bg-muted">
                <img
                    src={product.image}
                    alt={product.name}
                    class="h-full w-full object-cover"
                />
            </div>
            <div class="grid grid-cols-4 gap-4">
                {#each Array(4) as _}
                    <div class="aspect-square overflow-hidden rounded-lg bg-muted border hover:border-primary cursor-pointer">
                        <img src={product.image} alt="" class="h-full w-full object-cover opacity-50 hover:opacity-100" />
                    </div>
                {/each}
            </div>
        </div>

        <!-- Product Info -->
        <div class="flex flex-col gap-6">
            <div class="space-y-2">
                <Badge variant="secondary">{product.category}</Badge>
                <h1 class="text-4xl font-bold tracking-tight">{product.name}</h1>
                <div class="flex items-center gap-4">
                    <StarRating rating={4.5} />
                    <span class="text-sm text-muted-foreground">128 Reviews</span>
                </div>
            </div>

            <div class="text-3xl font-bold">${product.price.toFixed(2)}</div>

            <p class="text-muted-foreground leading-relaxed">
                {product.description} This high-quality {product.name} is designed to meet all your needs. 
                Built with precision and care, it offers unparalleled performance and reliability.
            </p>

            <div class="space-y-4">
                <div class="space-y-2">
                    <span class="text-sm font-semibold text-muted-foreground">Select Size</span>
                    <div class="flex gap-2">
                        {#each ['S', 'M', 'L', 'XL'] as size}
                            <Button
                                variant={selectedSize === size ? 'default' : 'outline'}
                                class="w-12 h-12"
                                onclick={() => (selectedSize = size)}
                            >
                                {size}
                            </Button>
                        {/each}
                    </div>
                </div>

                <div class="flex items-center gap-4 pt-4">
                    <div class="flex items-center rounded-lg border h-12 px-2">
                        <button class="p-2 hover:text-primary" onclick={() => (quantity = Math.max(1, quantity - 1))}>-</button>
                        <span class="w-10 text-center font-semibold">{quantity}</span>
                        <button class="p-2 hover:text-primary" onclick={() => (quantity += 1)}>+</button>
                    </div>
                    <Button class="flex-1 h-12 gap-2 text-lg">
                        <ShoppingCart class="h-5 w-5" />
                        Add to Cart
                    </Button>
                    <Button variant="outline" size="icon" class="h-12 w-12 rounded-lg">
                        <Heart class="h-5 w-5" />
                    </Button>
                </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-8 border-t">
                <div class="flex items-center gap-3">
                    <Truck class="h-5 w-5 text-primary" />
                    <div class="text-xs">
                        <p class="font-bold">Free Delivery</p>
                        <p class="text-muted-foreground">On orders over $50</p>
                    </div>
                </div>
                <div class="flex items-center gap-3">
                    <RefreshCw class="h-5 w-5 text-primary" />
                    <div class="text-xs">
                        <p class="font-bold">Easy Returns</p>
                        <p class="text-muted-foreground">30-day return policy</p>
                    </div>
                </div>
                <div class="flex items-center gap-3">
                    <ShieldCheck class="h-5 w-5 text-primary" />
                    <div class="text-xs">
                        <p class="font-bold">Secure Payment</p>
                        <p class="text-muted-foreground">100% secure payment</p>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Reviews Section -->
    <div class="space-y-8 pt-12 border-t">
        <div class="flex items-center justify-between">
            <h2 class="text-2xl font-bold">Customer Reviews</h2>
            <DialogRoot>
                <DialogTrigger>
                    <Button variant="outline">Write a Review</Button>
                </DialogTrigger>
                <Dialog>
                    <ReviewForm />
                </Dialog>
            </DialogRoot>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            {#each reviews as review}
                <ReviewCard {review} />
            {/each}
        </div>
    </div>

    <!-- Recently Viewed -->
    <div class="pt-12 border-t">
        <ProductCarousel title="Recently Viewed" products={products.slice(0, 5)} />
    </div>
</div>
