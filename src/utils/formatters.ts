/**
 * Formatting utility functions.
 */

/**
 * Format a date string for display.
 */
export function formatDate(dateString: string | undefined): string {
  if (!dateString) return '-';

  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateString;
  }
}

/**
 * Format a relative time string (e.g., "2 hours ago").
 */
export function formatRelativeTime(dateString: string | undefined): string {
  if (!dateString) return '-';

  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffSecs / 60);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays > 7) {
      return formatDate(dateString);
    } else if (diffDays > 0) {
      return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    } else if (diffHours > 0) {
      return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    } else if (diffMins > 0) {
      return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    } else {
      return 'Just now';
    }
  } catch {
    return dateString;
  }
}

/**
 * Truncate text with ellipsis.
 */
export function truncate(text: string | undefined, maxLength: number): string {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
}

/**
 * Format JSON for display with syntax highlighting classes.
 */
export function formatJson(value: unknown): string {
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

/**
 * Convert snake_case or camelCase to Title Case.
 */
export function toTitleCase(str: string | undefined | null): string {
  if (!str) return '';
  return str
    .replace(/_/g, ' ')
    .replace(/([A-Z])/g, ' $1')
    .replace(/^\s/, '')
    .replace(/\s+/g, ' ')
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

/**
 * Get status badge color based on status value.
 */
export function getStatusColor(status: string | undefined | null): string {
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

/**
 * Agent icon color -> Tailwind class mapping.
 */
const ICON_COLOR_MAP: Record<string, { bg: string; text: string }> = {
  '#F59E0B': { bg: 'bg-amber-100', text: 'text-amber-600' },
  '#EC4899': { bg: 'bg-pink-100', text: 'text-pink-600' },
  '#14B8A6': { bg: 'bg-teal-100', text: 'text-teal-600' },
  '#2E6BFA': { bg: 'bg-primary-100', text: 'text-primary-600' },
  '#8B5CF6': { bg: 'bg-violet-100', text: 'text-violet-600' },
  '#EF4444': { bg: 'bg-red-100', text: 'text-red-600' },
};

// Default colors to cycle through for agents without an Icon
const DEFAULT_ICON_COLORS = ['#F59E0B', '#EC4899', '#14B8A6', '#2E6BFA', '#8B5CF6', '#EF4444'];

/**
 * Get Tailwind classes for an agent icon color.
 */
export function getIconStyle(color?: string): { bg: string; text: string } {
  if (color && ICON_COLOR_MAP[color]) {
    return ICON_COLOR_MAP[color];
  }
  return { bg: 'bg-gray-100', text: 'text-gray-600' };
}

/**
 * Get a deterministic icon color based on index (for agents without explicit Icon).
 */
export function getDefaultIconColor(index: number): string {
  return DEFAULT_ICON_COLORS[index % DEFAULT_ICON_COLORS.length];
}
