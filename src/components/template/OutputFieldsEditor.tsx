/**
 * Output Fields editor — list of structured response fields.
 * Restyled to use Kissflow tokens (primary-blue replacing agent-purple).
 */

import type { OutputField, DataType } from '../../types';
import { AGENT_LIMITS } from '../../types';
import { DATA_TYPES, RESERVED_OUTPUT_KEYS } from '../../config';
import { generateKeyFromName, generateUniqueKey } from '../../utils/validation';
import { Button } from '../common/Button';

interface OutputFieldsEditorProps {
	fields: OutputField[];
	onChange: (fields: OutputField[]) => void;
	readOnly?: boolean;
}

interface KeyPreview {
	raw: string;
	final: string;
	reservedClash: boolean;
	duplicate: boolean;
}

function previewKeys(fields: OutputField[]): KeyPreview[] {
	const used: string[] = [];
	const rawCounts = new Map<string, number>();
	fields.forEach((f) => {
		const raw = generateKeyFromName(f.Name || 'field');
		rawCounts.set(raw, (rawCounts.get(raw) || 0) + 1);
	});
	return fields.map((f) => {
		const raw = generateKeyFromName(f.Name || 'field');
		const final = generateUniqueKey(f.Name || 'field', used, new Set(RESERVED_OUTPUT_KEYS));
		used.push(final);
		return {
			raw,
			final,
			reservedClash: RESERVED_OUTPUT_KEYS.includes(raw),
			duplicate: (rawCounts.get(raw) || 0) > 1,
		};
	});
}

const DATA_TYPE_ICONS: Record<DataType, JSX.Element> = {
	string: (
		<svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
			<path d="M4 7V5a1 1 0 011-1h14a1 1 0 011 1v2 M9 20h6 M12 4v16" />
		</svg>
	),
	number: (
		<svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
			<path d="M4 9h16 M4 15h16 M10 3L8 21 M16 3l-2 18" />
		</svg>
	),
	boolean: (
		<svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
			<rect x={3} y={7} width={18} height={10} rx={5} />
			<circle cx={8} cy={12} r={2.5} />
		</svg>
	),
};

export function OutputFieldsEditor({ fields, onChange, readOnly }: OutputFieldsEditorProps) {
	const atLimit = fields.length >= AGENT_LIMITS.MAX_OUTPUT_FIELDS;
	const previews = previewKeys(fields);

	const updateField = (idx: number, patch: Partial<OutputField>) => {
		onChange(fields.map((f, i) => (i === idx ? { ...f, ...patch } : f)));
	};

	const removeField = (idx: number) => {
		onChange(fields.filter((_, i) => i !== idx));
	};

	const addField = () => {
		onChange([...fields, { Name: '', DataType: 'string' as DataType, Description: '' }]);
	};

	return (
		<div className="flex flex-col gap-16">
			<div className="flex items-start justify-between">
				<div>
					<h3 className="h6600">Output Fields</h3>
					<p className="small mt-4">
						Define structured fields the agent must return on every execution.
					</p>
				</div>
				<div className="flex items-baseline gap-2 small tabular-nums">
					<span className="font-semibold text-gray-900">{fields.length}</span>
					<span className="text-gray-500">/ {AGENT_LIMITS.MAX_OUTPUT_FIELDS}</span>
				</div>
			</div>

			{fields.length === 0 ? (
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
							<path d="M4 6h16 M4 12h16 M4 18h10" />
						</svg>
					</div>
					<div className="base600 text-gray-900">No output fields yet</div>
					<p className="small mt-6 max-w-[280px] mx-auto">
						Add fields if you want the agent to return structured data. Otherwise leave empty for free-form output.
					</p>
					{!readOnly && (
						<div className="mt-16 flex justify-center">
							<Button variant="secondary" onClick={addField}>
								Add field
							</Button>
						</div>
					)}
				</div>
			) : (
				<div className="flex flex-col gap-8">
					{fields.map((field, idx) => {
						const preview = previews[idx];
						const hasWarning = preview.reservedClash || preview.duplicate;
						return (
							<div
								key={idx}
								className="bg-white border border-kf-border rounded-lg p-16 flex flex-col gap-12 hover:border-gray-500 transition-colors"
							>
								<div className="grid grid-cols-[1fr_160px] gap-12">
									<div>
										<label className="smallplus600 text-gray-700 mb-4 block">Name</label>
										<input
											type="text"
											value={field.Name}
											readOnly={readOnly}
											placeholder="e.g., Confidence Score"
											onChange={(e) => updateField(idx, { Name: e.target.value })}
											className="w-full h-32 px-12 bg-white border border-kf-border rounded text-13 text-gray-900 focus:outline-none focus:border-primary-500 transition-colors"
										/>
									</div>
									<div>
										<label className="smallplus600 text-gray-700 mb-4 block">Data type</label>
										<div className="relative">
											<span className="absolute left-8 top-1/2 -translate-y-1/2 text-primary-600 pointer-events-none">
												{DATA_TYPE_ICONS[field.DataType]}
											</span>
											<select
												value={field.DataType}
												disabled={readOnly}
												onChange={(e) =>
													updateField(idx, { DataType: e.target.value as DataType })
												}
												className="w-full h-32 pl-28 pr-8 bg-white border border-kf-border rounded text-13 text-gray-900 focus:outline-none focus:border-primary-500 transition-colors"
											>
												{DATA_TYPES.map((d) => (
													<option key={d.value} value={d.value}>
														{d.label}
													</option>
												))}
											</select>
										</div>
									</div>
								</div>

								<div>
									<label className="smallplus600 text-gray-700 mb-4 block">Description</label>
									<input
										type="text"
										value={field.Description || ''}
										readOnly={readOnly}
										placeholder="What this field represents (helps the LLM)"
										onChange={(e) => updateField(idx, { Description: e.target.value })}
										className="w-full h-32 px-12 bg-white border border-kf-border rounded text-13 text-gray-900 focus:outline-none focus:border-primary-500 transition-colors"
									/>
								</div>

								<div className="flex items-center justify-between text-11 pt-4">
									<div className="flex items-center gap-8 flex-wrap">
										<span className="text-gray-500">Returned as</span>
										<code
											className={`font-mono px-8 py-2 rounded tabular-nums ${
												hasWarning
													? 'bg-kf-yellow-100 text-kf-yellow-600 border border-kf-yellow-300'
													: 'bg-primary-100 text-primary-700 border border-primary-200'
											}`}
										>
											{preview.final || 'field'}
										</code>
										{preview.reservedClash && (
											<span className="text-kf-yellow-600 tiny600">
												"{preview.raw}" is reserved — auto-suffixed
											</span>
										)}
										{!preview.reservedClash && preview.duplicate && (
											<span className="text-kf-yellow-600 tiny600">
												Duplicate name — auto-suffixed
											</span>
										)}
									</div>
									{!readOnly && (
										<button
											onClick={() => removeField(idx)}
											className="w-28 h-28 rounded inline-flex items-center justify-center text-gray-500 hover:text-kf-red-600 hover:bg-kf-red-100 transition-colors"
											title="Remove field"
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
												<path d="M3 6h18 M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2 M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
											</svg>
										</button>
									)}
								</div>
							</div>
						);
					})}

					{!readOnly && (
						<button
							onClick={addField}
							disabled={atLimit}
							className="w-full h-40 border border-dashed border-kf-border rounded-lg base text-gray-700 hover:border-primary-500 hover:text-primary-700 hover:bg-primary-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-8"
						>
							<svg className="w-14 h-14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
								<path d="M12 5v14 M5 12h14" />
							</svg>
							{atLimit
								? `Field limit reached (${AGENT_LIMITS.MAX_OUTPUT_FIELDS} max)`
								: 'Add field'}
						</button>
					)}
				</div>
			)}
		</div>
	);
}
