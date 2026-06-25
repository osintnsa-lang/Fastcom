<script lang="ts">
    import Button from '$lib/components/ui/Button.svelte';
</script>

<div class="max-w-3xl mx-auto space-y-12 py-12">
    <div class="space-y-4 text-center">
        <h1 class="text-5xl font-bold tracking-tight">About SvelteShop</h1>
        <p class="text-xl text-muted-foreground">The premier e-commerce boilerplate for the Cloudflare ecosystem.</p>
    </div>

    <div class="grid gap-12">
        <section class="space-y-4">
            <h2 class="text-3xl font-bold">Our Mission</h2>
            <p class="text-lg text-muted-foreground leading-relaxed">
                We aim to provide developers with the most powerful, type-safe, and performant foundation for building modern e-commerce experiences. By leveraging Cloudflare's edge platform, we enable sub-millisecond response times and global scalability out of the box.
            </p>
        </section>

        <section class="space-y-4">
            <h2 class="text-3xl font-bold">Built for the Edge</h2>
            <p class="text-lg text-muted-foreground leading-relaxed">
                Every part of SvelteShop is architected for Cloudflare Workers, D1, R2, and KV. This means your storefront, admin, and backend all run as close to your customers as possible, delivering unparalleled speed and reliability.
            </p>
        </section>

        <section class="space-y-4 text-center p-12 bg-muted rounded-3xl">
            <h2 class="text-3xl font-bold">Ready to scale?</h2>
            <p class="text-lg text-muted-foreground mb-8">Join thousands of developers building on SvelteShop.</p>
            <Button size="lg" href="/products">Get Started Today</Button>
        </section>
    </div>
</div>
