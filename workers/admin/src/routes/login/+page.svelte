<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import { currentUser } from '$lib/stores/app';
	import Button from '$ui/Button.svelte';
	import Input from '$ui/Input.svelte';
	import { Eye, EyeOff, Store } from 'lucide-svelte';

	let email = $state('');
	let password = $state('');
	let showPassword = $state(false);
	let loading = $state(false);
	let error = $state('');

	async function handleLogin() {
		if (!email || !password) {
			error = 'Please fill in all fields.';
			return;
		}
		loading = true;
		error = '';

		// Mock login for scaffolding — will be replaced with Better Auth
		setTimeout(() => {
			if (email === 'admin@svelteshop.com' && password === 'admin') {
				currentUser.set({
					id: '1',
					email: 'admin@svelteshop.com',
					name: 'Admin User',
					role: 'super_admin'
				});
			} else {
				error = 'Invalid email or password.';
			}
			loading = false;
		}, 1000);
	}
</script>

<div class="flex min-h-screen items-center justify-center bg-background p-4">
	<div class="w-full max-w-sm space-y-6">
		<div class="text-center space-y-2">
			<div class="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
				<Store class="h-6 w-6" />
			</div>
			<h1 class="text-2xl font-bold tracking-tight">SvelteShop Admin</h1>
			<p class="text-sm text-muted-foreground">Sign in to your admin dashboard</p>
		</div>

		<div class="space-y-4">
			<Input
				type="email"
				label="Email"
				placeholder="admin@svelteshop.com"
				bind:value={email}
				oninput={() => (error = '')}
			/>

			<div class="space-y-1.5">
				<label class="text-sm font-medium leading-none" for="password">Password</label>
				<div class="relative">
					<input
						id="password"
						type={showPassword ? 'text' : 'password'}
						bind:value={password}
						placeholder="Enter your password"
						oninput={() => (error = '')}
						class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 pr-10 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
					/>
					<button
						type="button"
						onclick={() => (showPassword = !showPassword)}
						class="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
					>
						<svelte:component this={showPassword ? EyeOff : Eye} class="h-4 w-4" />
					</button>
				</div>
			</div>

			{#if error}
				<p class="text-sm text-destructive">{error}</p>
			{/if}

			<Button class="w-full" onclick={handleLogin} disabled={loading}>
				{#if loading}
					<div class="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"></div>
				{/if}
				{loading ? 'Signing in...' : 'Sign in'}
			</Button>
		</div>

		<p class="text-center text-xs text-muted-foreground">
			Demo: admin@svelteshop.com / admin
		</p>
	</div>
</div>
