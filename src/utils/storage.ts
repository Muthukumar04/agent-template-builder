/**
 * localStorage utilities for the Template Builder.
 * Credentials: Domain + AccountId + AccessKey pair only — ProcessId is not required for template APIs.
 */

const STORAGE_KEYS = {
	DOMAIN: 'kf_agent_tb_domain',
	ACCOUNT_ID: 'kf_agent_tb_account_id',
	ACCESS_KEY_ID: 'kf_agent_tb_access_key_id',
	ACCESS_KEY_SECRET: 'kf_agent_tb_access_key_secret',
	SELECTED_AGENT_ID: 'kf_agent_tb_selected_agent_id',
	SELECTED_VERSION_ID: 'kf_agent_tb_selected_version_id',
	ACTIVE_TAB: 'kf_agent_tb_active_tab',
} as const;

export interface Credentials {
	domain: string;
	accountId: string;
	accessKeyId: string;
	accessKeySecret: string;
}

function read<T>(key: string, fallback: T): T {
	try {
		const item = localStorage.getItem(key);
		return item ? JSON.parse(item) : fallback;
	} catch {
		return fallback;
	}
}

function write<T>(key: string, value: T): void {
	try {
		localStorage.setItem(key, JSON.stringify(value));
	} catch (err) {
		console.error('Failed to save to localStorage:', err);
	}
}

function remove(key: string): void {
	try {
		localStorage.removeItem(key);
	} catch (err) {
		console.error('Failed to remove from localStorage:', err);
	}
}

export const storage = {
	getSelectedAgentId: () => read<string | null>(STORAGE_KEYS.SELECTED_AGENT_ID, null),
	setSelectedAgentId: (id: string | null) => write(STORAGE_KEYS.SELECTED_AGENT_ID, id),

	getSelectedVersionId: () => read<string | null>(STORAGE_KEYS.SELECTED_VERSION_ID, null),
	setSelectedVersionId: (id: string | null) => write(STORAGE_KEYS.SELECTED_VERSION_ID, id),

	getActiveTab: () => read<string>(STORAGE_KEYS.ACTIVE_TAB, 'prompt'),
	setActiveTab: (tab: string) => write(STORAGE_KEYS.ACTIVE_TAB, tab),

	getCredentials: (): Credentials | null => {
		const domain = read<string>(STORAGE_KEYS.DOMAIN, '');
		const accountId = read<string>(STORAGE_KEYS.ACCOUNT_ID, '');
		const accessKeyId = read<string>(STORAGE_KEYS.ACCESS_KEY_ID, '');
		const accessKeySecret = read<string>(STORAGE_KEYS.ACCESS_KEY_SECRET, '');
		if (!domain || !accountId || !accessKeyId || !accessKeySecret) return null;
		return { domain, accountId, accessKeyId, accessKeySecret };
	},

	setCredentials: (credentials: Credentials) => {
		write(STORAGE_KEYS.DOMAIN, credentials.domain);
		write(STORAGE_KEYS.ACCOUNT_ID, credentials.accountId);
		write(STORAGE_KEYS.ACCESS_KEY_ID, credentials.accessKeyId);
		write(STORAGE_KEYS.ACCESS_KEY_SECRET, credentials.accessKeySecret);
	},

	clearCredentials: () => {
		Object.values(STORAGE_KEYS).forEach(remove);
	},

	hasCredentials: (): boolean => storage.getCredentials() !== null,
};
