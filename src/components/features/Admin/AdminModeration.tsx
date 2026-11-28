import { useState } from 'react';

import { ModerationHeader } from '@/components/features/Admin/ModerationHeader';
import { ModerationToolbar } from '@/components/features/Admin/ModerationToolbar';

import {
  type ModerationCounts,
  type ModerationSort,
  type ModerationStatusFilter,
  type ModerationTab,
} from '@/types/moderation';

const PREVIEW_COUNTS: Record<ModerationTab, ModerationCounts> = {
  paintings: { all: 5, pending: 3, approved: 1, rejected: 1 },
  artists: { all: 4, pending: 2, approved: 1, rejected: 1 },
};

const PREVIEW_LAST_UPDATE = '2026-11-28T12:00:00Z';

export const AdminModeration = () => {
  const [activeTab, setActiveTab] = useState<ModerationTab>('paintings');
  const [statusFilter, setStatusFilter] = useState<ModerationStatusFilter>('all');
  const [sort, setSort] = useState<ModerationSort>('date_desc');
  const [, setExpandedId] = useState<number | null>(null);

  const currentCounts = PREVIEW_COUNTS[activeTab];
  const showingCount = currentCounts[statusFilter];

  const handleTabChange = (tab: ModerationTab) => {
    setActiveTab(tab);
    setStatusFilter('all');
    setExpandedId(null);
  };

  const handleStatusChange = (status: ModerationStatusFilter) => {
    setStatusFilter(status);
    setExpandedId(null);
  };

  const handleSortChange = (nextSort: ModerationSort) => {
    setSort(nextSort);
    setExpandedId(null);
  };

  return (
    <section
      id="admin-moderation"
      className="border border-primary p-[16px_8px] md:p-[24px] lg:border-none lg:p-0"
    >
      <ModerationHeader
        activeTab={activeTab}
        onTabChange={handleTabChange}
        counts={{
          paintings: PREVIEW_COUNTS.paintings.all,
          artists: PREVIEW_COUNTS.artists.all,
        }}
        lastUpdatedAt={PREVIEW_LAST_UPDATE}
      />

      <ModerationToolbar
        activeTab={activeTab}
        statusFilter={statusFilter}
        onStatusChange={handleStatusChange}
        counts={currentCounts}
        sort={sort}
        onSortChange={handleSortChange}
        showingCount={showingCount}
        totalCount={currentCounts.all}
      />

      <p className="py-[24px] text-[11px]/[16px] uppercase tracking-[1px] text-muted">
        Queue preview: {activeTab} · {statusFilter} · {sort}
      </p>
    </section>
  );
};
