import { onMount } from 'svelte';
import { theme } from '$lib/stores/app';

export function initTheme() {
	onMount(() => {
		const stored = localStorage.getItem('theme');
		if (stored === 'light' || stored === 'dark') {
			theme.set(stored);
		} else {
			const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
			theme.set(prefersDark ? 'dark' : 'light');
		}

		const unsub = theme.subscribe(($theme) => {
			document.documentElement.classList.toggle('dark', $theme === 'dark');
			document.documentElement.setAttribute('data-theme', $theme);
			localStorage.setItem('theme', $theme);
		});

		return unsub;
	});
}
