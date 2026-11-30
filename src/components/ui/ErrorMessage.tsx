import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';

interface ErrorMessageProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
  actionLabel?: string;
  actionTo?: string;
  compact?: boolean;
  className?: string;
}

// #region Constants & Styles
const ACTION_BASE = `
  inline-flex items-center justify-center
  px-[24px] py-[12px] border border-primary
  text-[12px]/[16px] font-[500] uppercase tracking-[1px]
  transition-opacity duration-300 hover:opacity-75 cursor-pointer
`;
// #endregion

export const ErrorMessage = ({
  title = 'Something went wrong',
  message,
  onRetry,
  retryLabel = 'Try Again',
  actionLabel,
  actionTo,
  compact = false,
  className = '',
}: ErrorMessageProps) => {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center text-center px-global',
        compact
          ? 'py-[48px] md:py-[72px]'
          : 'min-h-[calc(100svh-var(--header-height))] py-[64px]',
        className,
      )}
    >
      <h2
        className={cn(
          'font-[500] uppercase tracking-[1.5px] text-primary',
          compact
            ? 'text-[16px]/[22px] md:text-[20px]/[26px]'
            : 'text-[22px]/[28px] md:text-[28px]/[36px]',
        )}
      >
        {title}
      </h2>

      {message && (
        <p
          className={cn(
            'mt-[12px] max-w-[480px] font-[300] text-muted',
            compact
              ? 'text-[12px]/[18px] md:text-[14px]/[20px]'
              : 'text-[14px]/[20px] md:text-[15px]/[22px]',
          )}
        >
          {message}
        </p>
      )}

      {(onRetry || (actionLabel && actionTo)) && (
        <div className="mt-[28px] flex flex-wrap items-center justify-center gap-[12px]">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className={cn(ACTION_BASE, 'bg-primary text-background')}
            >
              {retryLabel}
            </button>
          )}

          {actionLabel && actionTo && (
            <Link
              to={actionTo}
              className={cn(ACTION_BASE, 'bg-background text-primary')}
            >
              {actionLabel}
            </Link>
          )}
        </div>
      )}
    </div>
  );
};
