/**
 * Modal — matches Kissflow modal
 * (kf-xg-frontend/widgets/web/src/datadisplay/modal/modal.css).
 *
 * Content: 8px radius, shadow-300, white bg.
 * Header: padding 16px 20px, border-bottom 1px gray-300, h5 medium title.
 * Footer: padding 12px 20px, border-top 1px gray-300, right-aligned actions.
 * Form variant swaps the dividers for shadow-100 / shadow-100-top.
 */

import { ReactNode, useEffect } from 'react';
import { createPortal } from 'react-dom';

interface ModalProps {
	isOpen: boolean;
	onClose: () => void;
	title: string;
	children: ReactNode;
	footer?: ReactNode;
	leftActions?: ReactNode;
	size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
	type?: 'normal' | 'form';
	closeOnOutsideClick?: boolean;
}

const sizeClasses: Record<NonNullable<ModalProps['size']>, string> = {
	sm: 'max-w-[400px]',
	md: 'max-w-[520px]',
	lg: 'max-w-[720px]',
	xl: 'max-w-[960px]',
	full: 'max-w-[1200px]',
};

export function Modal({
	isOpen,
	onClose,
	title,
	children,
	footer,
	leftActions,
	size = 'md',
	type = 'normal',
	closeOnOutsideClick = false,
}: ModalProps) {
	useEffect(() => {
		const handleEscape = (e: KeyboardEvent) => {
			if (e.key === 'Escape' && isOpen) onClose();
		};
		document.addEventListener('keydown', handleEscape);
		return () => document.removeEventListener('keydown', handleEscape);
	}, [isOpen, onClose]);

	useEffect(() => {
		if (isOpen) {
			document.body.style.overflow = 'hidden';
		} else {
			document.body.style.overflow = '';
		}
		return () => {
			document.body.style.overflow = '';
		};
	}, [isOpen]);

	if (!isOpen) return null;

	const isForm = type === 'form';
	const headerBorder = isForm ? 'shadow-kf-100' : 'border-b border-kf-border';
	const footerBorder = isForm ? 'shadow-kf-100-top' : 'border-t border-kf-border';
	const titleSize = isForm ? 'text-20' : 'text-18';

	const modalNode = (
		<div className="fixed inset-0 z-50 overflow-y-auto animate-fade-in">
			<div
				className="fixed inset-0"
				style={{ backgroundColor: 'var(--kf-color-overlay-gray)' }}
				onClick={closeOnOutsideClick ? onClose : undefined}
				aria-hidden="true"
			/>

			<div className="flex min-h-full items-center justify-center p-16">
				<div
					className={`relative bg-white rounded-modal shadow-kf-300 w-full ${sizeClasses[size]} animate-modal-in flex flex-col max-h-[calc(100vh-32px)]`}
					onClick={(e) => e.stopPropagation()}
					role="dialog"
					aria-modal="true"
				>
					<div
						className={`flex items-center justify-between px-20 py-16 z-10 ${headerBorder}`}
					>
						<h2
							className={`font-medium ${titleSize} text-gray-900 leading-[1.56] tracking-[-0.3px]`}
						>
							{title}
						</h2>
						<button
							onClick={onClose}
							className="p-6 rounded text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors"
							aria-label="Close"
						>
							<svg
								className="w-16 h-16"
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

					<div className="px-20 py-20 flex-1 overflow-y-auto">{children}</div>

					{(footer || leftActions) && (
						<div className={`flex items-center px-20 py-12 z-10 ${footerBorder}`}>
							<div className="flex items-center gap-12">{leftActions}</div>
							<div className="flex-1" />
							<div className="flex items-center gap-16">{footer}</div>
						</div>
					)}
				</div>
			</div>
		</div>
	);

	return createPortal(modalNode, document.body);
}
