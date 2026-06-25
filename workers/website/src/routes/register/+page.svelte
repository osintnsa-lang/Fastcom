<script lang="ts">
	import Button from '$lib/components/ui/Button.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import Card from '$lib/components/ui/Card.svelte';
</script>

<div class="mx-auto max-w-md space-y-6 py-12">
	<div class="space-y-2 text-center">
		<h1 class="text-3xl font-bold">Create an Account</h1>
		<p class="text-muted-foreground">Enter your details to get started</p>
	</div>
	<Card class="p-6">
		<form class="space-y-4">
			<div class="space-y-2">
				<label for="name" class="text-sm font-medium">Full Name</label>
				<Input id="name" type="text" placeholder="John Doe" required />
			</div>
			<div class="space-y-2">
				<label for="email" class="text-sm font-medium">Email</label>
				<Input id="email" type="email" placeholder="m@example.com" required />
			</div>
			<div class="space-y-2">
				<label for="password" class="text-sm font-medium">Password</label>
				<Input id="password" type="password" required />
			</div>
			<Button type="submit" class="w-full">Register</Button>
		</form>
	</Card>
	<div class="text-center text-sm">
		Already have an account?
		<a href="/login" class="font-medium underline underline-offset-4">Login</a>
	</div>
</div>
