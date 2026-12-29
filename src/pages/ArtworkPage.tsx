import { useEffect } from 'react';
import { useParams, useLocation } from 'react-router-dom';

import { useAuthStore } from '@/store/useAuthStore';
import { useArtworkStore } from '@/store/useArtworkStore';

import { ArtworkImage } from '@/components/features/ArtworkDetails/ArtworkImage';
import { ArtworkInfo } from '@/components/features/ArtworkDetails/ArtworkInfo';
import { RecommendedArtworks } from '@/components/features/ArtworkDetails/RecommendedArtworks';
import { ArtworkDescription } from '@/components/features/ArtworkDetails/ArtworkDescription';
import { ArtworkOrderForm } from '@/components/features/ArtworkDetails/ArtworkOrderForm';
import { ArtworkAuthorInfo } from '@/components/features/ArtworkDetails/ArtworkAuthorInfo';

import { Loader } from '@/components/ui/Loader';
import { BackButton } from '@/components/ui/BackButton';
import { ErrorMessage } from '@/components/ui/ErrorMessage';
import { cn } from '@/utils/cn';

export const ArtworkPage = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);

  const currentArtwork = useArtworkStore((state) => state.currentArtwork);
  const fetchArtworkById = useArtworkStore((state) => state.fetchArtworkById);
  const clearCurrentArtwork = useArtworkStore((state) => state.clearCurrentArtwork);
  const isLoading = useArtworkStore((state) => state.isDetailLoading);
  const error = useArtworkStore((state) => state.detailError);

  useEffect(() => {
    if (id) fetchArtworkById(Number(id));
    return () => clearCurrentArtwork();
  }, [id, fetchArtworkById, clearCurrentArtwork]);

  const isOwnArtwork = Boolean(
    user && currentArtwork?.artist?.id && Number(user.id) === currentArtwork.artist.id,
  );
  const canPurchase = Boolean(
    currentArtwork && currentArtwork.status === 'approved' && !isOwnArtwork,
  );

  useEffect(() => {
    if (
      !isLoading &&
      isAuthenticated &&
      canPurchase &&
      location.hash === '#order-form'
    ) {
      const formElement = document.getElementById('order-form');
      if (formElement) {
        formElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [isLoading, isAuthenticated, canPurchase, location.hash]);

  if (isLoading) {
    return <Loader />;
  }

  if (error || !currentArtwork) {
    return (
      <ErrorMessage
        title="Unable to load artwork"
        message={error || 'The artwork you are looking for could not be found.'}
        onRetry={id ? () => void fetchArtworkById(Number(id)) : undefined}
        actionLabel="Back to Gallery"
        actionTo="/gallery"
      />
    );
  }

  const { title } = currentArtwork;

  return (
    <div
      className={`
        relative px-global min-h-[calc(100svh-var(--header-height))]
      `}
    >
      <div
        className={`
          border-b-[1px] border-primary -mx-global px-global
          mt-[20px] mb-[0px]
          md:mt-[48px]
          lg:mt-[80px] lg:mb-[0px]
        `}
      >
        <div className="relative w-full max-w-[1440px] mx-auto">
          <BackButton
            className={`
              hidden md:flex absolute
              left-0 top-1/2 -translate-y-1/2
              w-[16px] h-[16px]
              lg:w-[24px] lg:h-[24px]
            `}
          />
          <h2
            className={`
              font-[500] text-[52px]/[60px]
              md:text-center md:px-[28px]
              lg:px-[44px] lg:text-[min(6.25vw,90px)] lg:leading-[min(6.94vw,100px)]
            `}
          >
            {title}
          </h2>
        </div>
      </div>

      <div
        className={cn(
          'flex flex-col lg:grid lg:grid-cols-[2fr_1fr] lg:max-w-[1440px] lg:mx-auto lg:border-x lg:border-primary',
          !canPurchase && 'lg:border-b lg:mb-[48px]',
        )}
      >
        <div
          className={`
            contents
            lg:block lg:border-r lg:border-primary
          `}
        >
          <ArtworkImage
            artwork={currentArtwork}
            className={`
              order-1 h-[420px]
              lg:order-none lg:h-[min(59.02vw,850px)]
            `}
          />
          <ArtworkAuthorInfo
            artist={currentArtwork.artist}
            className={`
              order-4
              lg:order-none lg:h-[min(40.97vw,590px)]
            `}
          />
        </div>

        <div
          className={`
            contents
            lg:flex lg:flex-col
          `}
        >
          <ArtworkInfo
            artwork={currentArtwork}
            className={`
              order-2
              lg:order-none lg:h-[min(30.2vw,435px)]
            `}
          />
          <ArtworkDescription
            artwork={currentArtwork}
            className={`
              order-3 min-h-[200px]
              lg:order-none lg:min-h-0 lg:h-[min(20.48vw,295px)]
            `}
          />
          <RecommendedArtworks
            artworkId={currentArtwork.id}
            artworkCategory={currentArtwork.category}
            className={`
              order-5
              lg:order-none lg:h-[min(49.3vw,710px)]
            `}
          />
        </div>
      </div>

      {canPurchase ? (
        <ArtworkOrderForm
          artwork={currentArtwork}
          className={`
            lg:max-w-[1440px] lg:mx-auto
          `}
        />
      ) : (
        <div
          aria-hidden="true"
          className="border-t border-primary -mx-global h-[24px] md:h-[32px] lg:hidden"
        />
      )}
    </div>
  );
};