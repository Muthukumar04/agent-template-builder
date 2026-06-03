/**
 * Metadata Blob graph helpers.
 *
 * The Blob is a node-keyed graph:
 *   - Blob.Root points to the root Agent node id
 *   - Agent node holds SystemPrompt + relation arrays (Agent::LLMConfig, Agent::AgentResponse, Agent::Tool)
 *   - Each child node back-references the parent (e.g. LLMConfig.Agent = root id)
 *
 * All mutators preserve the entire blob structure and only touch the nodes they own.
 */

import type {
	MetadataBlob,
	BlobNode,
	LLMConfig,
	ToolDefinition,
	OutputField,
	DataType,
} from '../types';
import { generateUniqueKey } from './validation';
import { RESERVED_OUTPUT_KEYS } from '../config';

function newId(prefix: string): string {
	const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
	let result = prefix;
	for (let i = 0; i < 10; i++) {
		result += chars.charAt(Math.floor(Math.random() * chars.length));
	}
	return result;
}

function getRootNode(blob: MetadataBlob | undefined): BlobNode | null {
	if (!blob?.Root) return null;
	const node = blob[blob.Root];
	if (node && typeof node === 'object') return node as BlobNode;
	return null;
}

function getNode(blob: MetadataBlob | undefined, id: string): BlobNode | null {
	if (!blob) return null;
	const node = blob[id];
	if (node && typeof node === 'object') return node as BlobNode;
	return null;
}

// ---- System Prompt -----------------------------------------------------------

export function getSystemPrompt(blob: MetadataBlob | undefined): string {
	const root = getRootNode(blob);
	return (root?.SystemPrompt as string) || '';
}

export function setSystemPrompt(blob: MetadataBlob, prompt: string): MetadataBlob {
	if (!blob.Root) return blob;
	const root = getRootNode(blob);
	if (!root) return blob;
	return {
		...blob,
		[blob.Root]: { ...root, SystemPrompt: prompt },
	};
}

// ---- LLM Config --------------------------------------------------------------

export function getLLMConfig(blob: MetadataBlob | undefined): LLMConfig {
	const root = getRootNode(blob);
	const ids = (root?.['Agent::LLMConfig'] as string[]) || [];
	const node = ids[0] ? getNode(blob, ids[0]) : null;
	return {
		Provider: ((node?.Provider as 'Gemini' | 'OpenAI' | 'VertexClaude') || 'Gemini'),
		Model: (node?.Model as string) || 'gemini-2.5-flash',
		Temperature: (node?.Temperature as number) ?? 0.7,
		MaxTokens: (node?.MaxTokens as number) ?? 2048,
	};
}

export function setLLMConfig(blob: MetadataBlob, config: LLMConfig): MetadataBlob {
	const root = getRootNode(blob);
	if (!root || !blob.Root) return blob;
	const ids = (root['Agent::LLMConfig'] as string[]) || [];
	const llmId = ids[0];
	if (!llmId) return blob;
	const existing = getNode(blob, llmId) || { Id: llmId, Kind: 'LLMConfig', Agent: blob.Root };
	return {
		...blob,
		[llmId]: {
			...existing,
			Id: llmId,
			Kind: 'LLMConfig',
			Agent: blob.Root,
			Provider: config.Provider,
			Model: config.Model,
			Temperature: config.Temperature,
			MaxTokens: config.MaxTokens,
		},
	};
}

// ---- Tools -------------------------------------------------------------------

export function getTools(blob: MetadataBlob | undefined): ToolDefinition[] {
	if (!blob) return [];
	const root = getRootNode(blob);
	const toolIds = (root?.['Agent::Tool'] as string[]) || [];
	return toolIds
		.map<ToolDefinition | null>((toolId) => {
			const toolNode = getNode(blob, toolId);
			if (!toolNode) return null;
			const metaIds = (toolNode['Tool::ToolMeta'] as string[]) || [];
			const metaNode = metaIds[0] ? getNode(blob, metaIds[0]) : null;
			return {
				ToolId: (toolNode.Id as string) || toolId,
				ToolName: (toolNode.Name as string) || '',
				ToolType: ((toolNode.Type as string) || 'Connector') as 'Connector',
				IsMandatory: (toolNode.IsMandatory as boolean) ?? false,
				ConnectorId: metaNode?.ConnectorId as string | undefined,
				ConnectorName: metaNode?.ConnectorName as string | undefined,
				ConnectorVersion: metaNode?.ConnectorVersion as string | undefined,
				ActionId: metaNode?.ActionId as string | undefined,
				ActionName: metaNode?.ActionName as string | undefined,
				ActionDescription: metaNode?.ActionDescription as string | undefined,
				HasDynamicFields: metaNode?.HasDynamicFields as boolean | undefined,
				InputSchema: metaNode?.InputSchema as ToolDefinition['InputSchema'],
				Warnings: metaNode?.Warnings as ToolDefinition['Warnings'],
			};
		})
		.filter((t): t is ToolDefinition => t !== null);
}

export function setTools(blob: MetadataBlob, tools: ToolDefinition[]): MetadataBlob {
	const root = getRootNode(blob);
	if (!root || !blob.Root) return blob;

	const oldToolIds = (root['Agent::Tool'] as string[]) || [];
	const next: MetadataBlob = { ...blob };

	// Remove old Tool + ToolMeta nodes
	oldToolIds.forEach((toolId) => {
		const toolNode = getNode(next, toolId);
		if (toolNode) {
			const metaIds = (toolNode['Tool::ToolMeta'] as string[]) || [];
			metaIds.forEach((metaId) => delete next[metaId]);
		}
		delete next[toolId];
	});

	const newToolIds: string[] = [];
	tools.forEach((tool) => {
		const toolId = tool.ToolId && tool.ToolId.startsWith('Tl') ? tool.ToolId : newId('Tl');
		const metaId = newId('Tm');
		newToolIds.push(toolId);

		const toolNode: BlobNode = {
			Id: toolId,
			Kind: 'Tool',
			Agent: blob.Root as string,
			Name: tool.ToolName,
			Type: tool.ToolType || 'Connector',
			IsMandatory: tool.IsMandatory ?? false,
			'Tool::ToolMeta': [metaId],
		};

		const metaNode: BlobNode = {
			Id: metaId,
			Kind: 'ToolMeta',
			Tool: toolId,
			ConnectorId: tool.ConnectorId || '',
			ConnectorName: tool.ConnectorName || '',
			ConnectorVersion: tool.ConnectorVersion || '',
			ActionId: tool.ActionId || '',
			ActionName: tool.ActionName || '',
		};
		if (tool.ActionDescription) metaNode.ActionDescription = tool.ActionDescription;

		next[toolId] = toolNode;
		next[metaId] = metaNode;
	});

	next[blob.Root] = { ...root, 'Agent::Tool': newToolIds };
	return next;
}

// ---- Output Fields (ResponseField) ------------------------------------------

function getAgentResponseId(blob: MetadataBlob | undefined): string | null {
	const root = getRootNode(blob);
	const ids = (root?.['Agent::AgentResponse'] as string[]) || [];
	return ids[0] || null;
}

export function getOutputFields(blob: MetadataBlob | undefined): OutputField[] {
	if (!blob) return [];
	const arId = getAgentResponseId(blob);
	if (!arId) return [];
	const arNode = getNode(blob, arId);
	const fieldIds = (arNode?.['AgentResponse::ResponseField'] as string[]) || [];
	return fieldIds
		.map<OutputField | null>((fieldId) => {
			const node = getNode(blob, fieldId);
			if (!node) return null;
			return {
				Key: (node.Key as string) || '',
				Name: (node.Name as string) || '',
				DataType: ((node.DataType as DataType) || 'string'),
				Description: (node.Description as string) || '',
			};
		})
		.filter((f): f is OutputField => f !== null);
}

export function setOutputFields(blob: MetadataBlob, fields: OutputField[]): MetadataBlob {
	const arId = getAgentResponseId(blob);
	if (!arId) return blob;
	const arNode = getNode(blob, arId);
	if (!arNode) return blob;

	const next: MetadataBlob = { ...blob };
	const oldIds = (arNode['AgentResponse::ResponseField'] as string[]) || [];
	oldIds.forEach((id) => delete next[id]);

	const newIds: string[] = [];
	const usedKeys: string[] = [];
	const reserved = new Set(RESERVED_OUTPUT_KEYS);
	fields.forEach((field) => {
		const id = newId('Rf');
		newIds.push(id);
		const key = generateUniqueKey(field.Name || 'field', usedKeys, reserved);
		usedKeys.push(key);
		const node: BlobNode = {
			Id: id,
			Kind: 'ResponseField',
			AgentResponse: arId,
			Key: key,
			Name: field.Name,
			DataType: field.DataType || 'string',
		};
		if (field.Description) node.Description = field.Description;
		next[id] = node;
	});

	next[arId] = { ...arNode, 'AgentResponse::ResponseField': newIds };
	return next;
}
