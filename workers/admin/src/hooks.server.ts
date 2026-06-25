import { dev } from '$app/environment';
import { setApiBaseUrl } from '$lib/utils/api';

export function handleError({ error }: { error: unknown }) {
	console.error('Unhandled error:', error);
	return {
		message: 'An unexpected error occurred.'
	};
}
