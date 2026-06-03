/**
 * Toast notification container — top-right placement, matches
 * production's `notification.config({ placement: "topRight" })`.
 */

import { Toast } from './Toast';
import type { Toast as ToastModel } from '../../hooks/useToast';

interface ToastContainerProps {
	toasts: ToastModel[];
	onRemove: (id: string) => void;
}

export function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
	return (
		<div className="fixed top-16 right-16 z-50 flex flex-col gap-8 max-w-sm">
			{toasts.map((toast) => (
				<Toast
					key={toast.id}
					id={toast.id}
					type={toast.type}
					message={toast.message}
					onRemove={onRemove}
				/>
			))}
		</div>
	);
}
