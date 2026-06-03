/**
 * API configuration for the Agent Template Builder.
 * Endpoints: Agent + Version + Metadata (template authoring), Connector + Integration (tools picker),
 * User service (SharedWith assignee picker).
 */

import { storage } from './utils/storage';

const getStoredDomain = (): string => {
	const credentials = storage.getCredentials();
	if (!credentials?.domain) return '';
	let domain = credentials.domain.trim();
	if (!domain.startsWith('http://') && !domain.startsWith('https://')) {
		domain = `https://${domain}`;
	}
	return domain.replace(/\/$/, '');
};

export const getApiBaseUrl = (): string => {
	if (import.meta.env.DEV) return '';
	return getStoredDomain() || import.meta.env.VITE_API_BASE_URL || '';
};

export const getApiConfig = () => {
	const credentials = storage.getCredentials();
	return {
		BASE_URL: getApiBaseUrl(),
		ACCOUNT_ID: credentials?.accountId || '',
	};
};

export const getAuthHeaders = (): Record<string, string> => {
	const credentials = storage.getCredentials();
	const headers: Record<string, string> = {
		'X-Access-Key-Id': credentials?.accessKeyId || '',
		'X-Access-Key-Secret': credentials?.accessKeySecret || '',
		'Content-Type': 'application/json',
	};
	if (import.meta.env.DEV && credentials?.domain) {
		headers['X-Target-Domain'] = credentials.domain;
	}
	return headers;
};

export const API_CONFIG = {
	get BASE_URL() {
		return getApiBaseUrl();
	},
	get ACCOUNT_ID() {
		return getApiConfig().ACCOUNT_ID;
	},
};

export const ENDPOINTS = {
	// Agent template CRUD
	agents: (search?: string, status?: string) => {
		const params = new URLSearchParams();
		params.set('page_size', '50');
		if (search) params.set('search', search);
		if (status) params.set('status', status);
		return `/agent/2/${API_CONFIG.ACCOUNT_ID}/agent?${params.toString()}`;
	},
	agent: (agentId: string) => `/agent/2/${API_CONFIG.ACCOUNT_ID}/agent/${agentId}`,

	// Versions
	versions: (agentId: string) => `/agent/2/${API_CONFIG.ACCOUNT_ID}/agent/${agentId}/version`,
	version: (agentId: string, versionId: string) =>
		`/agent/2/${API_CONFIG.ACCOUNT_ID}/agent/${agentId}/version/${versionId}`,
	publishVersion: (agentId: string, versionId: string) =>
		`/agent/2/${API_CONFIG.ACCOUNT_ID}/agent/${agentId}/version/${versionId}/publish`,
	deprecateVersion: (agentId: string, versionId: string) =>
		`/agent/2/${API_CONFIG.ACCOUNT_ID}/agent/${agentId}/version/${versionId}/deprecate`,

	// Metadata
	metadata: (agentId: string, versionId: string) =>
		`/agent/2/${API_CONFIG.ACCOUNT_ID}/agent/${agentId}/version/${versionId}/metadata`,

	// Connectors (tools picker)
	connectorSubscriptions: () =>
		`/connector/2/${API_CONFIG.ACCOUNT_ID}/subscription?page_size=500&type=Action`,
	connectorMetadata: (connectorId: string, version: string) =>
		`/connector/2/${API_CONFIG.ACCOUNT_ID}/${connectorId}/metadata/${version}`,
	connectorLogo: (connectorId: string, version: string) =>
		`/connector/2/${API_CONFIG.ACCOUNT_ID}/${connectorId}/${version}/logo?size=small`,

	// User/Group picker (SharedWith)
	assignees: (search?: string, pageSize = 20) => {
		const params = new URLSearchParams();
		params.set('page_size', String(pageSize));
		params.set('page_number', '1');
		params.set('skip_service_account', 'true');
		if (search) params.set('q', search);
		return `/user/2/${API_CONFIG.ACCOUNT_ID}/assignee?${params.toString()}`;
	},
};

// LLM providers — backend `AgentLLMProvider.ALL` is Gemini-only in V1.
// We show others as disabled "Coming soon" for transparency.
export const LLM_PROVIDERS: { value: 'Gemini' | 'OpenAI' | 'VertexClaude'; label: string; available: boolean }[] = [
	{ value: 'Gemini', label: 'Gemini', available: true },
	{ value: 'OpenAI', label: 'OpenAI', available: false },
	{ value: 'VertexClaude', label: 'Claude', available: false },
];

export const LLM_MODELS: Record<string, { value: string; label: string }[]> = {
	Gemini: [
		{ value: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro' },
		{ value: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash' },
		{ value: 'gemini-2.5-flash-lite', label: 'Gemini 2.5 Flash Lite' },
	],
	OpenAI: [],
	VertexClaude: [],
};

// Backend `AgentCategory.ALL`
export const AGENT_CATEGORIES = [
	'AI Assistant',
	'Analytics',
	'Content Generation',
	'Customer Support',
	'Data Processing',
	'Travel & Booking',
] as const;

// Output field DataType (lowercase, case-sensitive — backend ResponseFieldDataType.ALL)
export const DATA_TYPES: { value: 'string' | 'number' | 'boolean'; label: string }[] = [
	{ value: 'string', label: 'String' },
	{ value: 'number', label: 'Number' },
	{ value: 'boolean', label: 'Boolean' },
];

// Icon catalog lives in `utils/kissflowIcons.ts` — sourced from the production
// FE picker so stored Id/Color values match what `<production>/media/images/channel/icons`
// expects to render.

// Output Field Key validation (matches backend SAFE_KEY_REGEX + RESERVED_OUTPUT_KEYS)
export const OUTPUT_KEY_REGEX = /^[a-zA-Z_][a-zA-Z0-9_]*$/;
export const RESERVED_OUTPUT_KEYS = ['items', 'error', 'status', 'id', '_id', 'type'];
