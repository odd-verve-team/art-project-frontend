import type { ModerationTab } from '@/types/moderation';
import { MODERATION_TABS } from '@/constants/moderation';
import { cn } from '@/utils/cn';
import { formatSlashDateTime } from '@/utils/formatDate';

interface ModerationHeaderProps {
  activeTab: ModerationTab;
  onTabChange: (tab: ModerationTab) => void;
  counts: Record<ModerationTab, number>;
  lastUpdatedAt: string;
}

// #region Constants & Styles
const TAB_BUTTON_BASE = `
  flex items-center justify-center gap-[8px]
  py-[12px] px-[8px]
  text-[11px]/[14px] font-[500] uppercase tracking-[1px]
  cursor-pointer outline-none transition-colors duration-200
  first:border-r first:border-primary
`;

const TAB_COUNTER_BASE = `
  inline-flex items-center justify-center
  min-w-[18px] h-[18px] px-[4px]
  text-[10px]/[1] border
`;
// #endregion

export const ModerationHeader = ({
  activeTab,
  onTabChange,
  counts,
  lastUpdatedAt,
}: ModerationHeaderProps) => {
  return (
    <header className="mb-[20px]">
      <div>
        <h2 className="text-[22px]/[28px] font-[500] text-primary">
          Moderation
        </h2>
        <p className="mt-[4px] text-[12px]/[16px] text-muted">
          New artworks and artist applications waiting for review
        </p>
        <p className="mt-[10px] text-[10px]/[14px] uppercase tracking-[1px] text-muted">
          LAST UPDATE: {formatSlashDateTime(lastUpdatedAt)}
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Moderation sections"
        className="mt-[16px] grid grid-cols-2 border border-primary"
      >
        {MODERATION_TABS.map((tab) => {
          const isActive = activeTab === tab.value;

          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onTabChange(tab.value)}
              className={cn(
                TAB_BUTTON_BASE,
                isActive
                  ? 'bg-primary text-background'
                  : 'bg-background text-primary hover:opacity-70',
              )}
            >
              <span>{tab.label}</span>
              <span
                className={cn(
                  TAB_COUNTER_BASE,
                  isActive ? 'border-background/60' : 'border-primary/40',
                )}
              >
                {counts[tab.value]}
              </span>
            </button>
          );
        })}
      </div>
    </header>
  );
};
