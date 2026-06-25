<script lang="ts">
	import { cn } from '@/utils';
	import { CheckCircle2, Circle } from 'lucide-svelte';

	interface Props {
		steps: {
			title: string;
			date: string;
			isCompleted: boolean;
			isCurrent?: boolean;
		}[];
	}

	let { steps }: Props = $props();
</script>

<div class="space-y-8">
	{#each steps as step, i}
		<div class="relative flex gap-4">
			{#if i !== steps.length - 1}
				<div
					class={cn(
						'absolute left-[11px] top-6 h-full w-[2px]',
						step.isCompleted ? 'bg-primary' : 'bg-muted'
					)}
				></div>
			{/if}
			<div class="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center">
				{#if step.isCompleted}
					<div class="rounded-full bg-primary p-1">
						<CheckCircle2 class="h-4 w-4 text-primary-foreground" />
					</div>
				{:else if step.isCurrent}
					<Circle class="h-6 w-6 animate-pulse text-primary fill-primary/20" />
				{:else}
					<Circle class="h-6 w-6 text-muted-foreground" />
				{/if}
			</div>
			<div class="space-y-1">
				<p class={cn('text-sm font-medium leading-none', step.isCurrent ? 'text-primary' : 'text-foreground')}>
					{step.title}
				</p>
				<p class="text-sm text-muted-foreground">{step.date}</p>
			</div>
		</div>
	{/each}
</div>
