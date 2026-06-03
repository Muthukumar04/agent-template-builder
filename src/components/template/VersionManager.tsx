/**
 * Version manager — list of versions with publish, deprecate, edit notes.
 * Restyled to Kissflow tokens.
 */

import { useState } from 'react';
import type { AgentVersion, VersionStatus, AgentIcon } from '../../types';
import { AGENT_LIMITS } from '../../types';
import { formatRelativeTime } from '../../utils/formatters';
import { Modal } from '../common/Modal';
import { Input } from '../common/Input';
import { Textarea } from '../common/Textarea';
import { Button } from '../common/Button';

interface VersionManagerProps {
	versions: AgentVersion[];
	selectedVersion: AgentVersion | null;
	agentIcon?: AgentIcon;
	onSelectVersion: (version: AgentVersion) => void;
	onCreateVersion: (payload: { Name: string; VersionNumber?: string; ReleaseNotes?: string }) => Promise<void>;
	onUpdateVersion: (versionId: string, patch: { Name?: string; Description?: string; ReleaseNotes?: string; Icon?: AgentIcon }) => Promise<void>;
	onPublish: (versionId: string) => Promise<void>;
	onDeprecate: (versionId: string, payload: { EndOfSupportDate?: string; DeprecationNotice?: string }) => Promise<void>;
}

function statusDot(status: VersionStatus): string {
	if (status === 'Published') return 'bg-kf-green-500';
	if (status === 'Deprecated') return 'bg-gray-400';
	return 'bg-kf-yellow-500';
}

function statusText(status: VersionStatus): string {
	if (status === 'Published') return 'text-kf-green-600';
	if (status === 'Deprecated') return 'text-gray-500';
	return 'text-kf-yellow-600';
}

export function VersionManager({
	versions,
	selectedVersion,
	onSelectVersion,
	onCreateVersion,
	onUpdateVersion,
	onPublish,
	onDeprecate,
}: VersionManagerProps) {
	const [createOpen, setCreateOpen] = useState(false);
	const [createName, setCreateName] = useState('');
	const [createVersionNumber, setCreateVersionNumber] = useState('');
	const [createReleaseNotes, setCreateReleaseNotes] = useState('');
	const [creating, setCreating] = useState(false);

	const [editingId, setEditingId] = useState<string | null>(null);
	const [editName, setEditName] = useState('');
	const [editReleaseNotes, setEditReleaseNotes] = useState('');

	const [deprecateOpen, setDeprecateOpen] = useState<AgentVersion | null>(null);
	const [deprecateNotice, setDeprecateNotice] = useState('');
	const [deprecateEnd, setDeprecateEnd] = useState('');
	const [deprecating, setDeprecating] = useState(false);

	const [publishingId, setPublishingId] = useState<string | null>(null);

	const handleCreate = async () => {
		if (!createName.trim()) return;
		setCreating(true);
		try {
			await onCreateVersion({
				Name: createName.trim(),
				VersionNumber: createVersionNumber.trim() || undefined,
				ReleaseNotes: createReleaseNotes.trim() || undefined,
			});
			setCreateOpen(false);
			setCreateName('');
			setCreateVersionNumber('');
			setCreateReleaseNotes('');
		} finally {
			setCreating(false);
		}
	};

	const beginEdit = (v: AgentVersion) => {
		setEditingId(v._id);
		setEditName(v.Name || '');
		setEditReleaseNotes(v.ReleaseNotes || '');
	};

	const saveEdit = async () => {
		if (!editingId) return;
		await onUpdateVersion(editingId, {
			Name: editName.trim() || undefined,
			ReleaseNotes: editReleaseNotes.trim() || undefined,
		});
		setEditingId(null);
	};

	const handlePublish = async (v: AgentVersion) => {
		setPublishingId(v._id);
		try {
			await onPublish(v._id);
		} finally {
			setPublishingId(null);
		}
	};

	const handleDeprecate = async () => {
		if (!deprecateOpen) return;
		setDeprecating(true);
		try {
			await onDeprecate(deprecateOpen._id, {
				DeprecationNotice: deprecateNotice.trim() || undefined,
				EndOfSupportDate: deprecateEnd || undefined,
			});
			setDeprecateOpen(null);
			setDeprecateNotice('');
			setDeprecateEnd('');
		} finally {
			setDeprecating(false);
		}
	};

	const sorted = [...versions].sort((a, b) => {
		const aT = a._created_at ? new Date(a._created_at).getTime() : 0;
		const bT = b._created_at ? new Date(b._created_at).getTime() : 0;
		return bT - aT;
	});

	return (
		<div className="flex flex-col gap-12">
			<div className="flex items-center justify-between">
				<div>
					<div className="smallplus600 text-gray-700">Versions</div>
					<p className="tiny text-gray-500 mt-2 tabular-nums">{sorted.length} total</p>
				</div>
				<button
					onClick={() => setCreateOpen(true)}
					className="small600 text-primary-600 hover:text-primary-700 px-8 py-4 rounded hover:bg-primary-100 inline-flex items-center gap-4 transition-colors"
				>
					<svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
						<path d="M12 5v14 M5 12h14" />
					</svg>
					New version
				</button>
			</div>

			<div className="flex flex-col gap-4">
				{sorted.map((v) => {
					const active = selectedVersion?._id === v._id;
					const isPrivate = v.Status === 'Private';
					return (
						<div
							key={v._id}
							onClick={() => onSelectVersion(v)}
							className={`relative pl-16 py-12 pr-12 rounded-lg cursor-pointer transition-colors ${
								active
									? 'bg-primary-100'
									: 'hover:bg-gray-100'
							}`}
						>
							{active && (
								<span className="absolute left-0 top-12 bottom-12 w-[3px] bg-primary-500 rounded-r" />
							)}
							<div className="flex items-center justify-between gap-8">
								<div className="flex items-center gap-8 min-w-0">
									<span className={`w-8 h-8 rounded-full flex-shrink-0 ${statusDot(v.Status)}`} />
									<span className="base600 text-gray-900 truncate">
										{v.VersionNumber || v.Name || 'Version'}
									</span>
								</div>
								<span className={`tiny600 uppercase tracking-wider flex-shrink-0 ${statusText(v.Status)}`}>
									{v.Status}
								</span>
							</div>
							<div className="flex items-center justify-between mt-6 ml-16">
								<span className="tiny text-gray-500">
									{formatRelativeTime(v._modified_at || v._created_at)}
								</span>
								<div className="flex items-center gap-4">
									{isPrivate && (
										<>
											<button
												onClick={(e) => {
													e.stopPropagation();
													handlePublish(v);
												}}
												disabled={publishingId === v._id}
												className="tiny600 uppercase tracking-wider text-primary-600 hover:text-primary-700 px-6 py-2 hover:bg-primary-200 rounded transition-colors disabled:opacity-50"
											>
												{publishingId === v._id ? 'Publishing…' : 'Publish'}
											</button>
											<button
												onClick={(e) => {
													e.stopPropagation();
													beginEdit(v);
												}}
												className="tiny600 text-gray-500 hover:text-gray-900 px-6 py-2 hover:bg-gray-200 rounded transition-colors"
											>
												Edit
											</button>
											<button
												onClick={(e) => {
													e.stopPropagation();
													setDeprecateOpen(v);
												}}
												className="tiny600 text-gray-500 hover:text-gray-900 px-6 py-2 hover:bg-gray-200 rounded transition-colors"
											>
												Deprecate
											</button>
										</>
									)}
								</div>
							</div>
							{v.ReleaseNotes && (
								<p className="small text-gray-700 mt-8 ml-16 line-clamp-2 border-l border-kf-border pl-8">
									{v.ReleaseNotes}
								</p>
							)}
							{v.Status === 'Deprecated' && v.DeprecationNotice && (
								<div className="mt-8 ml-16 small text-kf-yellow-600 bg-kf-yellow-100 border border-kf-yellow-300 rounded px-8 py-6">
									{v.DeprecationNotice}
								</div>
							)}
						</div>
					);
				})}
			</div>

			{/* Create version modal */}
			<Modal
				isOpen={createOpen}
				onClose={() => setCreateOpen(false)}
				title="Create new version"
				type="form"
				size="md"
				footer={
					<>
						<Button variant="secondary" onClick={() => setCreateOpen(false)}>
							Cancel
						</Button>
						<Button
							variant="primary"
							onClick={handleCreate}
							disabled={!createName.trim() || creating}
							loading={creating}
						>
							{creating ? 'Creating…' : 'Create version'}
						</Button>
					</>
				}
			>
				<div className="flex flex-col gap-16">
					<Input
						label="Version name"
						required
						value={createName}
						onChange={(e) => setCreateName(e.target.value)}
						placeholder="e.g., 2.0.0"
						maxLength={AGENT_LIMITS.NAME_MAX}
						autoFocus
					/>
					<Input
						label="Version number"
						value={createVersionNumber}
						onChange={(e) => setCreateVersionNumber(e.target.value)}
						placeholder="Defaults to version name"
						maxLength={AGENT_LIMITS.VERSION_NUMBER_MAX}
					/>
					<Textarea
						label="Release notes"
						value={createReleaseNotes}
						onChange={(e) => setCreateReleaseNotes(e.target.value)}
						placeholder="What changed in this version?"
						rows={3}
						maxLength={AGENT_LIMITS.RELEASE_NOTES_MAX}
					/>
					<p className="tiny text-gray-500">
						New versions are created as <strong>Private</strong> and clone the metadata from the currently published version. You can edit metadata before publishing.
					</p>
				</div>
			</Modal>

			{/* Edit version modal */}
			<Modal
				isOpen={!!editingId}
				onClose={() => setEditingId(null)}
				title="Edit version notes"
				type="form"
				size="md"
				footer={
					<>
						<Button variant="secondary" onClick={() => setEditingId(null)}>Cancel</Button>
						<Button variant="primary" onClick={saveEdit}>Save changes</Button>
					</>
				}
			>
				<div className="flex flex-col gap-16">
					<Input
						label="Version name"
						value={editName}
						onChange={(e) => setEditName(e.target.value)}
						maxLength={AGENT_LIMITS.NAME_MAX}
					/>
					<Textarea
						label="Release notes"
						value={editReleaseNotes}
						onChange={(e) => setEditReleaseNotes(e.target.value)}
						rows={4}
						maxLength={AGENT_LIMITS.RELEASE_NOTES_MAX}
					/>
				</div>
			</Modal>

			{/* Deprecate modal */}
			<Modal
				isOpen={!!deprecateOpen}
				onClose={() => setDeprecateOpen(null)}
				title={`Deprecate ${deprecateOpen?.VersionNumber || deprecateOpen?.Name || 'version'}`}
				type="form"
				size="md"
				footer={
					<>
						<Button variant="secondary" onClick={() => setDeprecateOpen(null)}>Cancel</Button>
						<Button
							variant="error"
							onClick={handleDeprecate}
							disabled={deprecating}
							loading={deprecating}
						>
							{deprecating ? 'Deprecating…' : 'Deprecate version'}
						</Button>
					</>
				}
			>
				<div className="flex flex-col gap-16">
					<p className="base text-gray-900">
						Deprecated versions remain usable by existing flows but can no longer be picked for new instances. This cannot be undone.
					</p>
					<Textarea
						label="Deprecation notice"
						value={deprecateNotice}
						onChange={(e) => setDeprecateNotice(e.target.value)}
						placeholder="Tell customers why this version is being deprecated and what to upgrade to."
						rows={3}
						maxLength={AGENT_LIMITS.DEPRECATION_NOTICE_MAX}
					/>
					<div>
						<label className="smallplus600 text-gray-700 mb-4 block">
							End of support date (optional)
						</label>
						<input
							type="date"
							value={deprecateEnd}
							onChange={(e) => setDeprecateEnd(e.target.value)}
							className="w-full h-36 px-12 bg-white border border-kf-border rounded text-13 text-gray-900 focus:outline-none focus:border-primary-500 transition-colors"
						/>
					</div>
				</div>
			</Modal>
		</div>
	);
}
