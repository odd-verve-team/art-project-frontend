import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useNotificationsStore } from '@/store/useNotificationsStore';
import { Loader } from '@/components/ui/Loader';
import { ErrorMessage } from '@/components/ui/ErrorMessage';

import ArrowIcon from '@/assets/social-arrow-icon.svg';
import { formatDate } from '@/utils/formatDate';
import { cn } from '@/utils/cn';

// #region Constants & Styles
const TEXT_BASE = 'font-[500] tracking-[1px] uppercase';

const DATE_CLASS = cn(
  TEXT_BASE,
  'text-muted text-[10px]/[24px] shrink-0 md:text-[11px]/[24px] lg:text-[12px]/[24px]',
);

const TITLE_CLASS = cn(
  TEXT_BASE,
  'text-[12px]/[24px] hover:text-muted transition-colors duration-300 md:text-[14px]/[24px] lg:text-[16px]/[24px]',
);

const CONTENT_CLASS = cn(
  TEXT_BASE,
  'pt-[16px] pb-[20px] text-primary text-[10px]/[16px] font-[300] whitespace-pre-line',
  'md:pt-[8px] md:pl-[48px] md:text-[11px]/[18px]',
  'lg:pt-[4px] lg:pb-[24px] lg:pl-[56px] lg:text-[12px]/[20px]',
);
// #endregion

export const ProfileNotifications = () => {
  const shouldReduceMotion = useReducedMotion();
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const fetchNotifications = useNotificationsStore((state => state.fetchNotifications));
  const notifications = useNotificationsStore((state => state.notifications));
  const isLoading = useNotificationsStore((state) => state.isLoading);
  const error = useNotificationsStore((state) => state.error);

  const toggleNotification = (index: number) => {
    setExpandedIndex((prev) => (prev === index ? null : index));
  };

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  let content;

  if (isLoading && notifications.length === 0) {
    content = (
      <div className="min-h-[100px] flex justify-center items-center">
        <Loader text="Loading notifications..." compact />
      </div>
    );
  } else if (error && notifications.length === 0) {
    content = (
      <ErrorMessage
        compact
        title="Failed to load notifications"
        message={error}
        onRetry={() => void fetchNotifications()}
      />
    );
  } else if (notifications.length === 0) {
    content = (
      <div className="min-h-[100px] flex items-center justify-center text-center p-[24px]">
        <p className="text-primary text-[12px] uppercase font-[500] tracking-[1px]">
          You have no notifications yet
        </p>
      </div>
    );
  } else {
    content = notifications.map((item, index) => {
      const isOpen = expandedIndex === index;
      const hasBorder = index !== notifications.length - 1;

      return (
        <div
          key={`${item.created_at}-${index}`}
          className={cn(
            'flex flex-col items-start',
            hasBorder && 'border-b border-primary',
          )}
        >
          <button
            type="button"
            disabled={!item.message_body}
            aria-expanded={item.message_body ? isOpen : undefined}
            onClick={() => item.message_body && toggleNotification(index)}
            className={cn(
              `w-full flex flex-col items-start text-left p-[8px_16px] outline-none
              focus-visible:ring-1 focus-visible:ring-primary
              md:flex-row md:items-center md:gap-[20px]
              lg:py-[16px] lg:px-[8px] lg:gap-[24px]`,
              item.message_body ? 'cursor-pointer' : 'cursor-default',
            )}
          >
            <span className={DATE_CLASS}>{formatDate(item.created_at)}</span>

            <div className="w-full flex justify-between items-start gap-[8px] flex-1 min-w-0">
              <div
                className={`
                  ${TITLE_CLASS}
                  ${isOpen ? 'text-muted whitespace-normal' : 'text-primary truncate'}
                `}
              >
                {item.title}
              </div>

              {item.message_body && (
                <img
                  src={ArrowIcon}
                  aria-hidden="true"
                  className={cn(
                    'w-[8px] h-[8px] mt-[8px] shrink-0 invert transition-transform duration-300 ease-in-out motion-reduce:transition-none',
                    '-rotate-45',
                    isOpen && 'rotate-[135deg]',
                  )}
                />
              )}
            </div>
          </button>

          <AnimatePresence initial={false}>
            {isOpen && item.message_body && (
              <motion.div
                key={`notification-body-${index}`}
                initial={
                  shouldReduceMotion
                    ? { height: 'auto', opacity: 1 }
                    : { height: 0, opacity: 0 }
                }
                animate={{
                  height: 'auto',
                  opacity: 1,
                  transition: shouldReduceMotion
                    ? { duration: 0 }
                    : { duration: 0.25, ease: 'easeInOut' },
                }}
                exit={
                  shouldReduceMotion
                    ? { height: 0, opacity: 0, transition: { duration: 0 } }
                    : {
                        height: 0,
                        opacity: 0,
                        transition: { duration: 0.2, ease: 'easeOut' },
                      }
                }
                className="w-full overflow-hidden px-[16px] lg:px-[8px]"
              >
                <div className={CONTENT_CLASS}>{item.message_body}</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      );
    });
  }

  return (
    <section id="profile-notifications" className="mb-[32px] lg:mb-0">
      <div
        className={`
          border border-primary p-[16px_8px]
          md:p-[24px]
          lg:border-none lg:p-0
        `}
      >
        {content}
      </div>
    </section>
  );
};