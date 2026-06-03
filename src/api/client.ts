/**
 * Base HTTP client for API requests.
 */

import { getApiBaseUrl, getAuthHeaders } from '../config';

export interface ApiRequest {
  method: string;
  url: string;
  payload?: unknown;
}

export interface ApiResponse<T = unknown> {
  status: number;
  data: T;
}

let lastRequest: ApiRequest | null = null;
let lastResponse: ApiResponse | null = null;

export function getLastRequest(): ApiRequest | null {
  return lastRequest;
}

export function getLastResponse(): ApiResponse | null {
  return lastResponse;
}

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

async function request<T>(
  method: string,
  endpoint: string,
  body?: unknown,
  queryParams?: Record<string, string>
): Promise<T> {
  let url = `${getApiBaseUrl()}${endpoint}`;

  if (queryParams) {
    const params = new URLSearchParams(queryParams);
    url += `?${params.toString()}`;
  }

  const options: RequestInit = {
    method,
    headers: getAuthHeaders(),
  };

  if (body && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
    options.body = JSON.stringify(body);
  }

  // Store request for developer panel
  lastRequest = {
    method,
    url,
    payload: body,
  };

  try {
    const response = await fetch(url, options);
    const data = await response.json().catch(() => null);

    // Store response for developer panel
    lastResponse = {
      status: response.status,
      data,
    };

    if (!response.ok) {
      const message =
        data?.en_message ||
        data?.message ||
        data?.Message ||
        data?.error ||
        `HTTP ${response.status}`;
      throw new ApiError(message, response.status, data);
    }

    return data as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    // Network error or other issue
    const message = error instanceof Error ? error.message : 'Network error';
    lastResponse = {
      status: 0,
      data: { error: message },
    };
    throw new ApiError(message, 0, { error: message });
  }
}

export const apiClient = {
  get: <T>(endpoint: string, queryParams?: Record<string, string>) =>
    request<T>('GET', endpoint, undefined, queryParams),

  post: <T>(endpoint: string, body?: unknown) =>
    request<T>('POST', endpoint, body),

  put: <T>(endpoint: string, body?: unknown) =>
    request<T>('PUT', endpoint, body),

  patch: <T>(endpoint: string, body?: unknown) =>
    request<T>('PATCH', endpoint, body),

  delete: <T>(endpoint: string) =>
    request<T>('DELETE', endpoint),
};
