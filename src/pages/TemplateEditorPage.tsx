/**
 * Template editor page — mirrors Kissflow's FlowContainer pattern
 * (kf-xg-frontend/widgets/web/src/layouts/flowcontainer): header with
 * icon + breadcrumb + title + actions, then a 2-col body (left identity
 * + version manager, right metadata editor).
 */

import { useState, useEffect, useCallback } from 'react';
import { useAgents } from '../hooks/useAgents';
import type {
	Agent,
	UpdateAgentPayload,
	UpdateMetadataPayload,
	AgentVersion,
	AgentIcon,
	SharedWith,
} from '../types';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { Spinner } from '../components/common/Spinner';
import { Button } from '../components/common/Button';
import { AgentIconTile } from '../components/template/AgentIconTile';
import { TemplateForm } from '../components/template/TemplateForm';
import { MetadataEditor } from '../components/template/MetadataEditor';
import { VersionManager } from '../components/template/VersionManager';
import { SharedWithEditor } from '../components/template/SharedWithEditor';
import { getSystemPrompt, getOutputFields, getTools } from '../utils/blob';

interface TemplateEditorPageProps {
	agentId: string;
	onBack: () => void;
	onSuccess: (msg: string) => void;
	onError: (msg: string) => void;
}

export function TemplateEditorPage({
	agentId,
	onBack,
	onSuccess,
	onError,
}: TemplateEditorPageProps) {
	const {
		selectedAgent,
		versions,
		selectedVersion,
		metadata,
		loading,
		fetchAgent,
		updateAgent,
		fetchVersions,
		fetchVersion,
		fetchMetadata,
		createVersion,
		updateVersion,
		publishVersion,
		deprecateVersion,
		updateMetadata,
		setSelectedVersion,
		clearSelection,
	} = useAgents();

	const [editIdentityOpen, setEditIdentityOpen] = useState(false);
	const [confirmPublishOpen, setConfirmPublishOpen] = useState(false);

	useEffect(() => {
		(async () => {
			const agent = await fetchAgent(agentId);
			if (!agent) {
				onError('Failed to load template');
				onBack();
				return;
			}
			const versionsList = await fetchVersions(agent._id);
			const targetVersionId =
				(agent as Agent).DraftVersionId ||
				agent.CurrentVersion?._id ||
				versionsList[0]?._id;
			if (targetVersionId) {
				const v = await fetchVersion(agent._id, targetVersionId);
				if (v) await fetchMetadata(agent._id, v._id);
			}
		})();
		return () => {
			clearSelection();
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [agentId]);

	const handleSelectVersion = useCallback(
		async (version: AgentVersion) => {
			if (!selectedAgent) return;
			setSelectedVersion(version);
			await fetchMetadata(selectedAgent._id, version._id);
		},
		[selectedAgent, fetchMetadata, setSelectedVersion],
	);

	const handleUpdateIdentity = useCallback(
		async (payload: UpdateAgentPayload) => {
			if (!selectedAgent) return;
			try {
				await updateAgent(selectedAgent._id, payload);
				onSuccess('Template updated');
				setEditIdentityOpen(false);
			} catch (err) {
				onError(err instanceof Error ? err.message : 'Failed to update template');
			}
		},
		[selectedAgent, updateAgent, onSuccess, onError],
	);

	const handleSharedWithChange = useCallback(
		async (next: SharedWith[]) => {
			if (!selectedAgent) return;
			try {
				await updateAgent(selectedAgent._id, { SharedWith: next });
			} catch (err) {
				onError(err instanceof Error ? err.message : 'Failed to update sharing');
			}
		},
		[selectedAgent, updateAgent, onError],
	);

	const handleMetadataSave = useCallback(
		async (payload: UpdateMetadataPayload) => {
			if (!selectedAgent || !selectedVersion) return;
			try {
				await updateMetadata(selectedAgent._id, selectedVersion._id, payload);
				onSuccess('Metadata saved');
			} catch (err) {
				onError(err instanceof Error ? err.message : 'Failed to save metadata');
				throw err;
			}
		},
		[selectedAgent, selectedVersion, updateMetadata, onSuccess, onError],
	);

	const handleCreateVersion = useCallback(
		async (payload: { Name: string; VersionNumber?: string; ReleaseNotes?: string }) => {
			if (!selectedAgent) return;
			try {
				await createVersion(selectedAgent._id, payload);
				onSuccess(`Version "${payload.Name}" created`);
			} catch (err) {
				onError(err instanceof Error ? err.message : 'Failed to create version');
				throw err;
			}
		},
		[selectedAgent, createVersion, onSuccess, onError],
	);

	const handleUpdateVersion = useCallback(
		async (versionId: string, patch: { Name?: string; Description?: string; ReleaseNotes?: string; Icon?: AgentIcon }) => {
			if (!selectedAgent) return;
			try {
				await updateVersion(selectedAgent._id, versionId, patch);
				onSuccess('Version updated');
			} catch (err) {
				onError(err instanceof Error ? err.message : 'Failed to update version');
			}
		},
		[selectedAgent, updateVersion, onSuccess, onError],
	);

	const handlePublishVersion = useCallback(
		async (versionId: string) => {
			if (!selectedAgent) return;
			const blob = metadata?.Blob;
			const prompt = getSystemPrompt(blob).trim();
			if (!prompt) {
				onError('System Prompt cannot be empty. Add instructions before publishing.');
				return;
			}
			try {
				await publishVersion(selectedAgent._id, versionId);
				onSuccess('Version published');
				setConfirmPublishOpen(false);
			} catch (err) {
				onError(err instanceof Error ? err.message : 'Failed to publish version');
			}
		},
		[selectedAgent, metadata, publishVersion, onSuccess, onError],
	);

	const handleDeprecateVersion = useCallback(
		async (versionId: string, payload: { EndOfSupportDate?: string; DeprecationNotice?: string }) => {
			if (!selectedAgent) return;
			try {
				await deprecateVersion(selectedAgent._id, versionId, payload);
				onSuccess('Version deprecated');
			} catch (err) {
				onError(err instanceof Error ? err.message : 'Failed to deprecate version');
			}
		},
		[selectedAgent, deprecateVersion, onSuccess, onError],
	);

	if (!selectedAgent) {
		return (
			<div className="flex justify-center py-72">
				<Spinner size="lg" />
			</div>
		);
	}

	const canPublish = selectedVersion?.Status === 'Private' && !!metadata;

	return (
		<div className="h-full overflow-auto bg-surface">
			{/* FlowContainer-style header */}
			<div className="bg-white border-b border-kf-border">
				<div className="px-24 py-16 mx-auto max-w-[1600px] flex items-center justify-between gap-16">
					<div className="flex items-center gap-12 min-w-0">
						<button
							onClick={onBack}
							className="w-28 h-28 rounded inline-flex items-center justify-center text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors flex-shrink-0"
							title="Back to templates"
						>
							<svg className="w-16 h-16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
								<path d="M15 19l-7-7 7-7" />
							</svg>
						</button>
						<button onClick={onBack} className="small text-gray-500 hover:text-gray-900 transition-colors">
							Templates
						</button>
						<span className="text-gray-400">/</span>
						<AgentIconTile icon={selectedAgent.Icon} size="md" />
						<div className="min-w-0">
							<div className="flex items-center gap-8">
								<h1 className="h5600 truncate">{selectedAgent.Name}</h1>
								<Badge variant={selectedAgent.Status === 'Published' ? 'success' : 'warning'}>
									{selectedAgent.Status}
								</Badge>
							</div>
							{selectedAgent.Description && (
								<p className="small mt-2 truncate">{selectedAgent.Description}</p>
							)}
						</div>
					</div>

					<div className="flex items-center gap-8 flex-shrink-0">
						{selectedVersion?.Status === 'Private' && (
							<Button
								variant="primary"
								onClick={() => setConfirmPublishOpen(true)}
								disabled={!canPublish}
								icon={
									<svg className="w-14 h-14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
										<path d="M5 12l5 5L20 7" />
									</svg>
								}
							>
								Publish version
							</Button>
						)}
					</div>
				</div>
			</div>

			{/* Body grid */}
			<div className="px-24 py-24 mx-auto max-w-[1600px] grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-24">
				<aside className="space-y-16 lg:sticky lg:top-24 self-start">
					<div className="bg-white rounded-xl shadow-4dp p-20 flex flex-col gap-16">
						<div className="flex items-start gap-12">
							<AgentIconTile icon={selectedAgent.Icon} size="xl" />
							<div className="flex-1 min-w-0">
								<h2 className="h6600 truncate">{selectedAgent.Name}</h2>
								<p className="tiny text-gray-500 mt-2 uppercase tracking-wider">
									{selectedAgent.Category}
								</p>
							</div>
							<button
								onClick={() => setEditIdentityOpen(true)}
								className="w-28 h-28 rounded inline-flex items-center justify-center text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors flex-shrink-0"
								title="Edit identity"
							>
								<svg className="w-16 h-16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
									<path d="M12 20h9 M16.5 3.5a2.121 2.121 0 113 3L7 19l-4 1 1-4 12.5-12.5z" />
								</svg>
							</button>
						</div>

						{selectedAgent.Description && (
							<p className="small text-gray-700">{selectedAgent.Description}</p>
						)}

						<div className="border-t border-kf-border pt-16">
							<SharedWithEditor
								value={selectedAgent.SharedWith || []}
								onChange={handleSharedWithChange}
							/>
						</div>
					</div>

					<div className="bg-white rounded-xl shadow-4dp p-20">
						<VersionManager
							versions={versions}
							selectedVersion={selectedVersion}
							agentIcon={selectedAgent.Icon}
							onSelectVersion={handleSelectVersion}
							onCreateVersion={handleCreateVersion}
							onUpdateVersion={handleUpdateVersion}
							onPublish={handlePublishVersion}
							onDeprecate={handleDeprecateVersion}
						/>
					</div>
				</aside>

				<section>
					<MetadataEditor
						metadata={metadata}
						loading={loading}
						versionStatus={selectedVersion?.Status}
						onSave={handleMetadataSave}
					/>
				</section>
			</div>

			<Modal
				isOpen={editIdentityOpen}
				onClose={() => setEditIdentityOpen(false)}
				title="Edit agent template"
				type="form"
				size="md"
			>
				<TemplateForm
					mode="edit"
					agent={selectedAgent}
					onSubmit={handleUpdateIdentity}
					onCancel={() => setEditIdentityOpen(false)}
				/>
			</Modal>

			<Modal
				isOpen={confirmPublishOpen}
				onClose={() => setConfirmPublishOpen(false)}
				title="Publish this version?"
				size="md"
				footer={
					<>
						<Button variant="secondary" onClick={() => setConfirmPublishOpen(false)}>
							Cancel
						</Button>
						<Button
							variant="primary"
							onClick={() => selectedVersion && handlePublishVersion(selectedVersion._id)}
						>
							Publish version
						</Button>
					</>
				}
			>
				<div className="flex flex-col gap-12">
					<p className="base text-gray-900">
						Publishing makes{' '}
						<strong>{selectedVersion?.VersionNumber || selectedVersion?.Name}</strong> available to customers configuring instances on their flows.
					</p>
					<div className="p-12 bg-kf-yellow-100 border border-kf-yellow-300 rounded">
						<p className="small text-kf-yellow-600">
							<strong>Note:</strong> Once published, metadata becomes read-only. To make further changes you'll need to create a new version.
						</p>
					</div>
				</div>
			</Modal>
		</div>
	);
}
