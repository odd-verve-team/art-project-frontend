import { useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';

import { useFavoritesStore } from '@/store/useFavoritesStore';

import type { UserDetail } from '@/types/user';

import { Loader } from '@/components/ui/Loader';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { ArtworkGrid } from '@/components/features/Artworks/ArtworkGrid';

export const ProfileFavorites = () => {
  const { user } = useOutletContext<{ user: UserDetail | null }>();

  const favorites = useFavoritesStore((state) => state.favorites);
  const hasLoaded = useFavoritesStore((state) => state.hasLoaded);
  const isLoading = useFavoritesStore((state) => state.isLoading);
  const error = useFavoritesStore((state) => state.error);
  const fetchFavorites = useFavoritesStore((state) => state.fetchFavorites);

  const artworks = favorites.map((item) => item.artwork);

  useEffect(() => {
    if (!hasLoaded && !isLoading) {
      void fetchFavorites();
    }
  }, [hasLoaded, isLoading, fetchFavorites]);

  if (!user) return null;

  let content;

  if (isLoading && favorites.length === 0) {
    content = (
      <div className="min-h-[100px] flex justify-center items-center">
        <Loader text="Loading favorites..." compact />
      </div>
    );
  } else if (error && favorites.length === 0) {
    content = (
      <ErrorMessage
        compact
        title="Failed to load favorites"
        message={error}
        onRetry={() => void fetchFavorites()}
      />
    );
  } else if (favorites.length === 0) {
    content = (
      <div className="min-h-[100px] flex items-center justify-center text-center p-[24px]">
        <p className="text-primary text-[12px] uppercase font-[500] tracking-[1px]">
          You haven't liked any artworks yet
        </p>
      </div>
    );
  } else {
    content = (
      <>
        {error && (
          <p
            role="alert"
            className="mb-[16px] text-red-500 text-[12px] uppercase font-[500] tracking-[1px] text-center"
          >
            {error}
          </p>
        )}
        <ArtworkGrid artworks={artworks} />
      </>
    );
  }

  return (
    <section id="profile-favorites">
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
