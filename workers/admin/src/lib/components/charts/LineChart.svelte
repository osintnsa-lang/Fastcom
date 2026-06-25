<script lang="ts">
	import { onMount } from 'svelte';

	let {
		labels = [],
		datasets = [],
		height = 200,
		class: className = ''
	}: {
		labels: string[];
		datasets: { label: string; data: number[]; color?: string }[];
		height?: number;
		class?: string;
	} = $props();

	let canvas: HTMLCanvasElement;
	let tooltip = $state<{ x: number; y: number; text: string; value: string } | null>(null);

	function draw(ctx: CanvasRenderingContext2D, w: number, h: number) {
		const padding = { top: 20, right: 20, bottom: 30, left: 50 };
		const chartW = w - padding.left - padding.right;
		const chartH = h - padding.top - padding.bottom;

		const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
		const allData = datasets.flatMap(d => d.data);
		const maxVal = Math.max(...allData, 1);
		const minVal = 0;

		ctx.clearRect(0, 0, w, h);

		// Grid lines
		ctx.strokeStyle = 'hsl(240 5.9% 90%)';
		ctx.lineWidth = 1;
		for (let i = 0; i <= 4; i++) {
			const y = padding.top + (chartH / 4) * i;
			ctx.beginPath();
			ctx.moveTo(padding.left, y);
			ctx.lineTo(w - padding.right, y);
			ctx.stroke();

			ctx.fillStyle = 'hsl(240 3.8% 46.1%)';
			ctx.font = '10px sans-serif';
			ctx.textAlign = 'right';
			ctx.fillText(Math.round(maxVal - (maxVal / 4) * i).toString(), padding.left - 5, y + 4);
		}

		// Datasets
		datasets.forEach((ds, di) => {
			const color = ds.color || colors[di % colors.length];
			const xStep = chartW / (labels.length - 1 || 1);

			// Draw line
			ctx.beginPath();
			ctx.strokeStyle = color;
			ctx.lineWidth = 2;
			ctx.lineJoin = 'round';

			ds.data.forEach((val, i) => {
				const x = padding.left + i * xStep;
				const y = padding.top + chartH - ((val - minVal) / (maxVal - minVal)) * chartH;
				i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
			});
			ctx.stroke();

			// Draw dots
			ds.data.forEach((val, i) => {
				const x = padding.left + i * xStep;
				const y = padding.top + chartH - ((val - minVal) / (maxVal - minVal)) * chartH;
				ctx.beginPath();
				ctx.arc(x, y, 3, 0, Math.PI * 2);
				ctx.fillStyle = color;
				ctx.fill();
				ctx.strokeStyle = '#fff';
				ctx.lineWidth = 1;
				ctx.stroke();
			});
		});

		// X labels
		ctx.fillStyle = 'hsl(240 3.8% 46.1%)';
		ctx.font = '10px sans-serif';
		ctx.textAlign = 'center';
		const xStep = chartW / (labels.length - 1 || 1);
		labels.forEach((label, i) => {
			const x = padding.left + i * xStep;
			ctx.fillText(label, x, h - 5);
		});
	}

	$effect(() => {
		if (!canvas) return;
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		const resize = () => draw(ctx, canvas.width, canvas.height);
		resize();
		// Re-draw on data change
	});
</script>

<div class={className}>
	<canvas bind:this={canvas} {height} class="w-full" role="img" aria-label="Line chart"></canvas>
</div>
