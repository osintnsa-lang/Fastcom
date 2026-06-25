<script lang="ts">
	import { cn } from '$lib/utils/cn';

	let {
		src,
		alt = '',
		fallback,
		size = 'md',
		class: className = ''
	}: {
		src?: string;
		alt?: string;
		fallback?: string;
		size?: 'sm' | 'md' | 'lg' | 'xl';
		class?: string;
	} = $props();

	const sizes = { sm: 'h-8 w-8', md: 'h-10 w-10', lg: 'h-12 w-12', xl: 'h-16 w-16' };
	const initials = (name: string) =>
		name
			.split(' ')
			.map((n) => n[0])
			.join('')
			.toUpperCase()
			.slice(0, 2);

	let imgError = $state(false);
</script>

<div class={cn('relative inline-flex items-center justify-center rounded-full bg-muted overflow-hidden', sizes[size], className)}>
	{#if src && !imgError}
		<img {src} {alt} class="h-full w-full object-cover" onerror={() => (imgError = true)} />
	{:else if fallback}
		<span class="text-sm font-medium text-muted-foreground">{initials(fallback)}</span>
	{/if}
</div>
