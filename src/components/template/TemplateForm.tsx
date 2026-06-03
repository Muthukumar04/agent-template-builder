/**
 * Template create/edit form for identity fields (Name, Description, Category, Icon).
 * Restyled to use Kissflow common components (Input, Textarea, Button) and tokens.
 */

import { useState, useEffect } from 'react';
import type { Agent, AgentIcon, CreateAgentPayload, UpdateAgentPayload } from '../../types';
import { AGENT_CATEGORIES } from '../../config';
import { Input } from '../common/Input';
import { Textarea } from '../common/Textarea';
import { Button } from '../common/Button';
import { IconPicker } from './IconPicker';
import { AGENT_LIMITS } from '../../types';
import { DEFAULT_KISSFLOW_COLOR, DEFAULT_KISSFLOW_ICON_ID } from '../../utils/kissflowIcons';

const DEFAULT_ICON: AgentIcon = {
	Type: 'Preset',
	Value: { Id: DEFAULT_KISSFLOW_ICON_ID, Color: DEFAULT_KISSFLOW_COLOR },
};

interface TemplateFormProps {
	agent?: Agent | null;
	onSubmit: (payload: CreateAgentPayload | UpdateAgentPayload) => Promise<void> | void;
	onCancel?: () => void;
	submitLabel?: string;
	mode: 'create' | 'edit';
}

export function TemplateForm({
	agent,
	onSubmit,
	onCancel,
	submitLabel,
	mode,
}: TemplateFormProps) {
	const [name, setName] = useState(agent?.Name || '');
	const [description, setDescription] = useState(agent?.Description || '');
	const [category, setCategory] = useState(agent?.Category || AGENT_CATEGORIES[0]);
	const [icon, setIcon] = useState<AgentIcon | undefined>(agent?.Icon || DEFAULT_ICON);
	const [submitting, setSubmitting] = useState(false);
	const [errors, setErrors] = useState<Record<string, string>>({});

	useEffect(() => {
		setName(agent?.Name || '');
		setDescription(agent?.Description || '');
		setCategory(agent?.Category || AGENT_CATEGORIES[0]);
		setIcon(agent?.Icon || DEFAULT_ICON);
	}, [agent]);

	const validate = (): boolean => {
		const next: Record<string, string> = {};
		if (!name.trim()) next.Name = 'Name is required';
		else if (name.length > AGENT_LIMITS.NAME_MAX)
			next.Name = `Name must be ≤ ${AGENT_LIMITS.NAME_MAX} characters`;
		if (description.length > AGENT_LIMITS.DESCRIPTION_MAX)
			next.Description = `Description must be ≤ ${AGENT_LIMITS.DESCRIPTION_MAX} characters`;
		setErrors(next);
		return Object.keys(next).length === 0;
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!validate()) return;
		setSubmitting(true);
		try {
			if (mode === 'create') {
				const payload: CreateAgentPayload = {
					Name: name.trim(),
					Description: description.trim() || undefined,
					Category: category,
					Icon: icon,
				};
				await onSubmit(payload);
			} else {
				const payload: UpdateAgentPayload = {
					Name: name.trim(),
					Description: description.trim() || undefined,
					Icon: icon,
				};
				await onSubmit(payload);
			}
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<form onSubmit={handleSubmit} className="flex flex-col gap-20">
			<Input
				label="Name"
				required
				value={name}
				onChange={(e) => setName(e.target.value)}
				placeholder="e.g., Travel Booking Assistant"
				maxLength={AGENT_LIMITS.NAME_MAX}
				error={errors.Name}
			/>

			<div>
				<Textarea
					label="Description"
					value={description}
					onChange={(e) => setDescription(e.target.value)}
					placeholder="What does this agent do?"
					rows={3}
					maxLength={AGENT_LIMITS.DESCRIPTION_MAX}
					error={errors.Description}
				/>
				<div className="tiny text-gray-500 text-right mt-4">
					{description.length} / {AGENT_LIMITS.DESCRIPTION_MAX}
				</div>
			</div>

			{mode === 'create' && (
				<div>
					<label className="smallplus600 text-gray-700 mb-4 block">Category</label>
					<select
						value={category}
						onChange={(e) => setCategory(e.target.value)}
						className="w-full h-36 px-12 bg-white border border-kf-border rounded text-13 text-gray-900 focus:outline-none focus:border-primary-500 transition-colors"
					>
						{AGENT_CATEGORIES.map((c) => (
							<option key={c} value={c}>
								{c}
							</option>
						))}
					</select>
					<p className="tiny text-gray-500 mt-4">
						Category can't be changed after creation.
					</p>
				</div>
			)}

			<IconPicker value={icon} onChange={setIcon} />

			<div className="flex items-center gap-12 pt-4">
				<Button type="submit" variant="primary" loading={submitting} disabled={submitting}>
					{submitting
						? 'Saving…'
						: submitLabel || (mode === 'create' ? 'Create template' : 'Save changes')}
				</Button>
				{onCancel && (
					<Button type="button" variant="secondary" onClick={onCancel}>
						Cancel
					</Button>
				)}
			</div>
		</form>
	);
}
