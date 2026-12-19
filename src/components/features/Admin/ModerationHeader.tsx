import type { ModerationTab } from '@/types/moderation';
import { MODERATION_TABS } from '@/constants/moderation';
import { cn } from '@/utils/cn';
import { formatSlashDateTime } from '@/utils/formatDate';

interface ModerationHeaderProps {
  activeTab: ModerationTab;
  onTabChange: (tab: ModerationTab) => void;
  counts: Record<ModerationTab, number>;
  lastUpdatedAt: string | null;
  onRefresh: () => void;
  isRefreshing?: boolean;
}

// #region Constants & Styles
const TAB_BUTTON_BASE = `
  flex items-center justify-center gap-[8px]
  py-[12px] px-[8px]
  text-[11px]/[14px] font-[500] uppercase tracking-[1px]
  cursor-pointer outline-none transition-colors duration-200
  first:border-r first:border-primary
  md:py-[14px] md:text-[12px]/[16px]
  lg:py-[16px] lg:gap-[10px] lg:text-[13px]/[18px]
  xl:text-[14px]/[18px]
`;

const TAB_COUNTER_BASE = `
  inline-flex items-center justify-center
  min-w-[18px] h-[18px] px-[4px]
  text-[10px]/[1] border
  md:min-w-[20px] md:h-[20px] md:text-[11px]/[1]
`;
// #endregion

export const ModerationHeader = ({
  activeTab,
  onTabChange,
  counts,
  lastUpdatedAt,
  onRefresh,
  isRefreshing = false,
}: ModerationHeaderProps) => {
  return (
    <header className="mb-[20px] lg:mb-[28px]">
      <div className="lg:flex lg:items-end lg:justify-between lg:gap-[24px]">
        <div>
          <h2 className="text-[22px]/[28px] font-[500] text-primary md:text-[26px]/[32px] lg:text-[30px]/[36px]">
            Moderation
          </h2>
          <p className="mt-[4px] text-[12px]/[16px] text-muted md:text-[13px]/[18px] lg:text-[14px]/[20px]">
            New artworks and artist applications waiting for review
          </p>
        </div>

        <div className="mt-[10px] flex flex-wrap items-center gap-[12px] lg:mt-0 lg:shrink-0">
          <p className="text-[10px]/[14px] uppercase tracking-[1px] text-muted md:text-[11px]/[16px]">
            LAST UPDATE:{' '}
            {lastUpdatedAt ? formatSlashDateTime(lastUpdatedAt) : '—'}
          </p>
          <button
            type="button"
            disabled={isRefreshing}
            onClick={onRefresh}
            className="text-[10px]/[14px] md:text-[11px]/[16px] font-[500] uppercase tracking-[1px] text-primary underline underline-offset-[3px] hover:opacity-70 transition-opacity cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isRefreshing ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Moderation sections"
        className="mt-[16px] grid grid-cols-2 border border-primary lg:mt-[24px]"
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
