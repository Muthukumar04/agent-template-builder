/**
 * Tabbed metadata editor — composes System Prompt, LLM Config, Tools, Output Fields.
 * Restyled with Kissflow Tabs primitive + tokens.
 */

import { useState, useEffect, useMemo } from 'react';
import type {
	AgentMetadata,
	LLMConfig,
	ToolDefinition,
	OutputField,
	MetadataBlob,
	UpdateMetadataPayload,
	VersionStatus,
} from '../../types';
import {
	getSystemPrompt,
	setSystemPrompt,
	getLLMConfig,
	setLLMConfig,
	getTools,
	setTools,
	getOutputFields,
	setOutputFields,
} from '../../utils/blob';
import { SystemPromptEditor } from './SystemPromptEditor';
import { LLMConfigEditor } from './LLMConfigEditor';
import { ToolsEditor } from './ToolsEditor';
import { OutputFieldsEditor } from './OutputFieldsEditor';
import { LoadingOverlay } from '../common/Spinner';
import { Button } from '../common/Button';
import { Tabs } from '../common/Tabs';
import { storage } from '../../utils/storage';

type TabId = 'prompt' | 'llm' | 'tools' | 'output';

const TABS: { id: TabId; label: string }[] = [
	{ id: 'prompt', label: 'System Prompt' },
	{ id: 'llm', label: 'LLM Config' },
	{ id: 'tools', label: 'Tools' },
	{ id: 'output', label: 'Output Fields' },
];

interface MetadataEditorProps {
	metadata: AgentMetadata | null;
	loading: boolean;
	versionStatus?: VersionStatus;
	onSave: (payload: UpdateMetadataPayload) => Promise<void>;
}

export function MetadataEditor({ metadata, loading, versionStatus, onSave }: MetadataEditorProps) {
	const readOnly = versionStatus === 'Published' || versionStatus === 'Deprecated';

	const initialBlob = metadata?.Blob || {};
	const [blob, setBlob] = useState<MetadataBlob>(initialBlob);
	const [activeTab, setActiveTab] = useState<TabId>(() => {
		const stored = storage.getActiveTab();
		return (TABS.find((t) => t.id === stored)?.id || 'prompt') as TabId;
	});
	const [saving, setSaving] = useState(false);
	const [savedFlash, setSavedFlash] = useState(false);

	useEffect(() => {
		if (metadata) setBlob(metadata.Blob || {});
	}, [metadata]);

	useEffect(() => {
		storage.setActiveTab(activeTab);
	}, [activeTab]);

	const initialSnapshot = useMemo(
		() => JSON.stringify(initialBlob),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[metadata?._id, metadata?._modified_at],
	);
	const currentSnapshot = JSON.stringify(blob);
	const dirty = currentSnapshot !== initialSnapshot;

	const sectionDirty = useMemo(() => {
		const before = metadata?.Blob || {};
		return {
			prompt: getSystemPrompt(before) !== getSystemPrompt(blob),
			llm: JSON.stringify(getLLMConfig(before)) !== JSON.stringify(getLLMConfig(blob)),
			tools: JSON.stringify(getTools(before)) !== JSON.stringify(getTools(blob)),
			output: JSON.stringify(getOutputFields(before)) !== JSON.stringify(getOutputFields(blob)),
		};
	}, [blob, metadata]);

	const handleSave = async () => {
		setSaving(true);
		try {
			await onSave({ Blob: blob });
			setSavedFlash(true);
			setTimeout(() => setSavedFlash(false), 1200);
		} finally {
			setSaving(false);
		}
	};

	const handleDiscard = () => {
		setBlob(metadata?.Blob || {});
	};

	const promptValue = getSystemPrompt(blob);
	const llmValue = getLLMConfig(blob);
	const toolsValue = getTools(blob);
	const outputValue = getOutputFields(blob);

	if (loading && !metadata) {
		return (
			<div className="bg-white rounded-xl shadow-4dp">
				<LoadingOverlay message="Loading metadata…" />
			</div>
		);
	}
	if (!metadata) {
		return (
			<div className="bg-white rounded-xl shadow-4dp p-32 text-center small text-gray-500">
				No metadata available.
			</div>
		);
	}

	const tabItems = TABS.map((tab) => ({
		id: tab.id,
		label: (
			<span className="inline-flex items-center gap-6">
				{tab.label}
				{sectionDirty[tab.id] && !readOnly && (
					<span className="w-6 h-6 rounded-full bg-primary-500" />
				)}
			</span>
		),
	}));

	return (
		<div className="bg-white rounded-xl shadow-4dp overflow-hidden">
			{readOnly && (
				<div className="px-20 py-8 bg-kf-yellow-100 border-b border-kf-yellow-300 flex items-center gap-8">
					<svg className="w-16 h-16 text-kf-yellow-600 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
						<path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
					</svg>
					<span className="small text-kf-yellow-600">
						This version is <strong>{versionStatus}</strong> and read-only. Create a new version to make changes.
					</span>
				</div>
			)}

			<div className="flex items-center justify-between gap-12 px-20 pt-12">
				<Tabs
					items={tabItems}
					activeId={activeTab}
					onChange={(id) => setActiveTab(id as TabId)}
					className="flex-1"
				/>
				<div className="flex items-center gap-8 pb-12">
					{dirty && !readOnly && (
						<Button variant="ghost" size="sm" onClick={handleDiscard} disabled={saving}>
							Discard
						</Button>
					)}
					{!readOnly && (
						<Button
							variant="primary"
							size="sm"
							onClick={handleSave}
							disabled={!dirty || saving}
							loading={saving}
						>
							{savedFlash ? 'Saved ✓' : saving ? 'Saving…' : 'Save changes'}
						</Button>
					)}
				</div>
			</div>

			<div className="p-24 min-h-[440px]">
				<div style={{ display: activeTab === 'prompt' ? 'block' : 'none' }}>
					<SystemPromptEditor
						value={promptValue}
						onChange={(next) => setBlob((b) => setSystemPrompt(b, next))}
						readOnly={readOnly}
					/>
				</div>
				<div style={{ display: activeTab === 'llm' ? 'block' : 'none' }}>
					<LLMConfigEditor
						value={llmValue}
						onChange={(next: LLMConfig) => setBlob((b) => setLLMConfig(b, next))}
						readOnly={readOnly}
					/>
				</div>
				<div style={{ display: activeTab === 'tools' ? 'block' : 'none' }}>
					<ToolsEditor
						tools={toolsValue}
						onChange={(next: ToolDefinition[]) => setBlob((b) => setTools(b, next))}
						readOnly={readOnly}
					/>
				</div>
				<div style={{ display: activeTab === 'output' ? 'block' : 'none' }}>
					<OutputFieldsEditor
						fields={outputValue}
						onChange={(next: OutputField[]) => setBlob((b) => setOutputFields(b, next))}
						readOnly={readOnly}
					/>
				</div>
			</div>
		</div>
	);
}
