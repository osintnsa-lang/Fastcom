<script lang="ts">
	import AdminShell from '$layout/AdminShell.svelte';
	import type { Snippet } from 'svelte';

	let { children }: { children?: Snippet } = $props();
</script>

<AdminShell>
	{@render children?.()}
</AdminShell>
