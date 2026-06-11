import type { ComplaintStatus, ComplaintPriority, ComplaintCategory } from '../../types';

type BadgeVariant = 'status' | 'priority' | 'category' | 'custom';

interface BadgeProps {
  variant?: BadgeVariant;
  status?: ComplaintStatus;
  priority?: ComplaintPriority;
  category?: ComplaintCategory;
  color?: string;
  label?: string;
  dot?: boolean;
}

// Normalize to lowercase for matching
function normalizeStatus(s: string): string {
  return s.toLowerCase().replace(/\s+/g, '-');
}

function normalizeCategory(s: string): string {
  return s.toLowerCase();
}

function normalizePriority(s: string): string {
  return s.toLowerCase();
}

const statusConfig: Record<string, { bg: string; text: string; dot: string; label: string }> = {
  'pending': { bg: 'bg-warning-100', text: 'text-warning-700', dot: 'bg-warning-500', label: 'Pending' },
  'in-progress': { bg: 'bg-primary-100', text: 'text-primary-700', dot: 'bg-primary-500', label: 'In Progress' },
  'resolved': { bg: 'bg-success-100', text: 'text-success-700', dot: 'bg-success-500', label: 'Resolved' },
  'rejected': { bg: 'bg-danger-100', text: 'text-danger-700', dot: 'bg-danger-500', label: 'Rejected' },
};

const priorityConfig: Record<string, { bg: string; text: string; label: string }> = {
  'low': { bg: 'bg-slate-100', text: 'text-slate-600', label: 'Low' },
  'medium': { bg: 'bg-warning-100', text: 'text-warning-700', label: 'Medium' },
  'high': { bg: 'bg-orange-100', text: 'text-orange-700', label: 'High' },
  'urgent': { bg: 'bg-danger-100', text: 'text-danger-700', label: 'Urgent' },
};

const categoryConfig: Record<string, { bg: string; text: string; label: string }> = {
  'technical': { bg: 'bg-blue-100', text: 'text-blue-700', label: 'Technical' },
  'administrative': { bg: 'bg-purple-100', text: 'text-purple-700', label: 'Administrative' },
  'urgent': { bg: 'bg-danger-100', text: 'text-danger-700', label: 'Urgent' },
  'financial': { bg: 'bg-emerald-100', text: 'text-emerald-700', label: 'Financial' },
  'infrastructure': { bg: 'bg-amber-100', text: 'text-amber-700', label: 'Infrastructure' },
  'academic': { bg: 'bg-cyan-100', text: 'text-cyan-700', label: 'Academic' },
  'other': { bg: 'bg-slate-100', text: 'text-slate-600', label: 'Other' },
};

export default function Badge({ variant = 'custom', status, priority, category, label, dot = true }: BadgeProps) {
  let config = { bg: 'bg-slate-100', text: 'text-slate-600', dot: 'bg-slate-400', label: label || '' };

  if (variant === 'status' && status) {
    const key = normalizeStatus(status);
    const found = statusConfig[key];
    if (found) config = { ...config, ...found };
  } else if (variant === 'priority' && priority) {
    const key = normalizePriority(priority);
    const found = priorityConfig[key];
    if (found) config = { ...config, ...found, dot: 'bg-current' };
  } else if (variant === 'category' && category) {
    const key = normalizeCategory(category);
    const found = categoryConfig[key];
    if (found) config = { ...config, ...found, dot: 'bg-current' };
  }

  return (
    <span
      className={`
        inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold
        ${config.bg} ${config.text}
      `}
    >
      {dot && variant === 'status' && (
        <span className={`w-1.5 h-1.5 rounded-full ${config.dot} animate-pulse-soft`} />
      )}
      {config.label}
    </span>
  );
}
