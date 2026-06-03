/**
 * Toast — matches Kissflow notification look
 * (kf-xg-frontend/widgets/web/src/feedback/toast/toast.css).
 *
 * 3px radius, white bg, 1px colored border matching the type,
 * 40px colored icon block on the left, message text indented 52px.
 */

import { useEffect, useState } from 'react';
import type { ToastType } from '../../hooks/useToast';

interface ToastProps {
	id: string;
	type: ToastType;
	message: string;
	onRemove: (id: string) => void;
}

interface TypeStyle {
	border: string;
	iconBg: string;
	iconPath: string;
	rotate?: boolean;
}

const TYPE_STYLES: Record<ToastType, TypeStyle> = {
	success: {
		border: 'border-kf-green-500',
		iconBg: 'bg-kf-green-500',
		iconPath: 'M5 13l4 4L19 7',
	},
	info: {
		border: 'border-primary-500',
		iconBg: 'bg-primary-500',
		// info-with-circle (rotated 180° in production)
		iconPath: 'M12 2a10 10 0 100 20 10 10 0 000-20zm-1 14V10h2v6h-2zm0-8V6h2v2h-2z',
		rotate: true,
	},
	warning: {
		border: 'border-kf-yellow-500',
		iconBg: 'bg-kf-yellow-500',
		iconPath: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z',
	},
	error: {
		border: 'border-kf-red-500',
		iconBg: 'bg-kf-red-500',
		iconPath: 'M6 18L18 6M6 6l12 12',
	},
};

export function Toast({ id, type, message, onRemove }: ToastProps) {
	const [exiting, setExiting] = useState(false);
	const style = TYPE_STYLES[type];

	useEffect(() => {
		// Production: success/info/warning auto-dismiss at ~4.6s; error is sticky.
		if (type === 'error') return;
		const t = setTimeout(() => setExiting(true), 4600);
		return () => clearTimeout(t);
	}, [type]);

	useEffect(() => {
		if (!exiting) return;
		const t = setTimeout(() => onRemove(id), 200);
		return () => clearTimeout(t);
	}, [exiting, id, onRemove]);

	return (
		<div
			role="status"
			className={`relative flex items-stretch bg-white rounded-toast shadow-kf-300 border ${style.border} min-h-[40px] max-w-[350px] overflow-hidden transition-all duration-200 ${
				exiting ? 'opacity-0 translate-x-4' : 'opacity-100 translate-x-0'
			}`}
		>
			<div className={`flex items-center justify-center w-40 flex-shrink-0 ${style.iconBg}`}>
				<svg
					className="w-16 h-16 text-white"
					fill="none"
					viewBox="0 0 24 24"
					stroke="currentColor"
					strokeWidth={2.4}
					strokeLinecap="round"
					strokeLinejoin="round"
					style={style.rotate ? { transform: 'rotate(180deg)' } : undefined}
				>
					<path d={style.iconPath} />
				</svg>
			</div>
			<p className="flex-1 base text-gray-900 px-12 py-8 flex items-center">{message}</p>
			<button
				onClick={() => setExiting(true)}
				className="flex-shrink-0 w-28 h-28 m-6 rounded text-gray-500 hover:text-gray-900 hover:bg-gray-100 flex items-center justify-center transition-colors"
				aria-label="Dismiss"
			>
				<svg
					className="w-12 h-12"
					fill="none"
					viewBox="0 0 24 24"
					stroke="currentColor"
					strokeWidth={2}
					strokeLinecap="round"
					strokeLinejoin="round"
				>
					<path d="M6 18L18 6M6 6l12 12" />
				</svg>
			</button>
		</div>
	);
}
