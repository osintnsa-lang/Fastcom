<script lang="ts">
	import { products } from '$lib/mock';
	import ProductCarousel from '$lib/components/ProductCarousel.svelte';
	import ProductGrid from '$lib/components/ProductGrid.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { ArrowRight, Zap, Shield, Globe } from 'lucide-svelte';
</script>

<div class="space-y-20 pb-20">
	<!-- Hero Section -->
	<section class="relative py-20 overflow-hidden rounded-3xl bg-primary text-primary-foreground">
		<div class="container relative z-10 grid gap-12 lg:grid-cols-2 items-center">
			<div class="space-y-8 text-left">
				<Badge class="bg-primary-foreground/10 text-primary-foreground border-transparent">New Collection 2026</Badge>
				<h1 class="text-5xl md:text-7xl font-extrabold tracking-tight leading-tight">
					Build the Future <br /> at the Edge.
				</h1>
				<p class="text-xl text-primary-foreground/80 max-w-lg">
					The ultimate e-commerce boilerplate for Cloudflare. Svelte 5, Tailwind v4, and end-to-end type safety.
				</p>
				<div class="flex flex-wrap gap-4">
					<Button size="lg" variant="secondary" href="/products" class="h-14 px-8 text-lg gap-2">
						Shop Now
						<ArrowRight class="h-5 w-5" />
					</Button>
					<Button size="lg" variant="outline" class="h-14 px-8 text-lg border-primary-foreground/20 hover:bg-primary-foreground/10 text-primary-foreground">
						Live Demo
					</Button>
				</div>
			</div>
			<div class="hidden lg:block relative">
				<div class="aspect-square bg-gradient-to-br from-blue-400 to-emerald-400 rounded-full blur-3xl opacity-20 absolute -inset-10"></div>
				<img src="https://placehold.co/600x600?text=SvelteShop+Admin" alt="Hero" class="relative z-10 rounded-2xl shadow-2xl rotate-2" />
			</div>
		</div>
	</section>

	<!-- Features -->
	<section class="container grid grid-cols-1 md:grid-cols-3 gap-12">
		<div class="space-y-4">
			<div class="rounded-2xl bg-primary/5 p-4 w-fit">
				<Zap class="h-8 w-8 text-primary" />
			</div>
			<h3 class="text-2xl font-bold">Edge Powered</h3>
			<p class="text-muted-foreground">Deployed globally on Cloudflare's network for sub-millisecond latency.</p>
		</div>
		<div class="space-y-4">
			<div class="rounded-2xl bg-primary/5 p-4 w-fit">
				<Shield class="h-8 w-8 text-primary" />
			</div>
			<h3 class="text-2xl font-bold">Secure by Design</h3>
			<p class="text-muted-foreground">Built-in authentication and encrypted data storage using Cloudflare D1.</p>
		</div>
		<div class="space-y-4">
			<div class="rounded-2xl bg-primary/5 p-4 w-fit">
				<Globe class="h-8 w-8 text-primary" />
			</div>
			<h3 class="text-2xl font-bold">Type Safe</h3>
			<p class="text-muted-foreground">Shared schemas across storefront, admin, and backend for ultimate reliability.</p>
		</div>
	</section>

	<!-- Featured Products -->
	<section class="container space-y-10">
		<div class="flex items-center justify-between">
			<h2 class="text-3xl font-bold tracking-tight">Featured Products</h2>
			<Button variant="ghost" href="/products" class="gap-2">
				View all
				<ArrowRight class="h-4 w-4" />
			</Button>
		</div>
		<ProductGrid products={products.slice(0, 4)} />
	</section>

	<!-- Recently Viewed -->
	<section class="bg-muted/50 py-20">
		<div class="container">
			<ProductCarousel title="Recently Viewed" products={products} />
		</div>
	</section>
</div>
