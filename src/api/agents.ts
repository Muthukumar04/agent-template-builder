/**
 * Agent template / version / metadata API.
 */

import { apiClient } from './client';
import { ENDPOINTS } from '../config';
import type {
	Agent,
	AgentVersion,
	AgentMetadata,
	AgentListResponse,
	CreateAgentPayload,
	UpdateAgentPayload,
	CreateVersionPayload,
	UpdateVersionPayload,
	DeprecateVersionPayload,
	UpdateMetadataPayload,
} from '../types';

export const agentsApi = {
	list: (search?: string, status?: string) =>
		apiClient.get<AgentListResponse>(ENDPOINTS.agents(search, status)),
	get: (agentId: string) => apiClient.get<Agent>(ENDPOINTS.agent(agentId)),
	create: (payload: CreateAgentPayload) =>
		apiClient.post<Agent>(ENDPOINTS.agents(), payload),
	update: (agentId: string, payload: UpdateAgentPayload) =>
		apiClient.put<Agent>(ENDPOINTS.agent(agentId), payload),
	delete: (agentId: string) =>
		apiClient.delete<void>(ENDPOINTS.agent(agentId)),
};

export const versionsApi = {
	list: (agentId: string) =>
		apiClient.get<{ Data: AgentVersion[] }>(ENDPOINTS.versions(agentId)),
	get: (agentId: string, versionId: string) =>
		apiClient.get<AgentVersion>(ENDPOINTS.version(agentId, versionId)),
	create: (agentId: string, payload: CreateVersionPayload) =>
		apiClient.post<AgentVersion>(ENDPOINTS.versions(agentId), payload),
	update: (agentId: string, versionId: string, payload: UpdateVersionPayload) =>
		apiClient.put<AgentVersion>(ENDPOINTS.version(agentId, versionId), payload),
	publish: (agentId: string, versionId: string) =>
		apiClient.post<unknown>(ENDPOINTS.publishVersion(agentId, versionId)),
	deprecate: (agentId: string, versionId: string, payload: DeprecateVersionPayload) =>
		apiClient.post<unknown>(ENDPOINTS.deprecateVersion(agentId, versionId), payload),
};

export const metadataApi = {
	get: (agentId: string, versionId: string) =>
		apiClient.get<AgentMetadata>(ENDPOINTS.metadata(agentId, versionId)),
	update: (agentId: string, versionId: string, payload: UpdateMetadataPayload) =>
		apiClient.put<AgentMetadata>(ENDPOINTS.metadata(agentId, versionId), payload),
};
