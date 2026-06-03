/**
 * Assignee picker — calls `GET /user/2/<account>/assignee?q=` which returns
 * both Users and Groups with a Kind discriminator. RBAC: UserType: User.
 */

import { apiClient } from './client';
import { ENDPOINTS } from '../config';
import type { Assignee } from '../types';

function normalize<T>(response: T[] | { Data: T[] } | unknown): T[] {
	if (Array.isArray(response)) return response;
	const obj = response as { Data?: T[] };
	return obj?.Data || [];
}

export async function searchAssignees(search?: string): Promise<Assignee[]> {
	const response = await apiClient.get<Assignee[] | { Data: Assignee[] }>(
		ENDPOINTS.assignees(search),
	);
	return normalize<Assignee>(response).filter(
		(a) => a.Kind === 'User' || a.Kind === 'Group',
	);
}
