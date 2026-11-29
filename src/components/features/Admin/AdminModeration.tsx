import { useMemo, useRef, useState } from 'react';

import { MOCK_ARTISTS_DETAILS } from '@/mocks/data/artistsData';
import { MOCK_ARTWORKS } from '@/mocks/data/artworksData';
import type { Artwork, ArtworkCategory, ArtworkStatus } from '@/types/artwork';
import type {
  ArtistApplication,
  ModerationCounts,
  ModerationSort,
  ModerationStatusFilter,
  ModerationTab,
} from '@/types/moderation';
import type { ApplicationStatus } from '@/types/user';

import { ModerationHeader } from './ModerationHeader';
import { ModerationToolbar } from './ModerationToolbar';
import { ModerationPaintingCard } from './ModerationPaintingCard';
import { ModerationArtistCard } from './ModerationArtistCard';

const PREVIEW_LAST_UPDATE = '2026-11-23T12:00:00Z';

const PREVIEW_PAINTING_STATUSES: ArtworkStatus[] = [
  'pending',
  'pending',
  'pending',
  'approved',
  'rejected',
];

const INITIAL_PREVIEW_PAINTINGS: Artwork[] = MOCK_ARTWORKS.slice(0, 5).map(
  (artwork, index) => ({
    ...artwork,
    status: PREVIEW_PAINTING_STATUSES[index] ?? 'pending',
  }),
);

const PREVIEW_ARTIST_STATUSES: ApplicationStatus[] = [
  'pending',
  'pending',
  'approved',
  'rejected',
];

const PREVIEW_ARTIST_PHONES = [
  '+380 50 123 45 67',
  '+44 20 7946 0958',
  '+359 2 987 6543',
  '+380 67 890 12 34',
];

const PREVIEW_ARTIST_POSTAL_CODES = ['01001', 'SW1A 1AA', '1000', '79000'];

const INITIAL_PREVIEW_ARTISTS: ArtistApplication[] = Object.values(
  MOCK_ARTISTS_DETAILS,
)
  .slice(0, 4)
  .map((artist, index) => ({
    id: artist.id,
    first_name: artist.first_name,
    last_name: artist.last_name,
    email: artist.email ?? '',
    phone_number: PREVIEW_ARTIST_PHONES[index] ?? null,
    avatar_url: artist.image_url,
    address: {
      country: artist.address.country,
      city: artist.address.city,
      postal_code: PREVIEW_ARTIST_POSTAL_CODES[index] ?? '',
    },
    bio: artist.bio,
    statement: artist.statement,
    style: artist.style,
    art_categories: (artist.art_categories ?? []) as ArtworkCategory[],
    social_media: artist.social_media,
    application_status: PREVIEW_ARTIST_STATUSES[index] ?? 'pending',
    created_at: artist.created_at ?? PREVIEW_LAST_UPDATE,
  }));

export const AdminModeration = () => {
  const [activeTab, setActiveTab] = useState<ModerationTab>('paintings');
  const [statusFilter, setStatusFilter] =
    useState<ModerationStatusFilter>('all');
  const [sort, setSort] = useState<ModerationSort>('date_desc');
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [paintings, setPaintings] = useState<Artwork[]>(
    INITIAL_PREVIEW_PAINTINGS,
  );
  const [artists, setArtists] = useState<ArtistApplication[]>(
    INITIAL_PREVIEW_ARTISTS,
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

  const artistCounts = useMemo<ModerationCounts>(
    () => ({
      all: artists.length,
      pending: artists.filter((item) => item.application_status === 'pending')
        .length,
      approved: artists.filter((item) => item.application_status === 'approved')
        .length,
      rejected: artists.filter((item) => item.application_status === 'rejected')
        .length,
    }),
    [artists],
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

  const visibleArtists = useMemo(() => {
    const filtered =
      statusFilter === 'all'
        ? artists
        : artists.filter((item) => item.application_status === statusFilter);

    return [...filtered].sort((a, b) => {
      const diff =
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      return sort === 'date_desc' ? -diff : diff;
    });
  }, [artists, statusFilter, sort]);

  const currentCounts =
    activeTab === 'paintings' ? paintingCounts : artistCounts;
  const showingCount =
    activeTab === 'paintings' ? visiblePaintings.length : visibleArtists.length;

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
    scrollAfterModeration(`moderation-painting-${id}`);
  };

  const handleModerateArtist = (
    id: number,
    nextStatus: 'approved' | 'rejected',
  ) => {
    setArtists((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, application_status: nextStatus } : item,
      ),
    );
    setLastUpdatedAt(new Date().toISOString());
    setExpandedId(null);
    scrollAfterModeration(`moderation-artist-${id}`);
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
          artists: artistCounts.all,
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
        ) : visibleArtists.length > 0 ? (
          <div>
            {visibleArtists.map((artist) => (
              <ModerationArtistCard
                key={artist.id}
                artist={artist}
                isOpen={expandedId === artist.id}
                onToggle={() => handleToggleCard(artist.id)}
                onModerate={handleModerateArtist}
              />
            ))}
          </div>
        ) : (
          <p className="py-[24px] text-[11px]/[16px] uppercase tracking-[1px] text-muted">
            No artist applications match the selected filter.
          </p>
        )}
      </div>
    </section>
  );
};
