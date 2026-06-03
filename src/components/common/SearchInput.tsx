/**
 * SearchInput — matches Kissflow search
 * (kf-xg-frontend/widgets/web/src/inputs/search/search.css).
 *
 * Same border/focus tokens as Input, search icon prefix, optional clear
 * suffix that surfaces while a value is present.
 */

import { InputHTMLAttributes, forwardRef } from 'react';

interface SearchInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
	value: string;
	onChange: (value: string) => void;
	onClear?: () => void;
	width?: string;
}

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
	({ value, onChange, onClear, placeholder = 'Search', width, className = '', ...props }, ref) => {
		return (
			<div
				className={`flex items-center h-36 px-12 bg-white border border-kf-border rounded transition-colors duration-150 hover:border-gray-500 focus-within:border-primary-500 ${className}`}
				style={width ? { width } : undefined}
			>
				<svg
					className="w-16 h-16 text-gray-500 mr-8 flex-shrink-0"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth={1.6}
				>
					<circle cx={11} cy={11} r={7} />
					<path d="M21 21l-4.35-4.35" strokeLinecap="round" />
				</svg>
				<input
					ref={ref}
					type="text"
					value={value}
					onChange={(e) => onChange(e.target.value)}
					placeholder={placeholder}
					className="flex-1 bg-transparent border-0 outline-none text-13 font-medium text-gray-900 placeholder:text-gray-500"
					{...props}
				/>
				{value && (
					<button
						type="button"
						onClick={() => {
							onChange('');
							onClear?.();
						}}
						className="flex-shrink-0 ml-8 text-gray-500 hover:text-gray-900 transition-colors"
						aria-label="Clear search"
					>
						<svg
							className="w-12 h-12"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth={2}
							strokeLinecap="round"
							strokeLinejoin="round"
						>
							<path d="M6 18L18 6M6 6l12 12" />
						</svg>
					</button>
				)}
			</div>
		);
	},
);

SearchInput.displayName = 'SearchInput';
