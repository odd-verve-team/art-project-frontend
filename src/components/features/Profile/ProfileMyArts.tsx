import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';

import { artistsApi } from '@/services/api';
import { useAppStore } from '@/store/useAppStore';
import { useArtworkStore } from '@/store/useArtworkStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { getFullName } from '@/utils/getFullName';

import { Loader } from '@/components/ui/Loader';
import { ProfileArtsGrid } from './ProfileArtsGrid';

import type { UserDetail, UserProfile } from '@/types/user';
import type { ArtistArtworkListItem } from '@/types/artwork';

export const ProfileMyArts = () => {
  const { user, profile } = useOutletContext<{
    user: UserDetail | null;
    profile: UserProfile;
  }>();

  const [artworks, setArtworks] = useState<ArtistArtworkListItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [actingId, setActingId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const markArtworkSoldInCache = useArtworkStore(
    (state) => state.markArtworkSoldInCache,
  );
  const removeArtworkFromCache = useArtworkStore(
    (state) => state.removeArtworkFromCache,
  );
  const removeFavoriteLocally = useFavoritesStore(
    (state) => state.removeFavoriteLocally,
  );
  const openModal = useAppStore((state) => state.openModal);

  useEffect(() => {
    if (!user) return;

    let isCancelled = false;

    const fetchArtistArtworks = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const data = await artistsApi.getArtworks();
        if (!isCancelled) {
          setArtworks(data);
        }
      } catch (err) {
        if (!isCancelled) {
          const message =
            err instanceof Error ? err.message : 'Failed to load artworks';
          setError(message);
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    fetchArtistArtworks();

    return () => {
      isCancelled = true;
    };
  }, [user]);

  const handleMarkSold = async (id: number) => {
    setActingId(id);
    setActionError(null);

    try {
      await artistsApi.markArtworkAsSold(id);
      setArtworks((prev) =>
        prev.map((art) => (art.id === id ? { ...art, status: 'sold' } : art)),
      );
      markArtworkSoldInCache(id);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to mark artwork as sold';
      setActionError(message);
    } finally {
      setActingId(null);
    }
  };

  const handleDelete = async (id: number) => {
    setActingId(id);
    setActionError(null);

    try {
      await artistsApi.deleteArtwork(id);
      setArtworks((prev) => prev.filter((art) => art.id !== id));
      removeArtworkFromCache(id);
      removeFavoriteLocally(id);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to delete artwork';
      setActionError(message);
    } finally {
      setActingId(null);
    }
  };

  if (!user) return null;

  const availableSlots = user.artworks_limit ?? profile.artworks_limit ?? 5;
  const usedSlots = artworks.filter(
    (artwork) => artwork.status === 'approved' || artwork.status === 'pending',
  ).length;
  const isLimitReached = !isLoading && !error && usedSlots >= availableSlots;

  const newArtBtnClass = `
    flex items-center justify-center w-full py-[12px]
    border border-primary text-primary
    text-[16px] font-[500] uppercase
    md:py-[14px] md:text-[18px]
    lg:py-[16px] lg:text-[20px]
  `;

  return (
    <div className="flex flex-col gap-[16px] md:gap-[20px] lg:gap-[24px]">
      {isLoading || isLimitReached ? (
        <button
          type="button"
          disabled
          className={`${newArtBtnClass} opacity-50 cursor-not-allowed`}
        >
          + New Art
        </button>
      ) : (
        <Link
          to="/profile/arts/new"
          className={`${newArtBtnClass} transition-all hover:opacity-70 hover:bg-gray-100 duration-300`}
        >
          + New Art
        </Link>
      )}

      {isLimitReached && (
        <div className="flex flex-col items-center gap-[8px] border border-primary/40 px-[16px] py-[12px] text-center">
          <p className="text-primary text-[11px]/[16px] md:text-[12px]/[18px] uppercase font-[500] tracking-[0.5px]">
            {`Active artwork limit reached (${usedSlots} / ${availableSlots}). Mark an approved work as sold, delete an active submission, or contact administration to increase your limit.`}
          </p>
          <button
            type="button"
            onClick={() => openModal('contact-us')}
            className="text-primary text-[11px] md:text-[12px] uppercase font-[600] tracking-[1px] underline underline-offset-[4px] hover:opacity-70 transition-opacity cursor-pointer"
          >
            Contact administration
          </button>
        </div>
      )}

      {actionError && (
        <p
          role="alert"
          className="text-red-500 text-[12px] uppercase font-[500] tracking-[1px] text-center"
        >
          {actionError}
        </p>
      )}

      {isLoading ? (
        <Loader text="Loading artworks..." />
      ) : error ? (
        <div className="border border-primary p-[24px] text-center lg:border-none">
          <p className="text-red-500 text-[12px] uppercase font-[500] tracking-[1px]">
            {error}
          </p>
        </div>
      ) : artworks.length > 0 ? (
        <ProfileArtsGrid
          artworks={artworks}
          artistName={getFullName(
            profile.first_name,
            profile.last_name,
            'User Name',
          )}
          availableSlots={availableSlots}
          actingId={actingId}
          onMarkSold={(id) => void handleMarkSold(id)}
          onDelete={(id) => void handleDelete(id)}
        />
      ) : (
        <div className="border border-primary p-[24px] text-center lg:border-none">
          <p className="text-primary text-[12px] uppercase font-[500] tracking-[1px]">
            You haven't uploaded any artworks yet.
          </p>
        </div>
      )}
    </div>
  );
};
