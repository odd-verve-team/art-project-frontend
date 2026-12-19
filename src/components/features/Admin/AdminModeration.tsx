import { useEffect, useRef, useState } from 'react';

import { useModerationStore } from '@/store/useModerationStore';
import type {
  ModerationDecision,
  ModerationSort,
  ModerationStatusFilter,
  ModerationTab,
} from '@/types/moderation';
import { cn } from '@/utils/cn';

import { Loader } from '@/components/ui/Loader';
import { ModerationHeader } from './ModerationHeader';
import { ModerationToolbar } from './ModerationToolbar';
import { ModerationPaintingCard } from './ModerationPaintingCard';
import { ModerationArtistCard } from './ModerationArtistCard';

export const AdminModeration = () => {
  const {
    activeTab,
    statusFilter,
    sort,
    artworks,
    artistApplications,
    artworkCounts,
    artistCounts,
    lastUpdatedAt,
    isLoading,
    submittingId,
    error,
    initModeration,
    refreshModeration,
    setActiveTab,
    setStatusFilter,
    setSort,
    approveOrRejectArtwork,
    approveOrRejectArtist,
  } = useModerationStore();

  const [expandedId, setExpandedId] = useState<number | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const listTopRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void initModeration();
  }, [initModeration]);

  const currentCounts =
    activeTab === 'paintings' ? artworkCounts : artistCounts;
  const activeItemsLength =
    activeTab === 'paintings' ? artworks.length : artistApplications.length;

  const scrollAfterModeration = (elementId: string) => {
    const scrollDelay = statusFilter === 'all' ? 220 : 0;

    window.setTimeout(() => {
      const targetElement =
        statusFilter === 'all'
          ? document.getElementById(elementId)
          : listTopRef.current;

      targetElement?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, scrollDelay);
  };

  const handleTabChange = (tab: ModerationTab) => {
    setExpandedId(null);
    setActiveTab(tab);

    const sectionTop = sectionRef.current?.getBoundingClientRect().top ?? 0;
    if (sectionTop < 0) {
      sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleStatusChange = (status: ModerationStatusFilter) => {
    setExpandedId(null);
    setStatusFilter(status);
  };

  const handleSortChange = (nextSort: ModerationSort) => {
    setExpandedId(null);
    setSort(nextSort);
  };

  const handleToggleCard = (id: number) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const handleModeratePainting = async (
    id: number,
    nextStatus: ModerationDecision,
  ) => {
    const isSuccess = await approveOrRejectArtwork(id, nextStatus);
    if (!isSuccess) return;

    setExpandedId(null);
    scrollAfterModeration(`moderation-painting-${id}`);
  };

  const handleModerateArtist = async (
    id: number,
    nextStatus: ModerationDecision,
  ) => {
    const isSuccess = await approveOrRejectArtist(id, nextStatus);
    if (!isSuccess) return;

    setExpandedId(null);
    scrollAfterModeration(`moderation-artist-${id}`);
  };

  return (
    <section
      ref={sectionRef}
      id="admin-moderation"
      className="scroll-mt-[24px] border border-primary p-[16px_8px] md:p-[24px] lg:border-none lg:p-0"
    >
      <ModerationHeader
        activeTab={activeTab}
        onTabChange={handleTabChange}
        counts={{
          paintings: artworkCounts.all,
          artists: artistCounts.all,
        }}
        lastUpdatedAt={lastUpdatedAt}
        onRefresh={() => void refreshModeration()}
        isRefreshing={isLoading}
      />

      <ModerationToolbar
        activeTab={activeTab}
        statusFilter={statusFilter}
        onStatusChange={handleStatusChange}
        counts={currentCounts}
        sort={sort}
        onSortChange={handleSortChange}
        showingCount={activeItemsLength}
        totalCount={currentCounts.all}
      />

      <div ref={listTopRef} className="scroll-mt-[100px]">
        {error && (
          <div className="mb-[16px] border border-primary p-[24px] text-center lg:border-none">
            <p className="text-red-500 text-[12px] uppercase font-[500] tracking-[1px]">
              {error}
            </p>
          </div>
        )}

        {isLoading && activeItemsLength === 0 ? (
          <div className="py-[48px]">
            <Loader text="Loading moderation queue..." compact />
          </div>
        ) : activeTab === 'paintings' ? (
          artworks.length > 0 ? (
            <div
              className={cn(
                isLoading &&
                  'opacity-60 pointer-events-none transition-opacity',
              )}
            >
              {artworks.map((artwork) => (
                <ModerationPaintingCard
                  key={artwork.id}
                  artwork={artwork}
                  isOpen={expandedId === artwork.id}
                  isSubmitting={submittingId === artwork.id}
                  onToggle={() => handleToggleCard(artwork.id)}
                  onModerate={handleModeratePainting}
                />
              ))}
            </div>
          ) : !error ? (
            <div className="p-[24px] text-center">
              <p className="text-primary text-[12px] uppercase font-[500] tracking-[1px]">
                No paintings match the selected filter.
              </p>
            </div>
          ) : null
        ) : artistApplications.length > 0 ? (
          <div
            className={cn(
              isLoading && 'opacity-60 pointer-events-none transition-opacity',
            )}
          >
            {artistApplications.map((artist) => (
              <ModerationArtistCard
                key={artist.id}
                artist={artist}
                isOpen={expandedId === artist.id}
                isSubmitting={submittingId === artist.id}
                onToggle={() => handleToggleCard(artist.id)}
                onModerate={handleModerateArtist}
              />
            ))}
          </div>
        ) : !error ? (
          <div className="p-[24px] text-center">
            <p className="text-primary text-[12px] uppercase font-[500] tracking-[1px]">
              No artist applications match the selected filter.
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
};
