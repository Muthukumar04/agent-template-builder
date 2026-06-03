/**
 * Spinner — verbatim of Kissflow production spinner
 * (kf-xg-frontend/widgets/web/src/feedback/spinner/Spinner.svg + index.jsx).
 *
 * Same SVG geometry, same delayed-render behavior, same CSS variable hook
 * (`--kf-spinner-color`) so the color is controlled by a CSS prop.
 */

import { useEffect, useState, CSSProperties } from 'react';

const SIZES = { sm: 16, md: 24, lg: 32, xl: 64 } as const;
type SpinnerSize = keyof typeof SIZES;

interface SpinnerProps {
	size?: SpinnerSize;
	color?: 'blue' | 'gray' | string;
	delay?: number;
	className?: string;
}

export function Spinner({ size = 'md', color = 'blue', delay = 0, className = '' }: SpinnerProps) {
	const [show, setShow] = useState(delay === 0);
	useEffect(() => {
		if (delay === 0) return;
		const t = setTimeout(() => setShow(true), delay);
		return () => clearTimeout(t);
	}, [delay]);

	if (!show) return null;

	const px = SIZES[size];
	const resolvedColor =
		color === 'blue'
			? 'var(--kf-color-primary-500)'
			: color === 'gray'
				? 'var(--kf-color-gray-500)'
				: color;

	const style: CSSProperties & Record<string, string> = {
		width: `${px}px`,
		height: `${px}px`,
		'--kf-spinner-color': resolvedColor,
	};

	return (
		<svg
			className={className}
			width={38}
			height={38}
			viewBox="0 0 38 38"
			xmlns="http://www.w3.org/2000/svg"
			stroke="var(--kf-spinner-color)"
			style={style}
		>
			<g fill="none" fillRule="evenodd">
				<g transform="translate(1 1)" strokeWidth={2}>
					<circle strokeOpacity={0.4} cx={18} cy={18} r={18} />
					<path d="M36 18c0-9.94-8.06-18-18-18">
						<animateTransform
							attributeName="transform"
							type="rotate"
							from="0 18 18"
							to="360 18 18"
							dur="1s"
							repeatCount="indefinite"
						/>
					</path>
				</g>
			</g>
		</svg>
	);
}

export function LoadingOverlay({ message = 'Loading…' }: { message?: string }) {
	return (
		<div className="flex flex-col items-center justify-center py-48 gap-12">
			<Spinner size="lg" />
			<p className="small text-gray-500">{message}</p>
		</div>
	);
}
