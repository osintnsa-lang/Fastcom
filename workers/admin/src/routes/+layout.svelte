<script lang="ts">
	import '../app.css';
	import { initTheme } from '$lib/utils/theme';
	import { onMount } from 'svelte';

	initTheme();
</script>

<slot />
