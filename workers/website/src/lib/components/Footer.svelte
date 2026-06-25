<script lang="ts">
</script>

<footer class="border-t bg-background">
	<div class="container flex flex-col gap-8 py-12 md:flex-row md:justify-between md:py-16">
		<div class="flex flex-col gap-4">
			<a href="/" class="flex items-center space-x-2">
				<span class="inline-block font-bold">SvelteShop</span>
			</a>
			<p class="max-w-xs text-sm text-muted-foreground">
				High-quality e-commerce boilerplate built for Cloudflare.
			</p>
		</div>
		<div class="grid flex-1 grid-cols-2 gap-8 sm:grid-cols-3 md:max-w-xl">
			<div class="flex flex-col gap-3">
				<h4 class="text-sm font-semibold">Shop</h4>
				<nav class="flex flex-col gap-2">
					<a href="/products" class="text-sm text-muted-foreground hover:text-primary">All Products</a>
					<a href="/categories" class="text-sm text-muted-foreground hover:text-primary">Categories</a>
					<a href="/featured" class="text-sm text-muted-foreground hover:text-primary">Featured</a>
				</nav>
			</div>
			<div class="flex flex-col gap-3">
				<h4 class="text-sm font-semibold">Support</h4>
				<nav class="flex flex-col gap-2">
					<a href="/faq" class="text-sm text-muted-foreground hover:text-primary">FAQ</a>
					<a href="/shipping" class="text-sm text-muted-foreground hover:text-primary">Shipping</a>
					<a href="/returns" class="text-sm text-muted-foreground hover:text-primary">Returns</a>
				</nav>
			</div>
			<div class="flex flex-col gap-3">
				<h4 class="text-sm font-semibold">Legal</h4>
				<nav class="flex flex-col gap-2">
					<a href="/privacy" class="text-sm text-muted-foreground hover:text-primary">Privacy</a>
					<a href="/terms" class="text-sm text-muted-foreground hover:text-primary">Terms</a>
				</nav>
			</div>
		</div>
	</div>
	<div class="border-t py-6">
		<div class="container flex items-center justify-between text-sm text-muted-foreground">
			<p>© 2026 SvelteShop. All rights reserved.</p>
		</div>
	</div>
</footer>
