import React, { useEffect, useId } from 'react';
import { X } from 'lucide-react';

const openModalStack: string[] = [];

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'lg',
}) => {
  const modalId = useId();

  useEffect(() => {
    if (!isOpen) return;

    openModalStack.push(modalId);
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && openModalStack[openModalStack.length - 1] === modalId) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      const idx = openModalStack.lastIndexOf(modalId);
      if (idx !== -1) {
        openModalStack.splice(idx, 1);
      }
      if (openModalStack.length === 0) {
        document.body.style.overflow = 'unset';
      }
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, modalId]);

  if (!isOpen) return null;

  const maxWidthClasses = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-3xl',
    '2xl': 'max-w-4xl',
  }[maxWidth];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/35 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`modal-headline-${modalId}`}
        className={`relative w-full ${maxWidthClasses} bg-[var(--color-surface)] rounded-t-xl sm:rounded-xl shadow-[var(--shadow-popover)] border border-[var(--color-rule)] overflow-hidden sm:my-6 z-10`}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[var(--color-rule)] flex items-start justify-between gap-3 bg-[var(--color-surface)]">
          <div className="min-w-0">
            <h2
              id={`modal-headline-${modalId}`}
              className="font-display text-base sm:text-lg font-semibold text-[var(--color-ink)] tracking-tight truncate"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-[var(--color-muted)] mt-0.5 truncate">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 rounded-lg text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)] transition-colors touch-hit shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="px-5 py-4 sm:py-5 max-h-[82dvh] overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
};
