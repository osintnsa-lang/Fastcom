<script lang="ts">
	import Button from '$lib/components/ui/Button.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import AddressForm from '$lib/components/AddressForm.svelte';
</script>

<div class="space-y-8">
	<div>
		<h1 class="text-3xl font-bold tracking-tight">Profile</h1>
		<p class="text-muted-foreground">Manage your personal information and addresses.</p>
	</div>

	<div class="grid gap-8">
		<!-- Personal Info -->
		<Card class="p-6">
			<h2 class="text-xl font-semibold mb-6">Personal Information</h2>
			<form class="grid gap-4 sm:grid-cols-2">
				<div class="space-y-2">
					<label for="name" class="text-sm font-medium">Full Name</label>
					<Input id="name" value="John Doe" />
				</div>
				<div class="space-y-2">
					<label for="email" class="text-sm font-medium">Email Address</label>
					<Input id="email" type="email" value="john@example.com" />
				</div>
				<div class="space-y-2">
					<label for="phone" class="text-sm font-medium">Phone Number</label>
					<Input id="phone" type="tel" value="+1 (555) 000-0000" />
				</div>
				<div class="sm:col-span-2 flex justify-end pt-4">
					<Button type="submit">Update Info</Button>
				</div>
			</form>
		</Card>

		<!-- Addresses -->
		<section class="space-y-4">
			<div class="flex items-center justify-between">
				<h2 class="text-xl font-semibold">Addresses</h2>
				<Button variant="outline" size="sm">Add New Address</Button>
			</div>
			
			<div class="grid gap-4 md:grid-cols-2">
				<Card class="p-6 border-primary/20 bg-primary/5">
					<div class="flex justify-between items-start">
						<div class="space-y-1">
							<div class="flex items-center gap-2">
								<p class="font-bold">Home</p>
								<Badge>Default</Badge>
							</div>
							<p class="text-sm text-muted-foreground">123 Main St, New York, NY 10001, US</p>
						</div>
						<div class="flex gap-2">
							<Button variant="ghost" size="sm">Edit</Button>
						</div>
					</div>
				</Card>
				
				<Card class="p-6">
					<div class="flex justify-between items-start">
						<div class="space-y-1">
							<p class="font-bold">Work</p>
							<p class="text-sm text-muted-foreground">456 Office Park, Brooklyn, NY 11201, US</p>
						</div>
						<div class="flex gap-2">
							<Button variant="ghost" size="sm">Edit</Button>
						</div>
					</div>
				</Card>
			</div>
		</section>
	</div>
</div>
