/**
 * Connector discovery for the Tools picker.
 * - Subscription API: connector list (includes private connectors)
 * - Metadata API: per-connector actions
 */

import { apiClient } from './client';
import { ENDPOINTS } from '../config';

export interface ConnectorSubscription {
	_id: string;
	Name?: string;
	Description?: string;
	Status?: string;
	AuthType?: string;
	VersionName?: string;
	Logo?: {
		small?: { key: string };
		medium?: { key: string };
		original?: { key: string };
	};
}

export interface ConnectorAction {
	_id: string;
	Name: string;
	Description?: string;
	Type?: string;
	ConnectorId: string;
	ConnectorName?: string;
	VersionName: string;
}

let connectorsCache: ConnectorSubscription[] | null = null;
let connectorsFetching = false;
const metadataActionsCache: Record<string, ConnectorAction[]> = {};

function normalizeArrayResponse<T>(response: T[] | { Data: T[] }): T[] {
	if (Array.isArray(response)) return response;
	return response?.Data || [];
}

export async function listConnectors(): Promise<ConnectorSubscription[]> {
	if (connectorsCache) return connectorsCache;
	if (connectorsFetching) {
		return new Promise((resolve) => {
			const check = setInterval(() => {
				if (connectorsCache) {
					clearInterval(check);
					resolve(connectorsCache);
				}
			}, 50);
		});
	}
	connectorsFetching = true;
	try {
		const response = await apiClient.get<
			ConnectorSubscription[] | { Data: ConnectorSubscription[] }
		>(ENDPOINTS.connectorSubscriptions());
		connectorsCache = normalizeArrayResponse(response);
		return connectorsCache;
	} finally {
		connectorsFetching = false;
	}
}

export async function listActionsForConnector(
	connectorId: string,
	version: string,
	connectorName?: string,
): Promise<ConnectorAction[]> {
	const cacheKey = `${connectorId}-${version}`;
	if (metadataActionsCache[cacheKey]) return metadataActionsCache[cacheKey];

	try {
		const metadata = await apiClient.get<Record<string, unknown>>(
			ENDPOINTS.connectorMetadata(connectorId, version),
		);
		const connectorNode = metadata[connectorId] as Record<string, unknown> | undefined;
		if (!connectorNode) return [];

		const actionIds = (connectorNode['Connector::Action'] as string[]) || [];
		const actions: ConnectorAction[] = actionIds
			.map<ConnectorAction | null>((actionId) => {
				const node = metadata[actionId] as Record<string, unknown> | undefined;
				if (!node || node.Kind !== 'Action') return null;
				return {
					_id: (node.Id as string) || actionId,
					Name: (node.Name as string) || actionId,
					Description: (node.Description as string) || '',
					Type: node.Type as string | undefined,
					ConnectorId: connectorId,
					ConnectorName: connectorName || (connectorNode.Name as string),
					VersionName: version,
				};
			})
			.filter((a): a is ConnectorAction => a !== null);

		metadataActionsCache[cacheKey] = actions;
		return actions;
	} catch (err) {
		console.error(`Failed to fetch metadata for ${connectorId}:`, err);
		return [];
	}
}

export function clearConnectorCache(): void {
	connectorsCache = null;
	Object.keys(metadataActionsCache).forEach((k) => delete metadataActionsCache[k]);
}
