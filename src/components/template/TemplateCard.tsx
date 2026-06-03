/**
 * Template card — mirrors Kissflow Analytics report-card pattern
 * (kf-xg-frontend/analytics/web/src/shared/card/card.css).
 *
 * Structure:
 *   - Outer: white bg, 8px radius, shadow-4dp resting + shadow-16dp on hover, click cursor
 *   - Header (3-col grid): icon | title (multi-line clamp) | actions (kebab)
 *   - Divider
 *   - Footer (2-col): last-modified meta | optional type chip
 */

import { useState, useRef, useEffect } from 'react';
import { Agent } from '../../types';
import { AgentIconTile } from './AgentIconTile';
import { formatRelativeTime } from '../../utils/formatters';

interface TemplateCardProps {
	agent: Agent;
	onSelect: () => void;
	onDelete: () => void;
	style?: React.CSSProperties;
}

export function TemplateCard({ agent, onSelect, onDelete, style }: TemplateCardProps) {
	const [menuOpen, setMenuOpen] = useState(false);
	const menuRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!menuOpen) return;
		const handler = (e: MouseEvent) => {
			if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
				setMenuOpen(false);
			}
		};
		document.addEventListener('mousedown', handler);
		return () => document.removeEventListener('mousedown', handler);
	}, [menuOpen]);

	const isPublished = agent.Status === 'Published';

	return (
		<div
			style={style}
			onClick={onSelect}
			className="group bg-white rounded-xl shadow-4dp transition-shadow duration-150 hover:shadow-kf-500 cursor-pointer overflow-hidden flex flex-col"
		>
			{/* Header — icon | title | actions */}
			<div className="grid grid-cols-[max-content_1fr_max-content] items-center gap-12 px-12 py-12 border-b border-kf-border">
				<AgentIconTile icon={agent.Icon} size="lg" />

				<div className="overflow-hidden flex flex-col gap-4">
					<div className="base-600 text-gray-900 ellipsis2">{agent.Name}</div>
					{agent.Description && (
						<div className="small text-gray-700 ellipsis2">{agent.Description}</div>
					)}
				</div>

				<div className="relative" ref={menuRef}>
					<button
						onClick={(e) => {
							e.stopPropagation();
							setMenuOpen((v) => !v);
						}}
						className="w-28 h-28 rounded inline-flex items-center justify-center text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
						aria-label="More actions"
					>
						<svg className="w-16 h-16" viewBox="0 0 24 24" fill="currentColor">
							<circle cx={5} cy={12} r={1.5} />
							<circle cx={12} cy={12} r={1.5} />
							<circle cx={19} cy={12} r={1.5} />
						</svg>
					</button>

					{menuOpen && (
						<div className="absolute right-0 top-32 z-20 bg-white border border-kf-border rounded shadow-kf-300 py-4 min-w-[140px]">
							<button
								onClick={(e) => {
									e.stopPropagation();
									setMenuOpen(false);
									onSelect();
								}}
								className="w-full text-left px-12 py-6 small text-gray-900 hover:bg-gray-100"
							>
								Edit template
							</button>
							<button
								onClick={(e) => {
									e.stopPropagation();
									setMenuOpen(false);
									onDelete();
								}}
								className="w-full text-left px-12 py-6 small text-kf-red-600 hover:bg-kf-red-100"
							>
								Delete
							</button>
						</div>
					)}
				</div>
			</div>

			{/* Footer — status + meta */}
			<div className="grid grid-cols-2 items-center gap-8 px-12 py-12">
				<div className="flex items-center gap-8">
					<span
						className={`w-6 h-6 rounded-full ${isPublished ? 'bg-kf-green-500' : 'bg-kf-yellow-500'}`}
					/>
					<span className="tiny600 text-gray-700">{agent.Status}</span>
					{agent.Category && (
						<>
							<span className="tiny text-gray-400">·</span>
							<span className="tiny text-gray-500 truncate">{agent.Category}</span>
						</>
					)}
				</div>
				<span className="tiny text-gray-500 text-right">
					{formatRelativeTime(agent._modified_at)}
				</span>
			</div>
		</div>
	);
}
