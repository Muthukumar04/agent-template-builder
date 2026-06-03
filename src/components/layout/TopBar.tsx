/**
 * Top bar — Kissflow BaseTopNav pattern with the official Kissflow logo
 * left, account context chip + logout right.
 *
 * Branding is a 2-tier wordmark: "Kissflow" in primary (matching the
 * product) followed by a vertical divider and the sub-product title
 * "Agent Studio". This mirrors how production top bars label sub-apps
 * (e.g. "Kissflow • Process Builder").
 */

import { KissflowLogo } from '../common/KissflowLogo';
import { storage } from '../../utils/storage';

interface TopBarProps {
	onLogout: () => void;
}

export function TopBar({ onLogout }: TopBarProps) {
	const credentials = storage.getCredentials();
	return (
		<header className="h-topbar bg-white border-b border-kf-border flex items-center px-24 flex-shrink-0">
			{/* Brand — Kissflow mark + sub-product wordmark */}
			<div className="flex items-center gap-12 flex-shrink-0">
				<KissflowLogo size={28} />
				<div className="flex items-center gap-10">
					<span className="font-semibold text-15 text-gray-900 leading-none tracking-[-0.2px]">
						Kissflow
					</span>
					<span className="h-16 w-px bg-kf-border" aria-hidden="true" />
					<span className="font-medium text-14 text-gray-700 leading-none tracking-[-0.1px]">
						Agent Studio
					</span>
				</div>
			</div>

			<div className="flex-1" />

			{/* Account context + sign-out */}
			<div className="flex items-center gap-12 flex-shrink-0">
				{credentials && (
					<div className="hidden md:flex items-center gap-8 h-28 px-12 rounded-pill bg-gray-100">
						<span className="w-6 h-6 rounded-full bg-kf-green-500" />
						<span className="text-12 font-semibold text-gray-900 tabular-nums">
							{credentials.accountId}
						</span>
						<span className="text-12 text-gray-400">·</span>
						<span className="text-12 text-gray-700 max-w-[200px] truncate">
							{credentials.domain}
						</span>
					</div>
				)}
				<button
					onClick={onLogout}
					className="w-28 h-28 rounded inline-flex items-center justify-center text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors"
					title="Sign out"
				>
					<svg
						className="w-16 h-16"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth={1.8}
						strokeLinecap="round"
						strokeLinejoin="round"
					>
						<path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4 M16 17l5-5-5-5 M21 12H9" />
					</svg>
				</button>
			</div>
		</header>
	);
}
