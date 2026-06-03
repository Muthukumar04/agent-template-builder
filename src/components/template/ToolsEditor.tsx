/**
 * Tools editor — list of tool cards (max 5), with picker modal.
 * Restyled to Kissflow tokens.
 */

import { useState } from 'react';
import type { ToolDefinition } from '../../types';
import { AGENT_LIMITS } from '../../types';
import { ENDPOINTS } from '../../config';
import { Button } from '../common/Button';
import { ToolPickerModal } from './ToolPickerModal';

interface ToolsEditorProps {
	tools: ToolDefinition[];
	onChange: (tools: ToolDefinition[]) => void;
	readOnly?: boolean;
}

function ConnectorLogo({
	connectorId,
	version,
	connectorName,
}: {
	connectorId?: string;
	version?: string;
	connectorName?: string;
}) {
	const [errored, setErrored] = useState(false);
	const letter = (connectorName || '?').charAt(0).toUpperCase();
	const showLogo = !!connectorId && !!version && !errored;
	return (
		<div className="relative w-40 h-40 rounded-lg bg-white border border-kf-border flex items-center justify-center flex-shrink-0 overflow-hidden">
			{showLogo ? (
				<img
					src={ENDPOINTS.connectorLogo(connectorId!, version!)}
					alt={connectorName || ''}
					className="w-24 h-24 object-contain"
					onError={() => setErrored(true)}
				/>
			) : (
				<span className="text-primary-600 base600">{letter}</span>
			)}
		</div>
	);
}

export function ToolsEditor({ tools, onChange, readOnly }: ToolsEditorProps) {
	const [pickerOpen, setPickerOpen] = useState(false);
	const atLimit = tools.length >= AGENT_LIMITS.MAX_TOOLS;
	const excludeKeys = tools
		.filter((t) => t.ConnectorId && t.ActionId)
		.map((t) => `${t.ConnectorId}::${t.ActionId}`);

	const handleAdd = (
		connector: { _id: string; Name?: string; VersionName?: string },
		action: { _id: string; Name: string; Description?: string },
	) => {
		const next: ToolDefinition = {
			ToolName: action.Name,
			ToolType: 'Connector',
			IsMandatory: false,
			ConnectorId: connector._id,
			ConnectorName: connector.Name,
			ConnectorVersion: connector.VersionName || '1.0.0',
			ActionId: action._id,
			ActionName: action.Name,
			ActionDescription: action.Description,
		};
		onChange([...tools, next]);
		setPickerOpen(false);
	};

	const updateTool = (idx: number, patch: Partial<ToolDefinition>) => {
		onChange(tools.map((t, i) => (i === idx ? { ...t, ...patch } : t)));
	};

	const removeTool = (idx: number) => {
		onChange(tools.filter((_, i) => i !== idx));
	};

	return (
		<div className="flex flex-col gap-16">
			<div className="flex items-start justify-between">
				<div>
					<h3 className="h6600">Tools</h3>
					<p className="small mt-4">
						Connect to up to {AGENT_LIMITS.MAX_TOOLS} actions the agent can invoke.
					</p>
				</div>
				<div className="flex items-baseline gap-2 small tabular-nums">
					<span className="font-semibold text-gray-900">{tools.length}</span>
					<span className="text-gray-500">/ {AGENT_LIMITS.MAX_TOOLS}</span>
				</div>
			</div>

			{tools.length === 0 ? (
				<div className="text-center py-48 px-24 border border-dashed border-kf-border rounded-lg bg-gray-100">
					<div className="w-48 h-48 mx-auto rounded-lg bg-white border border-kf-border flex items-center justify-center mb-12 shadow-4dp">
						<svg
							className="w-24 h-24 text-primary-500"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth={1.5}
							strokeLinecap="round"
							strokeLinejoin="round"
						>
							<path d="M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1 .1-1.4z" />
						</svg>
					</div>
					<div className="base600 text-gray-900">No tools connected</div>
					<p className="small mt-6 max-w-[280px] mx-auto">
						Add a tool to let the agent take real actions in connected systems.
					</p>
					{!readOnly && (
						<div className="mt-16 flex justify-center">
							<Button variant="secondary" onClick={() => setPickerOpen(true)}>
								Add a tool
							</Button>
						</div>
					)}
				</div>
			) : (
				<div className="flex flex-col gap-8">
					{tools.map((tool, idx) => {
						const hasWarnings = tool.HasDynamicFields || (tool.Warnings && tool.Warnings.length > 0);
						const incompat = tool.InputSchema?.filter((f) => f.IsIncompatible) || [];
						return (
							<div
								key={tool.ToolId || `${tool.ConnectorId}-${tool.ActionId}-${idx}`}
								className={`relative bg-white border rounded-lg p-16 flex items-start gap-12 transition-colors hover:border-gray-500 ${
									tool.IsMandatory
										? 'border-primary-300 shadow-[inset_3px_0_0_var(--kf-color-primary-500)]'
										: 'border-kf-border'
								}`}
							>
								<ConnectorLogo
									connectorId={tool.ConnectorId}
									version={tool.ConnectorVersion}
									connectorName={tool.ConnectorName}
								/>

								<div className="flex-1 min-w-0 flex flex-col gap-8">
									<div className="flex items-center gap-8 flex-wrap">
										<span className="tiny600 text-gray-500 uppercase tracking-wider">
											{tool.ConnectorName}
										</span>
										{tool.IsMandatory && (
											<span className="tiny600 text-primary-700 bg-primary-100 border border-primary-300 rounded-pill px-6 py-2">
												Mandatory
											</span>
										)}
									</div>
									<div className="baseplus600 text-gray-900">
										{tool.ActionName}
									</div>
									{tool.ActionDescription && (
										<p className="small text-gray-700 ellipsis2">
											{tool.ActionDescription}
										</p>
									)}

									<div>
										<label className="smallplus600 text-gray-700 mb-4 block">
											Tool name (used in prompts)
										</label>
										<input
											type="text"
											value={tool.ToolName}
											readOnly={readOnly}
											onChange={(e) => updateTool(idx, { ToolName: e.target.value })}
											className="w-full h-32 px-12 bg-white border border-kf-border rounded text-13 text-gray-900 focus:outline-none focus:border-primary-500 transition-colors"
										/>
									</div>

									<div className="flex items-center gap-12 mt-4">
										<button
											type="button"
											role="switch"
											aria-checked={!!tool.IsMandatory}
											disabled={readOnly}
											onClick={() => updateTool(idx, { IsMandatory: !tool.IsMandatory })}
											className={`relative inline-flex h-20 w-[36px] flex-shrink-0 rounded-full transition-colors duration-200 ${
												tool.IsMandatory ? 'bg-primary-500' : 'bg-gray-400'
											} disabled:cursor-not-allowed disabled:opacity-50`}
										>
											<span
												className={`pointer-events-none inline-block h-16 w-16 transform rounded-full bg-white transition duration-200 mt-2 ${
													tool.IsMandatory ? 'translate-x-[18px]' : 'translate-x-[2px]'
												}`}
											/>
										</button>
										<div className="small text-gray-700">
											Mandatory
											<span className="text-gray-500 ml-6">
												consumer must connect before publishing
											</span>
										</div>
									</div>

									{hasWarnings && (
										<div className="flex flex-wrap gap-6">
											{tool.HasDynamicFields && (
												<span className="tiny600 text-kf-yellow-600 bg-kf-yellow-100 border border-kf-yellow-300 rounded-pill px-8 py-2">
													Dynamic fields resolved at runtime
												</span>
											)}
											{tool.Warnings?.map((w, i) => {
												const text = typeof w === 'string' ? w : (w?.Message ?? JSON.stringify(w));
												const title = typeof w === 'object' && w !== null ? `${w.Field}: ${w.Message}` : undefined;
												return (
													<span
														key={i}
														className="tiny600 text-kf-yellow-600 bg-kf-yellow-100 border border-kf-yellow-300 rounded-pill px-8 py-2"
														title={title}
													>
														{text}
													</span>
												);
											})}
										</div>
									)}

									{incompat.length > 0 && (
										<div className="small text-kf-yellow-600 bg-kf-yellow-100 border border-kf-yellow-300 rounded p-12">
											<span className="font-semibold">Limited support:</span>{' '}
											{incompat.map((f) => f.Label || f.Name).join(', ')}.
											<span className="block text-gray-700 mt-2">
												Required ones will block execution; optional ones are skipped.
											</span>
										</div>
									)}
								</div>

								{!readOnly && (
									<button
										onClick={() => removeTool(idx)}
										className="w-28 h-28 rounded inline-flex items-center justify-center text-gray-500 hover:text-kf-red-600 hover:bg-kf-red-100 transition-colors flex-shrink-0"
										title="Remove tool"
									>
										<svg
											className="w-16 h-16"
											viewBox="0 0 24 24"
											fill="none"
											stroke="currentColor"
											strokeWidth={1.8}
											strokeLinecap="round"
											strokeLinejoin="round"
										>
											<path d="M3 6h18 M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2 M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6 M10 11v6 M14 11v6" />
										</svg>
									</button>
								)}
							</div>
						);
					})}

					{!readOnly && (
						<button
							onClick={() => setPickerOpen(true)}
							disabled={atLimit}
							className="w-full h-40 border border-dashed border-kf-border rounded-lg base text-gray-700 hover:border-primary-500 hover:text-primary-700 hover:bg-primary-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-8"
						>
							<svg className="w-14 h-14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
								<path d="M12 5v14 M5 12h14" />
							</svg>
							{atLimit ? `Tool limit reached (${AGENT_LIMITS.MAX_TOOLS} max)` : 'Add tool'}
						</button>
					)}
				</div>
			)}

			<ToolPickerModal
				isOpen={pickerOpen}
				onClose={() => setPickerOpen(false)}
				onPick={handleAdd}
				excludeKeys={excludeKeys}
			/>
		</div>
	);
}
