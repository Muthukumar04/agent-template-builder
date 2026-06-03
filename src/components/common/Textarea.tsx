/**
 * Textarea — mirrors Kissflow multiline input treatment
 * (kf-xg-frontend/widgets/web/src/inputs/multiline). Same border/focus tokens
 * as `Input`, just a flexible-height block.
 */

import { TextareaHTMLAttributes, forwardRef } from 'react';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
	label?: string;
	error?: string;
	helpText?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
	({ label, error, helpText, className = '', id, ...props }, ref) => {
		const textareaId = id || props.name;

		const borderColor = error
			? 'border-kf-red-500 focus-within:border-kf-red-500'
			: 'border-kf-border hover:border-gray-500 focus-within:border-primary-500';

		return (
			<div className="w-full">
				{label && (
					<label
						htmlFor={textareaId}
						className="block smallplus text-gray-700 mb-4"
					>
						{label}
						{props.required && <span className="text-kf-red-500 ml-2">*</span>}
					</label>
				)}
				<div
					className={`w-full bg-white border rounded transition-colors duration-150 ${borderColor} ${props.disabled ? 'bg-gray-100' : ''}`}
				>
					<textarea
						ref={ref}
						id={textareaId}
						className={`w-full bg-transparent border-0 outline-none resize-y px-12 py-8 text-13 text-gray-900 placeholder:text-gray-500 min-h-[96px] disabled:cursor-not-allowed disabled:text-gray-500 ${className}`}
						{...props}
					/>
				</div>
				{error && <p className="mt-4 small text-kf-red-500">{error}</p>}
				{helpText && !error && <p className="mt-4 small text-gray-500">{helpText}</p>}
			</div>
		);
	},
);

Textarea.displayName = 'Textarea';
