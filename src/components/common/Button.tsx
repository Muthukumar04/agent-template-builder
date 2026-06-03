/**
 * Button — matches Kissflow production button
 * (kf-xg-frontend/widgets/web/src/inputs/button/button.css).
 *
 * Types: primary | secondary | tertiary | error | action | text | link
 * Sizes: small | medium | base | large
 *
 * Variant mapping retained for backwards compat with our existing call sites:
 *   - `variant="danger"`  -> error
 *   - `variant="ghost"`   -> text
 *   - `variant="outlined"`-> tertiary
 */

import { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant =
	| 'primary'
	| 'secondary'
	| 'tertiary'
	| 'error'
	| 'action'
	| 'text'
	| 'link'
	// legacy aliases (kept so existing call sites still compile)
	| 'danger'
	| 'ghost'
	| 'outlined';

type ButtonSize = 'sm' | 'md' | 'lg' | 'base';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: ButtonVariant;
	size?: ButtonSize;
	loading?: boolean;
	icon?: ReactNode;
	rightIcon?: ReactNode;
	children?: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
	primary:
		'bg-primary-500 text-white border border-transparent ' +
		'hover:bg-primary-600 ' +
		'focus-visible:shadow-focus-primary ' +
		'disabled:bg-primary-100 disabled:text-primary-300 disabled:cursor-not-allowed',
	secondary:
		'bg-gray-200-dark text-gray-700 border border-transparent ' +
		'hover:bg-gray-300 ' +
		'focus-visible:shadow-focus-gray ' +
		'disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed',
	tertiary:
		'bg-transparent text-primary-500 border border-primary-500 ' +
		'hover:bg-primary-500 hover:text-white ' +
		'focus-visible:shadow-focus-primary ' +
		'disabled:text-primary-300 disabled:border-primary-200 disabled:cursor-not-allowed',
	error:
		'bg-kf-red-500 text-white border border-transparent ' +
		'hover:bg-kf-red-600 ' +
		'focus-visible:shadow-focus-error ' +
		'disabled:bg-kf-red-200 disabled:text-kf-red-400 disabled:cursor-not-allowed',
	action:
		'bg-kf-orange-500 text-white border border-transparent ' +
		'hover:bg-kf-orange-600 ' +
		'disabled:opacity-50 disabled:cursor-not-allowed',
	text:
		'bg-transparent text-primary-500 border border-transparent ' +
		'hover:bg-primary-100 ' +
		'disabled:text-gray-400 disabled:cursor-not-allowed',
	link:
		'bg-transparent text-primary-500 border-0 px-0 py-0 ' +
		'hover:text-primary-600 hover:underline ' +
		'disabled:text-gray-400 disabled:cursor-not-allowed',
	// aliases
	danger:
		'bg-kf-red-500 text-white border border-transparent ' +
		'hover:bg-kf-red-600 disabled:bg-kf-red-200 disabled:cursor-not-allowed',
	ghost:
		'bg-transparent text-gray-700 border border-transparent ' +
		'hover:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed',
	outlined:
		'bg-transparent text-primary-500 border border-primary-500 ' +
		'hover:bg-primary-500 hover:text-white disabled:cursor-not-allowed',
};

// Production sizes — sm 24px / md 30px / base 36px / lg 44px
const sizeClasses: Record<ButtonSize, string> = {
	sm: 'h-24 min-w-[80px] px-12 text-12 gap-4',
	md: 'h-[30px] min-w-[100px] px-16 text-13 gap-6',
	base: 'h-36 min-w-[120px] px-16 text-14 gap-6',
	lg: 'h-44 min-w-[160px] px-20 text-16 gap-8',
};

export function Button({
	variant = 'primary',
	size = 'md',
	loading = false,
	icon,
	rightIcon,
	children,
	className = '',
	disabled,
	type = 'button',
	...props
}: ButtonProps) {
	const baseClasses =
		'inline-flex items-center justify-center whitespace-nowrap ' +
		'font-semibold rounded ' +
		'transition-colors duration-150 ' +
		'cursor-pointer select-none focus:outline-none';

	return (
		<button
			type={type}
			className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
			disabled={disabled || loading}
			{...props}
		>
			{loading ? (
				<svg
					className="w-14 h-14 animate-spin-kf"
					viewBox="0 0 38 38"
					fill="none"
					stroke="currentColor"
				>
					<g fillRule="evenodd">
						<g transform="translate(1 1)" strokeWidth={2}>
							<circle strokeOpacity={0.4} cx={18} cy={18} r={18} />
							<path d="M36 18c0-9.94-8.06-18-18-18" />
						</g>
					</g>
				</svg>
			) : (
				icon && <span className="inline-flex items-center">{icon}</span>
			)}
			{children}
			{rightIcon && !loading && <span className="inline-flex items-center">{rightIcon}</span>}
		</button>
	);
}
