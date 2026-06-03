/**
 * Agent Template types — aligned with backend schemas in `agent/schema/agent_builder_schema.py`
 * and metadata graph in `agent/server/metadata/`.
 */

export type AgentStatus = 'Draft' | 'Published';
export type VersionStatus = 'Private' | 'Published' | 'Deprecated';
export type SharedWithKind = 'User' | 'Group';
export type DataType = 'string' | 'number' | 'boolean';

export interface PresetIconValue {
	Id: string;
	Color: string;
}

export interface AgentIcon {
	Type: 'Preset';
	Value: PresetIconValue;
}

export interface SharedWith {
	_id: string;
	Name: string;
	Kind: SharedWithKind;
	Role?: 'Admin';
	Permission?: string[];
}

export interface Agent {
	_id: string;
	Name: string;
	Description?: string;
	Category?: string;
	Status: AgentStatus;
	IntendedAudience?: 'Public' | 'Private';
	Icon?: AgentIcon;
	SharedWith?: SharedWith[];
	CurrentVersion?: { _id: string; Name: string };
	DraftVersionId?: string;
	Versions?: string[];
	_created_at?: string;
	_modified_at?: string;
}

export interface AgentVersion {
	_id: string;
	AgentId: string;
	Version?: number;
	VersionNumber?: string;
	Name?: string;
	Status: VersionStatus;
	MetadataId: string;
	Icon?: AgentIcon;
	Description?: string;
	ReleaseNotes?: string;
	PublishedAt?: string;
	DeprecatedAt?: string;
	EndOfSupportDate?: string;
	DeprecationNotice?: string;
	_created_at?: string;
	_modified_at?: string;
}

export interface OutputField {
	Key?: string;
	Name: string;
	DataType: DataType;
	Description?: string;
}

export interface ToolDefinition {
	ToolId?: string;
	ToolName: string;
	ToolType: 'Connector';
	IsMandatory?: boolean;
	ConnectorId?: string;
	ConnectorName?: string;
	ConnectorVersion?: string;
	ActionId?: string;
	ActionName?: string;
	ActionDescription?: string;
	HasDynamicFields?: boolean;
	InputSchema?: ToolInputField[];
	Warnings?: ToolWarning[];
}

export interface ToolWarning {
	Field: string;
	Type: string;
	Message: string;
}

export interface ToolInputField {
	Name: string;
	Label?: string;
	Type: string;
	IsRequired?: boolean;
	IsDynamicField?: boolean;
	IsIncompatible?: boolean;
	HelpText?: string;
	SubFields?: ToolInputField[];
}

export type LLMProvider = 'Gemini' | 'OpenAI' | 'VertexClaude';

export interface LLMConfig {
	Provider: LLMProvider;
	Model: string;
	Temperature: number;
	MaxTokens: number;
}

export interface BlobNode {
	Id: string;
	Kind: string;
	[key: string]: unknown;
}

export interface MetadataBlob {
	Root?: string;
	[nodeId: string]: string | BlobNode | undefined;
}

export interface AgentMetadata {
	_id: string;
	VersionId: string;
	Blob?: MetadataBlob;
	_created_at?: string;
	_modified_at?: string;
}

export interface CreateAgentPayload {
	Name: string;
	Description?: string;
	Category: string;
	Icon?: AgentIcon;
	SharedWith?: SharedWith[];
}

export interface UpdateAgentPayload {
	Name?: string;
	Description?: string;
	Icon?: AgentIcon;
	SharedWith?: SharedWith[];
}

export interface CreateVersionPayload {
	Name: string;
	VersionNumber?: string;
	Description?: string;
	ReleaseNotes?: string;
	Icon?: AgentIcon;
}

export interface UpdateVersionPayload {
	Name?: string;
	Description?: string;
	ReleaseNotes?: string;
	Icon?: AgentIcon;
}

export interface DeprecateVersionPayload {
	EndOfSupportDate?: string;
	DeprecationNotice?: string;
}

export interface UpdateMetadataPayload {
	Blob: MetadataBlob;
}

export interface AgentListResponse {
	Data: Agent[];
	Pagination?: {
		PageNumber: number;
		PageSize: number;
		TotalCount: number;
	};
}

export interface Assignee {
	_id: string;
	Name: string;
	Kind: string;
	Email?: string;
	ProfilePicture?: string;
}

export const AGENT_LIMITS = {
	NAME_MAX: 255,
	DESCRIPTION_MAX: 2000,
	RELEASE_NOTES_MAX: 5000,
	VERSION_NUMBER_MAX: 50,
	DEPRECATION_NOTICE_MAX: 2000,
	MAX_TOOLS: 5,
	MAX_OUTPUT_FIELDS: 10,
	MAX_OUTPUT_ITEMS: 10,
	MAX_TOKENS_UPPER: 65536,
	TEMPERATURE_MIN: 0,
	TEMPERATURE_MAX: 2,
	OUTPUT_KEY_MAX: 64,
} as const;
