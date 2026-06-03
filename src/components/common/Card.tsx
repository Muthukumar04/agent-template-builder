/**
 * Card — matches Kissflow PersonCard pattern
 * (kf-xg-frontend/widgets/web/src/layouts/sharesettings/personcard/personcard.css).
 *
 * Production recipe: white bg + 8px radius + shadow-4dp resting. When
 * clickable, gains shadow-16dp on hover.
 */

import { ReactNode, CSSProperties } from 'react';

interface CardProps {
	children: ReactNode;
	className?: string;
	onClick?: () => void;
	hover?: boolean;
	style?: CSSProperties;
}

export function Card({ children, className = '', onClick, hover = false, style }: CardProps) {
	const clickable = Boolean(onClick);
	return (
		<div
			onClick={onClick}
			style={style}
			className={`bg-white rounded-xl shadow-4dp ${
				hover || clickable ? 'transition-shadow duration-150 shadow-16dp-hover cursor-pointer' : ''
			} ${className}`}
		>
			{children}
		</div>
	);
}

export function CardHeader({ children, className = '' }: { children: ReactNode; className?: string }) {
	return (
		<div className={`px-20 py-16 border-b border-kf-border ${className}`}>{children}</div>
	);
}

export function CardContent({ children, className = '' }: { children: ReactNode; className?: string }) {
	return <div className={`px-20 py-16 ${className}`}>{children}</div>;
}

export function CardFooter({ children, className = '' }: { children: ReactNode; className?: string }) {
	return (
		<div className={`px-20 py-12 border-t border-kf-border ${className}`}>{children}</div>
	);
}
