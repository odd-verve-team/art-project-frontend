import { ProfileArtCard } from '@/components/features/Profile/ProfileArtCard';
import type { ArtistArtworkListItem } from '@/types/artwork';

interface Props {
  artworks: ArtistArtworkListItem[];
  artistName: string;
  availableSlots: number;
  actingId: number | null;
  onMarkSold: (id: number) => void;
  onDelete: (id: number) => void;
}

const getSortedArtworks = (artworksList: ArtistArtworkListItem[]) => {
  return [
    ...artworksList.filter((artwork) => artwork.status === 'approved'),
    ...artworksList.filter((artwork) => artwork.status === 'pending'),
    ...artworksList.filter((artwork) => artwork.status === 'sold'),
    ...artworksList.filter((artwork) => artwork.status === 'rejected'),
  ];
};

export const ProfileArtsGrid = ({
  artworks,
  artistName,
  availableSlots,
  actingId,
  onMarkSold,
  onDelete,
}: Props) => {
  const sortedArtworks = getSortedArtworks(artworks);
  const usedSlots = artworks.filter(
    (artwork) => artwork.status === 'approved' || artwork.status === 'pending',
  ).length;

  return (
    <div
      className={`
        flex flex-col p-[8px] border border-primary
        md:p-[16px]
        lg:border-none lg:p-0
      `}
    >
      <div
        className={`
          mb-[8px] text-primary text-[12px]/[24px] 
          font-[500] tracking-[1px] uppercase
          md:text-[14px]/[24px]
          lg:mb-[12px] lg:text-[16px]/[24px]
        `}
      >
        <span>{`arts ${usedSlots} / ${availableSlots}`}</span>
      </div>
      <div className="flex flex-col gap-[12px] md:gap-[18px] lg:gap-[24px]">
        {sortedArtworks.map((artwork) => (
          <ProfileArtCard
            key={artwork.id}
            artwork={artwork}
            artistName={artistName}
            isActing={actingId === artwork.id}
            onMarkSold={onMarkSold}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  );
};