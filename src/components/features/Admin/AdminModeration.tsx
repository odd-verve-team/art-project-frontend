import { useMemo, useRef, useState } from 'react';

import { MOCK_ARTWORKS } from '@/mocks/data/artworksData';
import type { Artwork, ArtworkStatus } from '@/types/artwork';
import type {
  ModerationCounts,
  ModerationSort,
  ModerationStatusFilter,
  ModerationTab,
} from '@/types/moderation';

import { ModerationHeader } from './ModerationHeader';
import { ModerationToolbar } from './ModerationToolbar';
import { ModerationPaintingCard } from './ModerationPaintingCard';

const PREVIEW_STATUSES: ArtworkStatus[] = [
  'pending',
  'pending',
  'pending',
  'approved',
  'rejected',
];

const INITIAL_PREVIEW_PAINTINGS: Artwork[] = MOCK_ARTWORKS.slice(0, 5).map(
  (artwork, index) => ({
    ...artwork,
    status: PREVIEW_STATUSES[index] ?? 'pending',
  }),
);

const PREVIEW_ARTIST_COUNTS: ModerationCounts = {
  all: 4,
  pending: 2,
  approved: 1,
  rejected: 1,
};

const PREVIEW_LAST_UPDATE = '2026-11-23T12:00:00Z';

export const AdminModeration = () => {
  const [activeTab, setActiveTab] = useState<ModerationTab>('paintings');
  const [statusFilter, setStatusFilter] =
    useState<ModerationStatusFilter>('all');
  const [sort, setSort] = useState<ModerationSort>('date_desc');
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [paintings, setPaintings] = useState<Artwork[]>(
    INITIAL_PREVIEW_PAINTINGS,
  );
  const [lastUpdatedAt, setLastUpdatedAt] = useState(PREVIEW_LAST_UPDATE);
  const listTopRef = useRef<HTMLDivElement>(null);

  const paintingCounts = useMemo<ModerationCounts>(
    () => ({
      all: paintings.length,
      pending: paintings.filter((item) => item.status === 'pending').length,
      approved: paintings.filter((item) => item.status === 'approved').length,
      rejected: paintings.filter((item) => item.status === 'rejected').length,
    }),
    [paintings],
  );

  const visiblePaintings = useMemo(() => {
    const filtered =
      statusFilter === 'all'
        ? paintings
        : paintings.filter((item) => item.status === statusFilter);

    return [...filtered].sort((a, b) => {
      const diff =
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      return sort === 'date_desc' ? -diff : diff;
    });
  }, [paintings, statusFilter, sort]);

  const currentCounts =
    activeTab === 'paintings' ? paintingCounts : PREVIEW_ARTIST_COUNTS;
  const showingCount =
    activeTab === 'paintings'
      ? visiblePaintings.length
      : currentCounts[statusFilter];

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

  const handleToggleCard = (id: number) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const handleModeratePainting = (
    id: number,
    nextStatus: 'approved' | 'rejected',
  ) => {
    setPaintings((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: nextStatus } : item,
      ),
    );
    setLastUpdatedAt(new Date().toISOString());
    setExpandedId(null);

    const scrollDelay = statusFilter === 'all' ? 220 : 0;

    window.setTimeout(() => {
      const targetElement =
        statusFilter === 'all'
          ? document.getElementById(`moderation-painting-${id}`)
          : listTopRef.current;

      targetElement?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, scrollDelay);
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
          paintings: paintingCounts.all,
          artists: PREVIEW_ARTIST_COUNTS.all,
        }}
        lastUpdatedAt={lastUpdatedAt}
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

      <div ref={listTopRef} className="scroll-mt-[100px]">
        {activeTab === 'paintings' ? (
          visiblePaintings.length > 0 ? (
            <div>
              {visiblePaintings.map((artwork) => (
                <ModerationPaintingCard
                  key={artwork.id}
                  artwork={artwork}
                  isOpen={expandedId === artwork.id}
                  onToggle={() => handleToggleCard(artwork.id)}
                  onModerate={handleModeratePainting}
                />
              ))}
            </div>
          ) : (
            <p className="py-[24px] text-[11px]/[16px] uppercase tracking-[1px] text-muted">
              No paintings match the selected filter.
            </p>
          )
        ) : (
          <p className="py-[24px] text-[11px]/[16px] uppercase tracking-[1px] text-muted">
            Artists queue preview: {statusFilter} · {sort}
          </p>
        )}
      </div>
    </section>
  );
};
