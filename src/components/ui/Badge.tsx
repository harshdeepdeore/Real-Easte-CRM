import React from 'react';
import type { InterestLevel, PipelineStage, DealStatus, BrokeragePaymentStatus } from '../../types/crm';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'hot' | 'warm' | 'cold' | 'neutral' | 'success' | 'warning' | 'info' | 'purple';
  size?: 'sm' | 'md';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'md',
  className = '',
}) => {
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-0.5 text-xs font-medium';

  const variantClasses = {
    default: 'bg-[var(--color-surface-subtle)] text-[var(--color-ink-2)] border border-[var(--color-rule)]',
    hot: 'bg-[var(--color-danger-soft)] text-[var(--color-danger)] border border-[var(--color-danger-border)] font-medium',
    warm: 'bg-[var(--color-warn-soft)] text-[var(--color-warn)] border border-[var(--color-warn-border)] font-medium',
    cold: 'bg-[var(--color-surface-subtle)] text-[var(--color-ink-2)] border border-[var(--color-rule)] font-medium',
    neutral: 'bg-[var(--color-surface-subtle)] text-[var(--color-muted)] border border-[var(--color-rule)]',
    success: 'bg-[var(--color-success-soft)] text-[var(--color-success)] border border-[var(--color-success-border)] font-medium',
    warning: 'bg-[var(--color-warn-soft)] text-[var(--color-warn)] border border-[var(--color-warn-border)] font-medium',
    info: 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] border border-[var(--color-accent-border)] font-medium',
    purple: 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] border border-[var(--color-accent-border)] font-medium',
  }[variant];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[5px] whitespace-nowrap transition-colors duration-150 ${sizeClasses} ${variantClasses} ${className}`}
    >
      {children}
    </span>
  );
};

export const InterestBadge: React.FC<{ level: InterestLevel; size?: 'sm' | 'md'; compact?: boolean }> = ({
  level,
  size = 'md',
  compact = false,
}) => {
  switch (level) {
    case 'Hot':
      return (
        <Badge variant="hot" size={size}>
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-danger)] shrink-0" />
          {compact ? 'Hot' : 'Hot Lead'}
        </Badge>
      );
    case 'Warm':
      return (
        <Badge variant="warm" size={size}>
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-warn)] shrink-0" />
          {compact ? 'Warm' : 'Warm Lead'}
        </Badge>
      );
    case 'Cold':
      return (
        <Badge variant="cold" size={size}>
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-muted)] shrink-0" />
          {compact ? 'Cold' : 'Cold Lead'}
        </Badge>
      );
    case 'Not Interested':
      return (
        <Badge variant="neutral" size={size}>
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-muted)] shrink-0" />
          Not Interested
        </Badge>
      );
  }
};

export const PipelineBadge: React.FC<{ stage: PipelineStage; size?: 'sm' | 'md' }> = ({
  stage,
  size = 'md',
}) => {
  const stageVariantMap: Record<PipelineStage, 'default' | 'info' | 'purple' | 'warning' | 'success' | 'neutral'> = {
    New: 'info',
    Contacted: 'default',
    Qualified: 'info',
    'Visit Scheduled': 'warning',
    Visited: 'warning',
    Negotiation: 'info',
    Closed: 'success',
    Lost: 'neutral',
  };

  return (
    <Badge variant={stageVariantMap[stage] || 'default'} size={size}>
      {stage}
    </Badge>
  );
};

export const DealStatusBadge: React.FC<{ status: DealStatus; size?: 'sm' | 'md' }> = ({
  status,
  size = 'md',
}) => {
  if (status === 'Closed') {
    return <Badge variant="success" size={size}>Deal Closed</Badge>;
  }
  if (status === 'In Progress') {
    return <Badge variant="info" size={size}>In Progress</Badge>;
  }
  return <Badge variant="neutral" size={size}>Cancelled</Badge>;
};

export const PaymentStatusBadge: React.FC<{
  status: BrokeragePaymentStatus;
  size?: 'sm' | 'md';
}> = ({ status, size = 'md' }) => {
  if (status === 'Received') {
    return <Badge variant="success" size={size}>Brokerage Received</Badge>;
  }
  if (status === 'Partially Received') {
    return <Badge variant="warning" size={size}>Partially Received</Badge>;
  }
  return <Badge variant="neutral" size={size}>Brokerage Pending</Badge>;
};
