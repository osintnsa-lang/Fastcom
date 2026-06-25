<script lang="ts">
	import Button from './ui/Button.svelte';
	import Input from './ui/Input.svelte';
	import Select, { Root as SelectRoot, Value as SelectValue } from './ui/Select.svelte';
	import { cn } from '@/utils';

	let { class: className } = $props<{ class?: string }>();
</script>

<form class={cn('grid gap-4', className)}>
	<div class="grid grid-cols-2 gap-4">
		<div class="space-y-2">
			<label for="firstName" class="text-sm font-medium">First Name</label>
			<Input id="firstName" placeholder="John" />
		</div>
		<div class="space-y-2">
			<label for="lastName" class="text-sm font-medium">Last Name</label>
			<Input id="lastName" placeholder="Doe" />
		</div>
	</div>
	<div class="space-y-2">
		<label for="address" class="text-sm font-medium">Address</label>
		<Input id="address" placeholder="123 Main St" />
	</div>
	<div class="grid grid-cols-3 gap-4">
		<div class="col-span-1 space-y-2">
			<label for="city" class="text-sm font-medium">City</label>
			<Input id="city" placeholder="New York" />
		</div>
		<div class="col-span-1 space-y-2">
			<label for="state" class="text-sm font-medium">State/Province</label>
			<Input id="state" placeholder="NY" />
		</div>
		<div class="col-span-1 space-y-2">
			<label for="zip" class="text-sm font-medium">ZIP / Postal Code</label>
			<Input id="zip" placeholder="10001" />
		</div>
	</div>
	<div class="space-y-2">
		<label for="country" class="text-sm font-medium">Country</label>
		<!-- Simplified Select for now -->
		<Input id="country" placeholder="United States" />
	</div>
	<div class="flex justify-end gap-4 pt-4">
		<Button variant="outline">Cancel</Button>
		<Button type="submit">Save Address</Button>
	</div>
</form>
