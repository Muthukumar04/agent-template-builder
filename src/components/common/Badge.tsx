/**
 * Badge — small status chip. Production doesn't have a generic Badge
 * primitive; this is a Kissflow-flavored approximation using the secondary
 * palette tokens so it harmonizes with Toast/Button colors.
 */

type BadgeVariant = 'success' | 'warning' | 'error' | 'info' | 'gray' | 'agent';

interface BadgeProps {
	children: string | undefined | null;
	variant?: BadgeVariant;
	className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
	success: 'bg-kf-green-100 text-kf-green-600',
	warning: 'bg-kf-yellow-100 text-kf-yellow-600',
	error:   'bg-kf-red-100 text-kf-red-600',
	info:    'bg-primary-100 text-primary-600',
	gray:    'bg-gray-200 text-gray-700',
	agent:   'bg-kf-purple-100 text-kf-purple-600',
};

export function Badge({ children, variant = 'gray', className = '' }: BadgeProps) {
	return (
		<span
			className={`inline-flex items-center px-8 py-2 rounded-full text-11 leading-[1.64] font-semibold ${variantClasses[variant]} ${className}`}
		>
			{children || 'Unknown'}
		</span>
	);
}

export function getStatusBadgeVariant(status: string | undefined | null): BadgeVariant {
	if (!status) return 'gray';
	switch (status.toLowerCase()) {
		case 'published':
		case 'live':
		case 'completed':
		case 'success':
			return 'success';
		case 'draft':
		case 'pending':
		case 'running':
			return 'warning';
		case 'deprecated':
		case 'failed':
		case 'error':
			return 'error';
		default:
			return 'gray';
	}
}
