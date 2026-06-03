/**
 * SharedWith editor — list of members + popover-based picker.
 * Restyled to Kissflow tokens (avatar uses primary-blue, chips use gray-200).
 */

import { useEffect, useRef, useState } from 'react';
import type { Assignee, SharedWith, SharedWithKind } from '../../types';
import { searchAssignees } from '../../api/assignees';
import { Spinner } from '../common/Spinner';

interface SharedWithEditorProps {
	value: SharedWith[];
	onChange: (next: SharedWith[]) => void;
	readOnly?: boolean;
}

function initials(name: string): string {
	if (!name) return '?';
	const parts = name.trim().split(/\s+/);
	if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
	return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function SharedWithEditor({ value, onChange, readOnly }: SharedWithEditorProps) {
	const [open, setOpen] = useState(false);
	const [search, setSearch] = useState('');
	const [results, setResults] = useState<Assignee[]>([]);
	const [searching, setSearching] = useState(false);
	const popoverRef = useRef<HTMLDivElement>(null);
	const inputRef = useRef<HTMLInputElement>(null);

	useEffect(() => {
		if (!open) return;
		setSearching(true);
		const handle = setTimeout(() => {
			searchAssignees(search)
				.then(setResults)
				.catch(() => setResults([]))
				.finally(() => setSearching(false));
		}, 250);
		return () => clearTimeout(handle);
	}, [open, search]);

	useEffect(() => {
		if (!open) return;
		const handler = (e: MouseEvent) => {
			if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
				setOpen(false);
				setSearch('');
			}
		};
		document.addEventListener('mousedown', handler);
		return () => document.removeEventListener('mousedown', handler);
	}, [open]);

	useEffect(() => {
		if (open && inputRef.current) inputRef.current.focus();
	}, [open]);

	const existingIds = new Set(value.map((m) => m._id));
	const addMember = (a: Assignee) => {
		if (existingIds.has(a._id)) return;
		const next: SharedWith = {
			_id: a._id,
			Name: a.Name,
			Kind: a.Kind as SharedWithKind,
			Role: 'Admin',
		};
		onChange([...value, next]);
		setSearch('');
	};

	const removeMember = (id: string) => {
		onChange(value.filter((m) => m._id !== id));
	};

	return (
		<div className="flex flex-col gap-12">
			<div className="flex items-center justify-between">
				<div>
					<div className="smallplus600 text-gray-700">Shared with</div>
					<p className="tiny text-gray-500 mt-2">
						{value.length} {value.length === 1 ? 'member' : 'members'}
					</p>
				</div>
				{!readOnly && (
					<div className="relative" ref={popoverRef}>
						<button
							onClick={() => setOpen((v) => !v)}
							className="small600 text-primary-600 hover:text-primary-700 px-8 py-4 rounded hover:bg-primary-100 inline-flex items-center gap-4 transition-colors"
						>
							<svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
								<path d="M12 5v14 M5 12h14" />
							</svg>
							Add member
						</button>

						{open && (
							<div className="absolute right-0 top-32 z-30 w-[320px] bg-white border border-kf-border rounded-xl shadow-kf-300 overflow-hidden">
								<div className="p-8 border-b border-kf-border">
									<input
										ref={inputRef}
										value={search}
										onChange={(e) => setSearch(e.target.value)}
										placeholder="Search users or groups…"
										className="w-full px-8 py-6 small bg-transparent border-0 focus:outline-none"
									/>
								</div>
								<div className="max-h-[260px] overflow-y-auto py-4">
									{searching ? (
										<div className="flex justify-center py-24">
											<Spinner size="sm" />
										</div>
									) : results.length === 0 ? (
										<div className="px-12 py-24 text-center small text-gray-500">
											{search ? `No matches for "${search}"` : 'Start typing to search.'}
										</div>
									) : (
										results.map((r) => {
											const used = existingIds.has(r._id);
											return (
												<button
													key={r._id}
													disabled={used}
													onClick={() => addMember(r)}
													className={`w-full flex items-center gap-12 px-12 py-8 text-left small transition-colors ${
														used ? 'cursor-not-allowed bg-gray-100' : 'hover:bg-primary-100'
													}`}
												>
													<div
														className={`w-28 h-28 rounded-full text-white text-10 font-semibold flex items-center justify-center flex-shrink-0 ${
															used ? 'bg-gray-400' : 'bg-primary-500'
														}`}
													>
														{initials(r.Name)}
													</div>
													<div className="flex-1 min-w-0">
														<div className={`small600 truncate ${used ? 'text-gray-500' : 'text-gray-900'}`}>
															{r.Name}
														</div>
														{r.Email && (
															<div className="tiny text-gray-500 truncate">{r.Email}</div>
														)}
													</div>
													{used ? (
														<span className="tiny600 px-6 py-2 rounded-full bg-kf-green-100 text-kf-green-600">
															Added
														</span>
													) : (
														<span
															className={`tiny600 px-6 py-2 rounded-full ${
																r.Kind === 'User'
																	? 'bg-primary-100 text-primary-700'
																	: 'bg-kf-yellow-100 text-kf-yellow-600'
															}`}
														>
															{r.Kind}
														</span>
													)}
												</button>
											);
										})
									)}
								</div>
							</div>
						)}
					</div>
				)}
			</div>

			{value.length === 0 ? (
				<p className="tiny text-gray-500 italic">
					Only your account currently has access to this template.
				</p>
			) : (
				<div className="flex items-center gap-6 flex-wrap">
					{value.map((m) => (
						<div
							key={m._id}
							className="group inline-flex items-center gap-6 pl-2 pr-8 py-2 bg-gray-100 border border-kf-border rounded-pill hover:bg-white hover:border-gray-500 transition-colors"
						>
							<div className="w-20 h-20 rounded-full bg-primary-500 text-white text-10 font-semibold flex items-center justify-center">
								{initials(m.Name)}
							</div>
							<span className="small text-gray-900 max-w-[140px] truncate">{m.Name}</span>
							<span className="tiny text-gray-500 uppercase tracking-wider">{m.Kind}</span>
							{!readOnly && (
								<button
									onClick={() => removeMember(m._id)}
									className="text-gray-500 hover:text-kf-red-600 transition-colors opacity-0 group-hover:opacity-100"
								>
									<svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
										<path d="M6 18L18 6M6 6l12 12" />
									</svg>
								</button>
							)}
						</div>
					))}
				</div>
			)}
		</div>
	);
}
