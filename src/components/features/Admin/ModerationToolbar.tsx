import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import type {
  ModerationCounts,
  ModerationSort,
  ModerationStatusFilter,
  ModerationTab,
} from '@/types/moderation';
import {
  ARTIST_SORT_OPTIONS,
  MODERATION_STATUS_OPTIONS,
  PAINTING_SORT_OPTIONS,
} from '@/constants/moderation';
import { cn } from '@/utils/cn';

import ArrowIcon from '@/assets/social-arrow-icon.svg';

interface ModerationToolbarProps {
  activeTab: ModerationTab;
  statusFilter: ModerationStatusFilter;
  onStatusChange: (status: ModerationStatusFilter) => void;
  counts: ModerationCounts;
  sort: ModerationSort;
  onSortChange: (sort: ModerationSort) => void;
  showingCount: number;
  totalCount: number;
}

// #region Constants & Styles
const SECTION_LABEL = `
  block text-[10px]/[14px] font-[500] uppercase tracking-[1px] text-muted
`;

const STATUS_PILL_BASE = `
  px-[10px] py-[6px]
  border border-primary
  text-[10px]/[14px] font-[500] uppercase tracking-[1px]
  cursor-pointer outline-none transition-colors duration-200
`;

const SORT_TRIGGER_STYLE = `
  w-full flex items-center justify-between gap-[8px]
  pb-[8px] border-b border-primary
  text-[11px]/[16px] font-[500] uppercase tracking-[1px] text-primary
  cursor-pointer outline-none
`;

const SORT_OPTION_BASE = `
  w-full px-[12px] py-[10px] text-left
  text-[11px]/[16px] font-[500] uppercase tracking-[1px]
  cursor-pointer outline-none transition-colors duration-150
`;
// #endregion

export const ModerationToolbar = ({
  activeTab,
  statusFilter,
  onStatusChange,
  counts,
  sort,
  onSortChange,
  showingCount,
  totalCount,
}: ModerationToolbarProps) => {
  const [isSortOpen, setIsSortOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const sortOptions =
    activeTab === 'paintings' ? PAINTING_SORT_OPTIONS : ARTIST_SORT_OPTIONS;
  const selectedSortLabel =
    sortOptions.find((option) => option.value === sort)?.label ??
    sortOptions[0].label;

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsSortOpen(false);
      }
    }

    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsSortOpen(false);
      }
    }

    if (isSortOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isSortOpen]);

  const handleSortSelect = (value: ModerationSort) => {
    onSortChange(value);
    setIsSortOpen(false);
  };

  return (
    <div className="mb-[16px]">
      <div className="mb-[16px]">
        <span className={SECTION_LABEL}>STATUS</span>

        <div className="mt-[8px] flex flex-wrap gap-[8px]">
          {MODERATION_STATUS_OPTIONS.map((option) => {
            const isActive = statusFilter === option.value;

            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onStatusChange(option.value)}
                className={cn(
                  STATUS_PILL_BASE,
                  isActive
                    ? 'bg-primary text-background'
                    : 'bg-background text-primary hover:opacity-70',
                )}
              >
                <span>{option.label}</span>
                <span
                  className={cn(
                    'ml-[4px]',
                    isActive ? 'opacity-80' : 'text-muted',
                  )}
                >
                  {counts[option.value]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mb-[16px]">
        <span className={SECTION_LABEL}>SORT BY</span>

        <div ref={dropdownRef} className="relative mt-[6px]">
          <button
            type="button"
            onClick={() => setIsSortOpen((prev) => !prev)}
            className={SORT_TRIGGER_STYLE}
          >
            <span>{selectedSortLabel}</span>
            <img
              src={ArrowIcon}
              aria-hidden="true"
              className={cn(
                'w-[8px] h-[8px] invert transition-transform duration-300 ease-in-out',
                '-rotate-45',
                isSortOpen && 'rotate-[135deg]',
              )}
            />
          </button>

          <AnimatePresence>
            {isSortOpen && (
              <motion.div
                key="moderation-sort-menu"
                initial={{ height: 0, opacity: 0 }}
                animate={{
                  height: 'auto',
                  opacity: 1,
                  transition: { duration: 0.2, ease: 'easeInOut' },
                }}
                exit={{
                  height: 0,
                  opacity: 0,
                  transition: { duration: 0.15, ease: 'easeOut' },
                }}
                className="absolute left-0 right-0 top-full mt-[4px] z-30 overflow-hidden bg-background border border-primary"
              >
                {sortOptions.map((option) => {
                  const isSelected = sort === option.value;

                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => handleSortSelect(option.value)}
                      className={cn(
                        SORT_OPTION_BASE,
                        isSelected
                          ? 'bg-primary text-background'
                          : 'bg-background text-primary hover:bg-primary/5',
                      )}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="pb-[12px] border-b border-primary">
        <p className="text-[10px]/[14px] uppercase tracking-[1px] text-muted">
          SHOWING {showingCount} OF {totalCount}
        </p>
      </div>
    </div>
  );
};
