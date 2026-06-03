/**
 * System prompt editor — monospace textarea with char count and fullscreen toggle.
 * Styled with Kissflow primary-500 focus ring and gray-300 border tokens.
 *
 * The textarea auto-resizes to fit its content (no inner scrollbar) so the
 * full prompt is always visible at a glance. It only stops growing when it
 * would push the toolbar off-screen (capped at viewport minus chrome).
 */

import { useState, useEffect, useLayoutEffect, useRef } from 'react';

interface SystemPromptEditorProps {
	value: string;
	onChange: (value: string) => void;
	readOnly?: boolean;
}

function estimateTokens(text: string): number {
	if (!text) return 0;
	return Math.max(1, Math.round(text.length / 4));
}

/** Resize a textarea to fit its content. Called on value change and on
 *  window resize so the editor reflows when the viewport changes. */
function autosize(el: HTMLTextAreaElement, minPx: number, maxPx: number) {
	// Reset to auto first so scrollHeight reflects the *current* content,
	// not the previous (larger) height.
	el.style.height = 'auto';
	const target = Math.min(maxPx, Math.max(minPx, el.scrollHeight));
	el.style.height = `${target}px`;
}

export function SystemPromptEditor({ value, onChange, readOnly }: SystemPromptEditorProps) {
	const [fullscreen, setFullscreen] = useState(false);
	const textareaRef = useRef<HTMLTextAreaElement>(null);

	useEffect(() => {
		if (!fullscreen) return;
		const handler = (e: KeyboardEvent) => {
			if (e.key === 'Escape') setFullscreen(false);
		};
		document.addEventListener('keydown', handler);
		return () => document.removeEventListener('keydown', handler);
	}, [fullscreen]);

	// Auto-resize on value change. Min 280px so an empty prompt still has
	// presence. Max = viewport height minus the chrome above and the
	// counter row below (~340px reserved).
	useLayoutEffect(() => {
		const el = textareaRef.current;
		if (!el) return;
		const min = fullscreen ? Math.max(280, window.innerHeight - 280) : 280;
		const max = fullscreen ? window.innerHeight - 200 : window.innerHeight - 340;
		autosize(el, min, max);
	}, [value, fullscreen]);

	// Re-fit when the window resizes (keeps the max-cap accurate).
	useEffect(() => {
		const onResize = () => {
			const el = textareaRef.current;
			if (!el) return;
			const min = fullscreen ? Math.max(280, window.innerHeight - 280) : 280;
			const max = fullscreen ? window.innerHeight - 200 : window.innerHeight - 340;
			autosize(el, min, max);
		};
		window.addEventListener('resize', onResize);
		return () => window.removeEventListener('resize', onResize);
	}, [fullscreen]);

	const lineCount = value.split('\n').length;
	const charCount = value.length;
	const tokenEst = estimateTokens(value);

	const editor = (
		<textarea
			ref={textareaRef}
			value={value}
			onChange={(e) => onChange(e.target.value)}
			readOnly={readOnly}
			placeholder={
				readOnly
					? ''
					: 'Describe how the agent should behave.\n\nExample:\n\nYou are a helpful travel assistant. Always confirm dates before booking.'
			}
			rows={1}
			className={`block w-full font-mono text-13 leading-[1.7] text-gray-900 bg-white border border-kf-border rounded-lg p-16 focus:outline-none focus:border-primary-500 transition-colors resize-none overflow-hidden ${
				readOnly ? 'bg-gray-100 cursor-not-allowed' : ''
			}`}
		/>
	);

	const Body = (
		<div className="flex flex-col gap-12">
			<div className="flex items-start justify-between gap-12">
				<div>
					<h3 className="h6600">System Prompt</h3>
					<p className="small mt-4">
						Instructions the agent will follow on every execution.
					</p>
				</div>
				<button
					onClick={() => setFullscreen((v) => !v)}
					className="w-28 h-28 rounded inline-flex items-center justify-center text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors"
					title={fullscreen ? 'Exit fullscreen (Esc)' : 'Expand'}
				>
					{fullscreen ? (
						<svg
							className="w-16 h-16"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth={1.8}
							strokeLinecap="round"
							strokeLinejoin="round"
						>
							<path d="M8 3v4H4 M16 3v4h4 M8 21v-4H4 M16 21v-4h4" />
						</svg>
					) : (
						<svg
							className="w-16 h-16"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth={1.8}
							strokeLinecap="round"
							strokeLinejoin="round"
						>
							<path d="M3 8V3h5 M21 8V3h-5 M3 16v5h5 M21 16v5h-5" />
						</svg>
					)}
				</button>
			</div>
			{editor}
			<div className="flex items-center justify-between text-11 gap-12 px-4">
				<div className="flex items-center gap-12 text-gray-500 font-mono tabular-nums">
					<span className="flex items-center gap-4">
						<span className="text-gray-400">L</span>
						{lineCount}
					</span>
					<span className="text-gray-400">·</span>
					<span className="flex items-center gap-4">
						<span className="text-gray-400">C</span>
						{charCount.toLocaleString()}
					</span>
					{tokenEst > 0 && (
						<>
							<span className="text-gray-400">·</span>
							<span className="flex items-center gap-4">
								<span className="text-gray-400">~</span>
								{tokenEst.toLocaleString()} tok
							</span>
						</>
					)}
				</div>
				<span className="text-gray-500">Markdown supported</span>
			</div>
		</div>
	);

	if (fullscreen) {
		return (
			<div className="fixed inset-0 z-40 bg-white p-24 overflow-auto">
				<div className="max-w-[960px] mx-auto">{Body}</div>
			</div>
		);
	}
	return Body;
}
