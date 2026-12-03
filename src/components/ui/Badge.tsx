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
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs font-medium';

  const variantClasses = {
    default: 'bg-slate-100 text-slate-700 border border-slate-200',
    hot: 'bg-rose-50 text-rose-700 border border-rose-200/80 font-semibold',
    warm: 'bg-amber-50 text-amber-700 border border-amber-200/80 font-semibold',
    cold: 'bg-sky-50 text-sky-700 border border-sky-200/80 font-semibold',
    neutral: 'bg-slate-100 text-slate-600 border border-slate-200',
    success: 'bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold',
    warning: 'bg-amber-50 text-amber-800 border border-amber-200 font-semibold',
    info: 'bg-indigo-50 text-indigo-700 border border-indigo-200 font-semibold',
    purple: 'bg-purple-50 text-purple-700 border border-purple-200 font-semibold',
  }[variant];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full transition-colors ${sizeClasses} ${variantClasses} ${className}`}
    >
      {children}
    </span>
  );
};

export const InterestBadge: React.FC<{ level: InterestLevel; size?: 'sm' | 'md' }> = ({
  level,
  size = 'md',
}) => {
  switch (level) {
    case 'Hot':
      return (
        <Badge variant="hot" size={size}>
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
          Hot Lead
        </Badge>
      );
    case 'Warm':
      return (
        <Badge variant="warm" size={size}>
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
          Warm Lead
        </Badge>
      );
    case 'Cold':
      return (
        <Badge variant="cold" size={size}>
          <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
          Cold Lead
        </Badge>
      );
    case 'Not Interested':
      return (
        <Badge variant="neutral" size={size}>
          <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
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
    Qualified: 'purple',
    'Visit Scheduled': 'warning',
    Visited: 'warning',
    Negotiation: 'purple',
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
