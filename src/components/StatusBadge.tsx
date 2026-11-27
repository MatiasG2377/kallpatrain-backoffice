import type { ReactNode } from 'react';

type BadgeVariant = 'neutral' | 'magma' | 'success' | 'warning' | 'error' | 'info';

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: 'bg-bg-elevated text-text-secondary border-border-subtle',
  magma: 'bg-magma/15 text-magma-soft border-magma/35',
  success: 'bg-status-success/15 text-status-success border-status-success/35',
  warning: 'bg-status-warning/15 text-status-warning border-status-warning/35',
  error: 'bg-status-error/15 text-status-error border-status-error/35',
  info: 'bg-status-info/15 text-status-info border-status-info/35',
};

interface IStatusBadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

export function StatusBadge({ children, variant = 'neutral', className = '' }: IStatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-tight ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
