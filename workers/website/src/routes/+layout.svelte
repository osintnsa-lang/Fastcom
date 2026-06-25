<script lang="ts">
    import '../app.css';
    import { onMount } from 'svelte';
    import Lenis from 'lenis';
    import Header from '$lib/components/Header.svelte';
    import Footer from '$lib/components/Footer.svelte';
    import Toast from '$lib/components/ui/Toast.svelte';

    let { children } = $props();

    onMount(() => {
        const lenis = new Lenis();

        function raf(time: number) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }

        requestAnimationFrame(raf);

        return () => {
            lenis.destroy();
        };
    });
</script>

<div class="flex min-h-screen flex-col bg-background text-foreground">
    <Header />
    <main class="flex-1">
        <div class="container py-8">
            {@render children()}
        </div>
    </main>
    <Footer />
    <Toast />
</div>
