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

	function draw(ctx: CanvasRenderingContext2D, w: number, h: number) {
		const padding = { top: 20, right: 20, bottom: 30, left: 50 };
		const chartW = w - padding.left - padding.right;
		const chartH = h - padding.top - padding.bottom;
		const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

		const allData = datasets.flatMap(d => d.data);
		const maxVal = Math.max(...allData, 1);

		ctx.clearRect(0, 0, w, h);

		// Grid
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

		const barWidth = chartW / (labels.length * datasets.length + 1);

		datasets.forEach((ds, di) => {
			const color = ds.color || colors[di % colors.length];
			const groupWidth = barWidth * datasets.length;

			ds.data.forEach((val, i) => {
				const x = padding.left + i * (chartW / labels.length) + (chartW / labels.length - groupWidth) / 2 + di * barWidth;
				const barH = (val / maxVal) * chartH;
				const y = padding.top + chartH - barH;

				ctx.fillStyle = color;
				ctx.fillRect(x, y, barWidth - 2, barH);
			});
		});

		// X labels
		ctx.fillStyle = 'hsl(240 3.8% 46.1%)';
		ctx.font = '10px sans-serif';
		ctx.textAlign = 'center';
		labels.forEach((label, i) => {
			const x = padding.left + i * (chartW / labels.length) + (chartW / labels.length) / 2;
			ctx.fillText(label, x, h - 5);
		});
	}

	$effect(() => {
		if (!canvas) return;
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		draw(ctx, canvas.width, canvas.height);
	});
</script>

<div class={className}>
	<canvas bind:this={canvas} {height} class="w-full" role="img" aria-label="Bar chart"></canvas>
</div>
