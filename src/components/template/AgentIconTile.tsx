/**
 * Agent icon tile — colored square that renders the Kissflow preset icon
 * by fetching the SVG from the current account's CDN
 * (`<domain>/media/images/channel/icons/{Id}/{Id}.svg`).
 *
 * The CDN ships monochrome SVGs in their native dark color, so we use the
 * CSS `mask-image` technique to colorize them with the selected color from
 * the Kissflow palette (Color1..Color11). The mask uses the SVG's alpha
 * channel; the background-color provides the fill.
 */

import { useEffect, useState, CSSProperties } from 'react';
import {
	DEFAULT_KISSFLOW_COLOR,
	DEFAULT_KISSFLOW_ICON_ID,
	KISSFLOW_COLOR_HEX,
	getKissflowIconUrl,
} from '../../utils/kissflowIcons';
import { storage } from '../../utils/storage';
import type { AgentIcon } from '../../types';

interface AgentIconTileProps {
	icon?: AgentIcon;
	size?: 'sm' | 'md' | 'lg' | 'xl';
	className?: string;
}

const DIMENSIONS: Record<NonNullable<AgentIconTileProps['size']>, { box: string; icon: string; rounded: string }> = {
	sm: { box: 'w-28 h-28', icon: 'w-14 h-14', rounded: 'rounded' },
	md: { box: 'w-32 h-32', icon: 'w-16 h-16', rounded: 'rounded-md' },
	lg: { box: 'w-40 h-40', icon: 'w-20 h-20', rounded: 'rounded-lg' },
	xl: { box: 'w-48 h-48', icon: 'w-24 h-24', rounded: 'rounded-xl' },
};

/** Mix a hex color toward white for the tile background. */
function tint(hex: string, alpha: number): string {
	const m = hex.match(/^#([0-9a-f]{6})$/i);
	if (!m) return hex;
	const r = parseInt(m[1].slice(0, 2), 16);
	const g = parseInt(m[1].slice(2, 4), 16);
	const b = parseInt(m[1].slice(4, 6), 16);
	return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** Probe the URL once; if it 404s we render a letter fallback instead of an
 *  invisible mask. We use an Image() pre-load rather than `<img onError>`
 *  because masked elements aren't <img> tags. */
function useImageOk(url: string): boolean {
	const [ok, setOk] = useState(true);
	useEffect(() => {
		if (!url) {
			setOk(false);
			return;
		}
		let cancelled = false;
		const img = new Image();
		img.onload = () => !cancelled && setOk(true);
		img.onerror = () => !cancelled && setOk(false);
		img.src = url;
		return () => {
			cancelled = true;
		};
	}, [url]);
	return ok;
}

export function AgentIconTile({ icon, size = 'md', className = '' }: AgentIconTileProps) {
	const iconId = icon?.Value?.Id || DEFAULT_KISSFLOW_ICON_ID;
	const colorKey = icon?.Value?.Color || DEFAULT_KISSFLOW_COLOR;
	const hex = KISSFLOW_COLOR_HEX[colorKey] || KISSFLOW_COLOR_HEX[DEFAULT_KISSFLOW_COLOR];
	const dim = DIMENSIONS[size];
	const domain = storage.getCredentials()?.domain || '';
	const url = domain ? getKissflowIconUrl(domain, iconId) : '';
	const ok = useImageOk(url);

	const maskStyle: CSSProperties = url
		? {
				WebkitMaskImage: `url("${url}")`,
				maskImage: `url("${url}")`,
				WebkitMaskRepeat: 'no-repeat',
				maskRepeat: 'no-repeat',
				WebkitMaskPosition: 'center',
				maskPosition: 'center',
				WebkitMaskSize: 'contain',
				maskSize: 'contain',
				backgroundColor: hex,
			}
		: {};

	return (
		<div
			className={`flex items-center justify-center flex-shrink-0 ${dim.box} ${dim.rounded} ${className}`}
			style={{ backgroundColor: tint(hex, 0.14) }}
		>
			{url && ok ? (
				<span
					className={`inline-block ${dim.icon}`}
					style={maskStyle}
					aria-label={iconId}
					role="img"
				/>
			) : (
				<span
					className="text-12 font-semibold uppercase"
					style={{ color: hex }}
				>
					{iconId.slice(0, 2)}
				</span>
			)}
		</div>
	);
}
