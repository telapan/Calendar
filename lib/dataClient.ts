'use client';

import { DataResource } from '@/types';

const API_BASE = '/api/data';

async function handleResponse<T>(response: Response, action: string): Promise<T> {
  if (!response.ok) {
    const message = await response.text();
    throw new Error(`${action} failed: ${message || response.statusText}`);
  }

  return response.json() as Promise<T>;
}

export async function fetchResource<T>(resource: DataResource): Promise<T> {
  const response = await fetch(`${API_BASE}/${resource}`, {
    cache: 'no-store',
  });

  return handleResponse<T>(response, `Fetching ${resource}`);
}

export async function persistResource<T>(resource: DataResource, data: T): Promise<T> {
  const response = await fetch(`${API_BASE}/${resource}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  return handleResponse<T>(response, `Saving ${resource}`);
}


