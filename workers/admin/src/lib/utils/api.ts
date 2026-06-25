// API client stub — will be replaced with Hono RPC client once Backend Worker is ready

export interface ApiClient {
	get: <T>(path: string, params?: Record<string, string>) => Promise<T>;
	post: <T>(path: string, body?: unknown) => Promise<T>;
	put: <T>(path: string, body?: unknown) => Promise<T>;
	patch: <T>(path: string, body?: unknown) => Promise<T>;
	delete: <T>(path: string) => Promise<T>;
}

let baseUrl = '';

export function setApiBaseUrl(url: string) {
	baseUrl = url;
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
	const url = `${baseUrl}${path}`;
	const options: RequestInit = {
		method,
		headers: {
			'Content-Type': 'application/json'
		},
		credentials: 'include'
	};

	if (body !== undefined && method !== 'GET') {
		options.body = JSON.stringify(body);
	}

	const response = await fetch(url, options);

	if (!response.ok) {
		const error = await response.json().catch(() => ({ message: response.statusText }));
		throw new ApiError(response.status, error.message ?? 'API request failed');
	}

	return response.json();
}

export class ApiError extends Error {
	constructor(
		public status: number,
		message: string
	) {
		super(message);
		this.name = 'ApiError';
	}
}

export const api: ApiClient = {
	get: <T>(path: string, params?: Record<string, string>) => {
		const query = params ? '?' + new URLSearchParams(params).toString() : '';
		return request<T>('GET', `${path}${query}`);
	},
	post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
	put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body),
	patch: <T>(path: string, body?: unknown) => request<T>('PATCH', path, body),
	delete: <T>(path: string) => request<T>('DELETE', path)
};
