import adapter from '@sveltejs/adapter-cloudflare';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	preprocess: vitePreprocess(),
	kit: {
		adapter: adapter({
			routes: {
				include: ['/*'],
				exclude: ['<all>']
			},
			platformProxy: {
				configPath: 'wrangler.toml',
				environment: undefined,
				experimentalJsonConfig: false
			}
		}),
		alias: {
			$ui: './src/lib/components/ui',
			$layout: './src/lib/components/layout',
			$charts: './src/lib/components/charts',
			$dashboard: './src/lib/components/dashboard',
			'$lib/*': './src/lib/*'
		}
	}
};

export default config;
