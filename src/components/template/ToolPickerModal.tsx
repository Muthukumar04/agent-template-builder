/**
 * Two-step modal for picking a connector then an action.
 * Restyled to Kissflow tokens (primary blue, gray-300 borders).
 */

import { useEffect, useState } from 'react';
import { Modal } from '../common/Modal';
import { Spinner } from '../common/Spinner';
import { SearchInput } from '../common/SearchInput';
import {
	listConnectors,
	listActionsForConnector,
	type ConnectorSubscription,
	type ConnectorAction,
} from '../../api/connectors';
import { ENDPOINTS } from '../../config';

interface ToolPickerModalProps {
	isOpen: boolean;
	onClose: () => void;
	onPick: (connector: ConnectorSubscription, action: ConnectorAction) => void;
	excludeKeys?: string[];
}

function ConnectorBadge({ connector }: { connector: ConnectorSubscription }) {
	const [errored, setErrored] = useState(false);
	const version = connector.VersionName || '1.0.0';
	const letter = (connector.Name || '?').charAt(0).toUpperCase();
	return (
		<div className="w-32 h-32 rounded-lg bg-white border border-kf-border flex items-center justify-center flex-shrink-0 overflow-hidden">
			{!errored ? (
				<img
					src={ENDPOINTS.connectorLogo(connector._id, version)}
					alt={connector.Name || ''}
					className="w-20 h-20 object-contain"
					onError={() => setErrored(true)}
				/>
			) : (
				<span className="text-primary-600 small600">{letter}</span>
			)}
		</div>
	);
}

export function ToolPickerModal({
	isOpen,
	onClose,
	onPick,
	excludeKeys = [],
}: ToolPickerModalProps) {
	const [connectors, setConnectors] = useState<ConnectorSubscription[]>([]);
	const [loadingConnectors, setLoadingConnectors] = useState(false);
	const [search, setSearch] = useState('');
	const [selected, setSelected] = useState<ConnectorSubscription | null>(null);
	const [actions, setActions] = useState<ConnectorAction[]>([]);
	const [loadingActions, setLoadingActions] = useState(false);
	const [actionSearch, setActionSearch] = useState('');

	useEffect(() => {
		if (!isOpen) return;
		setSelected(null);
		setActions([]);
		setSearch('');
		setActionSearch('');
		setLoadingConnectors(true);
		listConnectors()
			.then(setConnectors)
			.catch((err) => console.error('Failed to load connectors', err))
			.finally(() => setLoadingConnectors(false));
	}, [isOpen]);

	useEffect(() => {
		if (!selected) {
			setActions([]);
			return;
		}
		setLoadingActions(true);
		listActionsForConnector(selected._id, selected.VersionName || '1.0.0', selected.Name)
			.then(setActions)
			.catch((err) => console.error('Failed to load actions', err))
			.finally(() => setLoadingActions(false));
	}, [selected]);

	// Dedupe connectors by Name+Description — the catalog returns one entry per
	// connector subscription (e.g. 73 "Kissflow Process" rows, one per target
	// process), but visually they're indistinguishable. Keep the first and let
	// action selection on the next step disambiguate.
	const dedupedConnectors = (() => {
		const seen = new Set<string>();
		return connectors.filter((c) => {
			const key = `${c.Name || ''}|${c.Description || ''}`;
			if (seen.has(key)) return false;
			seen.add(key);
			return true;
		});
	})();

	const filteredConnectors = dedupedConnectors.filter((c) => {
		if (!search) return true;
		const q = search.toLowerCase();
		return (
			(c.Name || '').toLowerCase().includes(q) ||
			(c.Description || '').toLowerCase().includes(q)
		);
	});

	const filteredActions = actions.filter((a) => {
		if (!actionSearch) return true;
		const q = actionSearch.toLowerCase();
		return (
			a.Name.toLowerCase().includes(q) ||
			(a.Description || '').toLowerCase().includes(q)
		);
	});

	return (
		<Modal
			isOpen={isOpen}
			onClose={onClose}
			title={selected ? `Pick an action — ${selected.Name}` : 'Pick a connector'}
			size="lg"
		>
			{!selected ? (
				<div className="flex flex-col gap-12">
					<SearchInput
						value={search}
						onChange={setSearch}
						placeholder="Search connectors"
						autoFocus
					/>
					{loadingConnectors ? (
						<div className="flex justify-center py-60">
							<Spinner />
						</div>
					) : filteredConnectors.length === 0 ? (
						<div className="text-center py-60 small text-gray-500">
							{search ? (
								<>
									<div className="base600 text-gray-900">No connectors match "{search}"</div>
									<p className="small mt-4">Try a different search term.</p>
								</>
							) : (
								'No connectors available.'
							)}
						</div>
					) : (
						<div className="max-h-[420px] overflow-y-auto -mx-8 px-8 grid grid-cols-2 gap-8">
							{filteredConnectors.map((c) => (
								<button
									key={c._id}
									onClick={() => setSelected(c)}
									className="text-left p-12 rounded-lg border border-kf-border bg-white hover:border-primary-500 hover:bg-primary-100 transition-colors flex items-start gap-12"
								>
									<ConnectorBadge connector={c} />
									<div className="flex-1 min-w-0">
										<div className="base600 text-gray-900 truncate">{c.Name}</div>
										{c.Description && (
											<div className="small mt-2 ellipsis2">{c.Description}</div>
										)}
									</div>
								</button>
							))}
						</div>
					)}
				</div>
			) : (
				<div className="flex flex-col gap-12">
					<button
						onClick={() => setSelected(null)}
						className="small text-gray-500 hover:text-gray-900 inline-flex items-center gap-6 transition-colors self-start"
					>
						<svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
							<path d="M15 19l-7-7 7-7" />
						</svg>
						Back to connectors
					</button>

					{actions.length > 5 && (
						<SearchInput
							value={actionSearch}
							onChange={setActionSearch}
							placeholder="Search actions"
							autoFocus
						/>
					)}

					{loadingActions ? (
						<div className="flex justify-center py-60">
							<Spinner />
						</div>
					) : filteredActions.length === 0 ? (
						<div className="text-center py-60 small text-gray-500">
							{actionSearch
								? `No actions match "${actionSearch}".`
								: 'This connector has no actions available.'}
						</div>
					) : (
						<div className="max-h-[420px] overflow-y-auto -mx-8 px-8 flex flex-col gap-6">
							{filteredActions.map((a) => {
								const key = `${a.ConnectorId}::${a._id}`;
								const used = excludeKeys.includes(key);
								return (
									<button
										key={a._id}
										disabled={used}
										onClick={() => onPick(selected, a)}
										className={`text-left p-12 rounded-lg border transition-colors ${
											used
												? 'border-kf-border bg-gray-100 cursor-not-allowed opacity-60'
												: 'border-kf-border bg-white hover:border-primary-500 hover:bg-primary-100'
										}`}
									>
										<div className="flex items-center justify-between gap-12">
											<div className="base600 text-gray-900">{a.Name}</div>
											{used ? (
												<span className="tiny600 px-6 py-2 rounded-full bg-kf-green-100 text-kf-green-600">
													Added
												</span>
											) : (
												<svg className="w-14 h-14 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
													<path d="M9 18l6-6-6-6" />
												</svg>
											)}
										</div>
										{a.Description && (
											<div className="small mt-4 ellipsis2">{a.Description}</div>
										)}
									</button>
								);
							})}
						</div>
					)}
				</div>
			)}
		</Modal>
	);
}
