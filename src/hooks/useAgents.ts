/**
 * Agent template state hook — agents, versions, and metadata.
 */

import { useState, useCallback } from 'react';
import { agentsApi, versionsApi, metadataApi } from '../api/agents';
import type {
	Agent,
	AgentVersion,
	AgentMetadata,
	CreateAgentPayload,
	UpdateAgentPayload,
	CreateVersionPayload,
	UpdateVersionPayload,
	DeprecateVersionPayload,
	UpdateMetadataPayload,
} from '../types';

export function useAgents() {
	const [agents, setAgents] = useState<Agent[]>([]);
	const [agentsTotal, setAgentsTotal] = useState<number>(0);
	const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
	const [versions, setVersions] = useState<AgentVersion[]>([]);
	const [selectedVersion, setSelectedVersion] = useState<AgentVersion | null>(null);
	const [metadata, setMetadata] = useState<AgentMetadata | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const fetchAgents = useCallback(async (search?: string, status?: string) => {
		setLoading(true);
		setError(null);
		try {
			const response = await agentsApi.list(search, status);
			const sorted = (response.Data || []).slice().sort((a, b) => {
				const aT = a._modified_at ? new Date(a._modified_at).getTime() : 0;
				const bT = b._modified_at ? new Date(b._modified_at).getTime() : 0;
				return bT - aT;
			});
			setAgents(sorted);
			setAgentsTotal(response.Pagination?.TotalCount ?? sorted.length);
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Failed to fetch agents');
		} finally {
			setLoading(false);
		}
	}, []);

	const fetchAgent = useCallback(async (agentId: string) => {
		setLoading(true);
		setError(null);
		try {
			const agent = await agentsApi.get(agentId);
			setSelectedAgent(agent);
			return agent;
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Failed to fetch agent');
			return null;
		} finally {
			setLoading(false);
		}
	}, []);

	const createAgent = useCallback(async (payload: CreateAgentPayload) => {
		setLoading(true);
		setError(null);
		try {
			const agent = await agentsApi.create(payload);
			setAgents((prev) => [agent, ...prev]);
			setAgentsTotal((prev) => prev + 1);
			setSelectedAgent(agent);
			return agent;
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Failed to create agent');
			throw err;
		} finally {
			setLoading(false);
		}
	}, []);

	const updateAgent = useCallback(async (agentId: string, payload: UpdateAgentPayload) => {
		setLoading(true);
		setError(null);
		try {
			const agent = await agentsApi.update(agentId, payload);
			setAgents((prev) => prev.map((a) => (a._id === agentId ? agent : a)));
			setSelectedAgent(agent);
			return agent;
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Failed to update agent');
			throw err;
		} finally {
			setLoading(false);
		}
	}, []);

	const deleteAgent = useCallback(
		async (agentId: string) => {
			setLoading(true);
			setError(null);
			try {
				await agentsApi.delete(agentId);
				setAgents((prev) => prev.filter((a) => a._id !== agentId));
				setAgentsTotal((prev) => Math.max(0, prev - 1));
				if (selectedAgent?._id === agentId) setSelectedAgent(null);
			} catch (err) {
				setError(err instanceof Error ? err.message : 'Failed to delete agent');
				throw err;
			} finally {
				setLoading(false);
			}
		},
		[selectedAgent],
	);

	const fetchVersions = useCallback(async (agentId: string) => {
		setLoading(true);
		setError(null);
		try {
			const response = await versionsApi.list(agentId);
			const list = response.Data || [];
			setVersions(list);
			return list;
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Failed to fetch versions');
			return [];
		} finally {
			setLoading(false);
		}
	}, []);

	const fetchVersion = useCallback(async (agentId: string, versionId: string) => {
		setLoading(true);
		setError(null);
		try {
			const version = await versionsApi.get(agentId, versionId);
			setSelectedVersion(version);
			return version;
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Failed to fetch version');
			return null;
		} finally {
			setLoading(false);
		}
	}, []);

	const fetchMetadata = useCallback(async (agentId: string, versionId: string) => {
		setLoading(true);
		setError(null);
		try {
			const meta = await metadataApi.get(agentId, versionId);
			setMetadata(meta);
			return meta;
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Failed to fetch metadata');
			return null;
		} finally {
			setLoading(false);
		}
	}, []);

	const createVersion = useCallback(
		async (agentId: string, payload: CreateVersionPayload) => {
			setLoading(true);
			setError(null);
			try {
				const version = await versionsApi.create(agentId, payload);
				setVersions((prev) => [...prev, version]);
				setSelectedVersion(version);
				if (version.MetadataId) await fetchMetadata(agentId, version._id);
				return version;
			} catch (err) {
				setError(err instanceof Error ? err.message : 'Failed to create version');
				throw err;
			} finally {
				setLoading(false);
			}
		},
		[fetchMetadata],
	);

	const updateVersion = useCallback(
		async (agentId: string, versionId: string, payload: UpdateVersionPayload) => {
			setLoading(true);
			setError(null);
			try {
				const version = await versionsApi.update(agentId, versionId, payload);
				setVersions((prev) => prev.map((v) => (v._id === versionId ? version : v)));
				setSelectedVersion(version);
				return version;
			} catch (err) {
				setError(err instanceof Error ? err.message : 'Failed to update version');
				throw err;
			} finally {
				setLoading(false);
			}
		},
		[],
	);

	const publishVersion = useCallback(
		async (agentId: string, versionId: string) => {
			setLoading(true);
			setError(null);
			try {
				await versionsApi.publish(agentId, versionId);
				const updated = await versionsApi.get(agentId, versionId);
				setVersions((prev) => prev.map((v) => (v._id === versionId ? updated : v)));
				setSelectedVersion(updated);
				if (selectedAgent) await fetchAgent(selectedAgent._id);
				return updated;
			} catch (err) {
				setError(err instanceof Error ? err.message : 'Failed to publish version');
				throw err;
			} finally {
				setLoading(false);
			}
		},
		[selectedAgent, fetchAgent],
	);

	const deprecateVersion = useCallback(
		async (agentId: string, versionId: string, payload: DeprecateVersionPayload) => {
			setLoading(true);
			setError(null);
			try {
				await versionsApi.deprecate(agentId, versionId, payload);
				const updated = await versionsApi.get(agentId, versionId);
				setVersions((prev) => prev.map((v) => (v._id === versionId ? updated : v)));
				setSelectedVersion(updated);
				return updated;
			} catch (err) {
				setError(err instanceof Error ? err.message : 'Failed to deprecate version');
				throw err;
			} finally {
				setLoading(false);
			}
		},
		[],
	);

	const updateMetadata = useCallback(
		async (agentId: string, versionId: string, payload: UpdateMetadataPayload) => {
			setLoading(true);
			setError(null);
			try {
				const meta = await metadataApi.update(agentId, versionId, payload);
				setMetadata(meta);
				return meta;
			} catch (err) {
				setError(err instanceof Error ? err.message : 'Failed to update metadata');
				throw err;
			} finally {
				setLoading(false);
			}
		},
		[],
	);

	const clearSelection = useCallback(() => {
		setSelectedAgent(null);
		setSelectedVersion(null);
		setMetadata(null);
		setVersions([]);
	}, []);

	return {
		agents,
		agentsTotal,
		selectedAgent,
		versions,
		selectedVersion,
		metadata,
		loading,
		error,
		fetchAgents,
		fetchAgent,
		createAgent,
		updateAgent,
		deleteAgent,
		fetchVersions,
		fetchVersion,
		fetchMetadata,
		createVersion,
		updateVersion,
		publishVersion,
		deprecateVersion,
		updateMetadata,
		setSelectedAgent,
		setSelectedVersion,
		clearSelection,
	};
}
