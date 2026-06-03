/**
 * Tabs — port of Kissflow's `widgets/web/src/navigation/tab` primitive.
 *
 * Two sizes:
 *   - medium (default): 14px medium-weight, ink-bar primary-500
 *   - small: 12px semibold, tighter padding
 *
 * Hover/active colors track `--text-blue` (primary-500). Disabled tabs
 * lose pointer events and dim to gray-400.
 *
 * API matches our internal need; for production-parity we expose the same
 * three child types (`Tabs`, `BoxTabs`).
 */

import { ReactNode } from 'react';

type TabSize = 'small' | 'medium';

interface TabItem {
	id: string;
	label: ReactNode;
	count?: number;
	disabled?: boolean;
}

interface TabsProps {
	items: TabItem[];
	activeId: string;
	onChange: (id: string) => void;
	size?: TabSize;
	className?: string;
}

/**
 * Underlined tabs — used for primary navigation inside the editor / pages.
 * The ink bar is a 2px primary-500 underline pinned to the active tab.
 */
export function Tabs({ items, activeId, onChange, size = 'medium', className = '' }: TabsProps) {
	const isSmall = size === 'small';
	const tabBase = isSmall
		? 'px-4 py-8 pb-6 text-12 leading-[1.67] font-semibold'
		: 'px-8 py-8 pb-6 text-14 leading-[1.57] font-medium tracking-[-0.1px]';

	return (
		<div className={`flex items-end gap-12 border-b border-kf-border overflow-x-auto ${className}`}>
			{items.map((item) => {
				const active = item.id === activeId;
				const color = item.disabled
					? 'text-gray-400 cursor-not-allowed'
					: active
						? 'text-primary-500 cursor-default'
						: isSmall
							? 'text-gray-700 hover:text-primary-500 cursor-pointer'
							: 'text-gray-900 hover:text-primary-500 cursor-pointer';
				return (
					<button
						key={item.id}
						type="button"
						onClick={() => !item.disabled && !active && onChange(item.id)}
						disabled={item.disabled}
						className={`relative whitespace-nowrap flex-shrink-0 ${tabBase} ${color} transition-colors`}
					>
						<span className="inline-flex items-center gap-8 whitespace-nowrap">
							{item.label}
							{item.count !== undefined && (
								<span
									className={`inline-flex items-center justify-center min-w-[20px] h-20 rounded-sm px-4 text-white ${
										isSmall ? 'text-12' : 'text-14'
									} font-semibold bg-primary-500`}
								>
									{item.count}
								</span>
							)}
						</span>
						{active && (
							<span className="absolute inset-x-0 bottom-0 h-[2px] bg-primary-500 rounded-sm" />
						)}
					</button>
				);
			})}
		</div>
	);
}

interface BoxTabsProps {
	items: { id: string; label: ReactNode; icon?: ReactNode; disabled?: boolean }[];
	activeId: string;
	onChange: (id: string) => void;
	className?: string;
}

/**
 * Segmented box tabs — production's `BoxTabs`. Used inline (e.g. for filter
 * groups). Active box gets a primary-200 bg with a primary-500 inner ring.
 */
export function BoxTabs({ items, activeId, onChange, className = '' }: BoxTabsProps) {
	return (
		<div
			className={`inline-grid grid-flow-col p-px bg-kf-border w-fit rounded gap-px ${className}`}
		>
			{items.map((item) => {
				const active = item.id === activeId;
				return (
					<button
						key={item.id}
						type="button"
						onClick={() => !item.disabled && !active && onChange(item.id)}
						disabled={item.disabled}
						className={`h-[30px] px-16 inline-flex items-center justify-center gap-4 text-13 font-medium transition-colors ${
							active
								? 'bg-primary-200 text-gray-900 ring-1 ring-inset ring-primary-500'
								: 'bg-white text-gray-700 hover:bg-gray-100 cursor-pointer'
						} ${item.disabled ? 'cursor-not-allowed text-gray-400' : ''} first:rounded-l last:rounded-r`}
					>
						{item.icon && <span className="inline-flex">{item.icon}</span>}
						{item.label}
					</button>
				);
			})}
		</div>
	);
}
