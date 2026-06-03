/**
 * Empty state — Kissflow EMPTY_STATE pattern
 * (kf-xg-frontend uses `widgets/layouts/EmptyState`).
 * Centered illustration tile + h6 title + small description + optional action.
 */

import { ReactNode } from 'react';

interface EmptyStateProps {
	title: string;
	description?: string;
	action?: ReactNode;
	variant?: 'default' | 'no-results';
}

export function EmptyState({ title, description, action, variant = 'default' }: EmptyStateProps) {
	return (
		<div className="flex flex-col items-center text-center py-72">
			<div className="w-72 h-72 rounded-xl bg-gray-100 flex items-center justify-center">
				{variant === 'no-results' ? (
					<svg
						className="w-32 h-32 text-gray-400"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth={1.5}
						strokeLinecap="round"
						strokeLinejoin="round"
					>
						<circle cx={11} cy={11} r={7} />
						<path d="M21 21l-4.35-4.35" />
					</svg>
				) : (
					<svg
						className="w-32 h-32 text-gray-400"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth={1.5}
						strokeLinecap="round"
						strokeLinejoin="round"
					>
						<path d="M12 3a9 9 0 100 18 9 9 0 000-18z M3 12h18 M12 3a13.5 13.5 0 010 18 M12 3a13.5 13.5 0 000 18" />
					</svg>
				)}
			</div>

			<h2 className="h5600 mt-20">{title}</h2>
			{description && <p className="small mt-8 max-w-[360px]">{description}</p>}
			{action && <div className="mt-20">{action}</div>}
		</div>
	);
}
