import { useGalleryFetch } from '@/hooks/useGalleryFetch';

import { ArtworkGrid } from '@/components/features/Artworks/ArtworkGrid';
import { GalleryToolbar } from '@/components/features/Gallery/GalleryToolbar';
import { Loader } from '@/components/ui/Loader';
import { ErrorMessage } from '@/components/ui/ErrorMessage';

export const GalleryPage = () => {
  const { galleryArtworks, meta, isLoading, error, loadMore, retry } =
    useGalleryFetch();

  const isInitialLoading = isLoading && galleryArtworks.length === 0;

  return (
    <div>
      <h2
        className={`
          bg-primary text-center text-background font-[700] uppercase
          pt-[100px] pb-[100px] text-[52px]
          md:pt-[60px] md:pb-[80px] md:text-[100px]
          lg:pt-[80px] lg:pb-[110px] lg:text-[140px]
        `}
      >
        gallery
      </h2>

      <div className="w-full px-global">
        <div className="max-w-[1440px] mx-auto w-full">
          <div
            className={`
              my-[24px]
              md:bg-background md:my-[28px] md:p-[28px] md:border-[1px] md:border-primary
              lg:my-[32px] lg:p-[32px]
            `}
          >
            <GalleryToolbar />

            <div
              className={`
                bg-background md:bg-transparent
                border-primary border-[1px] px-[8px] py-[16px]
                md:border-none md:p-0
              `}
            >
              {isInitialLoading ? (
                <Loader text="Loading artworks..." />
              ) : error && galleryArtworks.length === 0 ? (
                <ErrorMessage
                  compact
                  title="Failed to load artworks"
                  message={error}
                  onRetry={retry}
                />
              ) : galleryArtworks.length > 0 ? (
                <>
                  {error && (
                    <p
                      role="alert"
                      className="mb-[16px] text-red-500 text-[12px] uppercase font-[500] tracking-[1px] text-center"
                    >
                      {error}
                    </p>
                  )}
                  <ArtworkGrid artworks={galleryArtworks} />
                </>
              ) : (
                <div className="flex flex-col items-center justify-center py-[80px] md:py-[120px] text-center text-primary select-none">
                  <span className="text-[20px] md:text-[28px] font-[200] uppercase tracking-[1px]">
                    No artworks found
                  </span>
                  <span className="text-[12px] md:text-[14px] font-[300] mt-[12px] opacity-60">
                    Try adjusting your filters to discover more works.
                  </span>
                </div>
              )}
            </div>
          </div>

          {meta &&
            meta.page < meta.totalPages &&
            galleryArtworks.length > 0 && (
              <div
                className={`
                flex justify-center items-center min-h-[44px]
                pb-[24px]
                lg:pt-[30px] lg:pb-[62px]
              `}
              >
                {isLoading && !isInitialLoading ? (
                  <Loader compact text="" />
                ) : (
                  <button
                    onClick={loadMore}
                    className={`
                    text-primary font-[300] uppercase transition-opacity
                    duration-300 hover:opacity-70
                    text-[16px]/[24px]
                    lg:text-[24px]
                  `}
                  >
                    See More
                  </button>
                )}
              </div>
            )}
        </div>
      </div>
    </div>
  );
};
