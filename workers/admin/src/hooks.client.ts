import { dev } from '$app/environment';

export function handleError({ error }: { error: unknown }) {
	console.error('Client error:', error);
}
