<script lang="ts">
	import { cn } from '$lib/utils/cn';
	import { theme, unreadCount, currentUser } from '$lib/stores/app';
	import { Search, Bell, Sun, Moon, LogOut, User, Settings } from 'lucide-svelte';
	import Avatar from '$ui/Avatar.svelte';

	let searchOpen = $state(false);
	let userMenuOpen = $state(false);

	function toggleTheme() {
		theme.update(t => t === 'dark' ? 'light' : 'dark');
	}
</script>

<header class="sticky top-0 z-20 flex h-14 items-center gap-4 border-b bg-background px-4 lg:px-6">
	<!-- Search -->
	<div class="flex-1 max-w-md">
		<div class="relative">
			<Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
			<input
				type="search"
				placeholder="Search..."
				class="flex h-9 w-full rounded-md border border-input bg-background pl-10 pr-4 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
			/>
		</div>
	</div>

	<div class="flex items-center gap-2 ml-auto">
		<!-- Theme toggle -->
		<button onclick={toggleTheme} class="inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-accent transition-colors" aria-label="Toggle theme">
			<svelte:component this={$theme === 'dark' ? Sun : Moon} class="h-4 w-4" />
		</button>

		<!-- Notifications -->
		<button class="relative inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-accent transition-colors" aria-label="Notifications">
			<Bell class="h-4 w-4" />
			{#if $unreadCount > 0}
				<span class="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-destructive-foreground text-[10px] font-medium">
					{$unreadCount > 9 ? '9+' : $unreadCount}
				</span>
			{/if}
		</button>

		<!-- User menu -->
		<div class="relative">
			<button
				onclick={() => (userMenuOpen = !userMenuOpen)}
				class="flex items-center gap-2 rounded-md hover:bg-accent p-1 transition-colors"
			>
				<Avatar size="sm" fallback={$currentUser?.name ?? 'Admin'} src={$currentUser?.avatar} />
			</button>

			{#if userMenuOpen}
				<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
				<div class="absolute right-0 top-full mt-2 z-50 min-w-[12rem] overflow-hidden rounded-md border bg-popover p-1 shadow-md animate-in" onclick={() => (userMenuOpen = false)}>
					<div class="px-2 py-1.5 text-sm font-medium text-foreground border-b mb-1">
						{$currentUser?.name ?? 'Admin'}
						<p class="text-xs text-muted-foreground font-normal">{$currentUser?.email ?? 'admin@svelteshop.com'}</p>
					</div>
					<a href="/admin/settings" class="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-hidden hover:bg-accent hover:text-accent-foreground">
						<User class="h-4 w-4 mr-2" />
						Profile
					</a>
					<a href="/admin/settings" class="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-hidden hover:bg-accent hover:text-accent-foreground">
						<Settings class="h-4 w-4 mr-2" />
						Settings
					</a>
					<div class="h-px bg-border my-1"></div>
					<a href="/admin/logout" class="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-hidden hover:bg-accent hover:text-accent-foreground text-destructive">
						<LogOut class="h-4 w-4 mr-2" />
						Log out
					</a>
				</div>
			{/if}
		</div>
	</div>
</header>

{#if userMenuOpen}
	<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
	<div class="fixed inset-0 z-40" onclick={() => (userMenuOpen = false)}></div>
{/if}
