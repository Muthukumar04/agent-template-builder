/**
 * Input — matches Kissflow singleline
 * (kf-xg-frontend/widgets/web/src/inputs/singleline/singleline.css).
 *
 * Default height 36px, 1px border gray-300, 4px radius, white bg.
 * Hover -> border gray-500. Focus -> border primary-500.
 * Error -> border kf-red-500 with red label/help.
 */

import { InputHTMLAttributes, forwardRef, ReactNode } from 'react';

interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'prefix'> {
	label?: string;
	error?: string;
	helpText?: string;
	prefix?: ReactNode;
	suffix?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
	({ label, error, helpText, prefix, suffix, className = '', id, ...props }, ref) => {
		const inputId = id || props.name;

		const borderColor = error
			? 'border-kf-red-500 focus-within:border-kf-red-500'
			: 'border-kf-border hover:border-gray-500 focus-within:border-primary-500';

		return (
			<div className="w-full">
				{label && (
					<label
						htmlFor={inputId}
						className="block smallplus text-gray-700 mb-4"
					>
						{label}
						{props.required && <span className="text-kf-red-500 ml-2">*</span>}
					</label>
				)}
				<div
					className={`flex items-center w-full h-36 px-12 bg-white border rounded transition-colors duration-150 ${borderColor} ${props.disabled ? 'bg-gray-100 cursor-not-allowed' : ''}`}
				>
					{prefix && <span className="flex items-center text-gray-500 mr-8 flex-shrink-0">{prefix}</span>}
					<input
						ref={ref}
						id={inputId}
						className={`flex-1 bg-transparent border-0 outline-none text-13 text-gray-900 placeholder:text-gray-500 disabled:cursor-not-allowed disabled:text-gray-500 ${className}`}
						{...props}
					/>
					{suffix && <span className="flex items-center text-gray-500 ml-8 flex-shrink-0">{suffix}</span>}
				</div>
				{error && <p className="mt-4 small text-kf-red-500">{error}</p>}
				{helpText && !error && <p className="mt-4 small text-gray-500">{helpText}</p>}
			</div>
		);
	},
);

Input.displayName = 'Input';
