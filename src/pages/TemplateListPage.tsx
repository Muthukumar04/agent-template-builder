/**
 * Template list page — mirrors the Kissflow "Analytics Reports home"
 * pattern (kf-xg-frontend/analytics/web/src/reports/index.jsx) where the
 * page is a single column on a gray surface with an `ExplorerToolbar`
 * (title left; search + filter + sort + primary action right) above a
 * 3-or-4-column card grid (24px gutter).
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAgents } from '../hooks/useAgents';
import type { Agent, CreateAgentPayload, UpdateAgentPayload } from '../types';
import { AGENT_CATEGORIES } from '../config';
import { TemplateCard } from '../components/template/TemplateCard';
import { TemplateForm } from '../components/template/TemplateForm';
import { EmptyState } from '../components/template/EmptyState';
import { Modal } from '../components/common/Modal';
import { Spinner } from '../components/common/Spinner';
import { Button } from '../components/common/Button';
import { SearchInput } from '../components/common/SearchInput';
import { BoxTabs } from '../components/common/Tabs';

interface TemplateListPageProps {
	onSelect: (agent: Agent) => void;
	onSuccess: (msg: string) => void;
	onError: (msg: string) => void;
}

type StatusFilter = 'all' | 'Draft' | 'Published';

const STATUS_TABS: { id: StatusFilter; label: string }[] = [
	{ id: 'all', label: 'All' },
	{ id: 'Draft', label: 'Draft' },
	{ id: 'Published', label: 'Published' },
];

export function TemplateListPage({ onSelect, onSuccess, onError }: TemplateListPageProps) {
	const { agents, agentsTotal, loading, fetchAgents, createAgent, deleteAgent } = useAgents();
	const [search, setSearch] = useState('');
	const [debouncedSearch, setDebouncedSearch] = useState('');
	const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
	const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
	const [createOpen, setCreateOpen] = useState(false);
	const [confirmDelete, setConfirmDelete] = useState<Agent | null>(null);

	useEffect(() => {
		const t = setTimeout(() => setDebouncedSearch(search), 300);
		return () => clearTimeout(t);
	}, [search]);

	useEffect(() => {
		fetchAgents(
			debouncedSearch || undefined,
			statusFilter === 'all' ? undefined : statusFilter,
		);
	}, [fetchAgents, debouncedSearch, statusFilter]);

	const filteredAgents = useMemo(() => {
		if (!categoryFilter) return agents;
		return agents.filter((a) => a.Category === categoryFilter);
	}, [agents, categoryFilter]);

	const handleCreate = useCallback(
		async (payload: CreateAgentPayload | UpdateAgentPayload) => {
			try {
				const created = await createAgent(payload as CreateAgentPayload);
				setCreateOpen(false);
				onSuccess(`Template "${created.Name}" created`);
				onSelect(created);
			} catch (err) {
				onError(err instanceof Error ? err.message : 'Failed to create template');
			}
		},
		[createAgent, onSelect, onSuccess, onError],
	);

	const handleDelete = useCallback(
		async (agent: Agent) => {
			try {
				await deleteAgent(agent._id);
				onSuccess(`Template "${agent.Name}" deleted`);
				setConfirmDelete(null);
			} catch (err) {
				onError(err instanceof Error ? err.message : 'Failed to delete template');
			}
		},
		[deleteAgent, onSuccess, onError],
	);

	const isEmpty = !loading && filteredAgents.length === 0;
	const hasFilters = !!search || statusFilter !== 'all' || !!categoryFilter;

	return (
		<div className="h-full overflow-auto bg-surface">
			<div className="px-24 py-20 mx-auto max-w-[1600px] flex flex-col gap-20">
				{/* ExplorerToolbar header — title left, actions right */}
				<div className="flex items-center justify-between gap-16">
					<div className="flex items-center gap-10">
						<h1 className="h5600">All templates</h1>
						<span className="inline-flex items-center justify-center min-w-[22px] h-22 px-6 rounded-pill bg-primary-500 text-white text-12 font-semibold tabular-nums">
							{hasFilters ? filteredAgents.length : agentsTotal}
						</span>
					</div>
					<div className="flex items-center gap-12">
						<SearchInput
							value={search}
							onChange={setSearch}
							placeholder="Search templates"
							width="240px"
						/>
						<Button
							variant="primary"
							size="base"
							onClick={() => setCreateOpen(true)}
							icon={
								<svg className="w-14 h-14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
									<path d="M12 5v14 M5 12h14" />
								</svg>
							}
						>
							New template
						</Button>
					</div>
				</div>

				{/* Sub-filter row: status segmented control + category chips */}
				<div className="flex flex-wrap items-center gap-16">
					<BoxTabs
						items={STATUS_TABS}
						activeId={statusFilter}
						onChange={(id) => setStatusFilter(id as StatusFilter)}
					/>
					<div className="flex items-center gap-8 flex-wrap">
						<button
							onClick={() => setCategoryFilter(null)}
							className={`small600 px-12 py-6 rounded-pill border transition-colors ${
								categoryFilter === null
									? 'bg-primary-100 text-primary-700 border-primary-300'
									: 'bg-white text-gray-700 border-kf-border hover:border-gray-500'
							}`}
						>
							All categories
						</button>
						{AGENT_CATEGORIES.map((c) => (
							<button
								key={c}
								onClick={() =>
									setCategoryFilter(categoryFilter === c ? null : c)
								}
								className={`small600 px-12 py-6 rounded-pill border transition-colors ${
									categoryFilter === c
										? 'bg-primary-100 text-primary-700 border-primary-300'
										: 'bg-white text-gray-700 border-kf-border hover:border-gray-500'
								}`}
							>
								{c}
							</button>
						))}
					</div>
				</div>

				{/* Grid (or loading / empty state) */}
				{loading && filteredAgents.length === 0 ? (
					<div className="flex justify-center py-72">
						<Spinner size="lg" />
					</div>
				) : isEmpty ? (
					hasFilters ? (
						<EmptyState
							variant="no-results"
							title="No templates match your filters"
							description="Try clearing your search or filter selections."
							action={
								<Button
									variant="secondary"
									onClick={() => {
										setSearch('');
										setStatusFilter('all');
										setCategoryFilter(null);
									}}
								>
									Clear filters
								</Button>
							}
						/>
					) : (
						<EmptyState
							title="No templates yet"
							description="Author your first agent template to give your customers a starting point for AI capabilities."
							action={
								<Button variant="primary" onClick={() => setCreateOpen(true)}>
									Create your first template
								</Button>
							}
						/>
					)
				) : (
					<div className="grid gap-24 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
						{filteredAgents.map((agent) => (
							<TemplateCard
								key={agent._id}
								agent={agent}
								onSelect={() => onSelect(agent)}
								onDelete={() => setConfirmDelete(agent)}
							/>
						))}
					</div>
				)}
			</div>

			{/* Create modal */}
			<Modal
				isOpen={createOpen}
				onClose={() => setCreateOpen(false)}
				title="Create agent template"
				type="form"
				size="md"
			>
				<TemplateForm
					mode="create"
					onSubmit={handleCreate}
					onCancel={() => setCreateOpen(false)}
				/>
			</Modal>

			{/* Delete confirmation */}
			<Modal
				isOpen={!!confirmDelete}
				onClose={() => setConfirmDelete(null)}
				title="Delete template"
				size="sm"
				footer={
					<>
						<Button
							variant="secondary"
							onClick={() => setConfirmDelete(null)}
						>
							Cancel
						</Button>
						<Button
							variant="error"
							onClick={() => confirmDelete && handleDelete(confirmDelete)}
						>
							Delete template
						</Button>
					</>
				}
			>
				<p className="base text-gray-900">
					Are you sure you want to delete{' '}
					<span className="base600">{confirmDelete?.Name}</span>?
				</p>
				<p className="small text-gray-700 mt-8">
					This will delete all versions and metadata. Customer flows using this
					template will lose access.
				</p>
			</Modal>
		</div>
	);
}
