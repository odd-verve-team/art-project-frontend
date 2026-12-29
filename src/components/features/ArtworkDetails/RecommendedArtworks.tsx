import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { artworksApi } from '@/services/api';
import { formatSlashDate } from '@/utils/formatDate';
import type { Artwork, ArtworkCategory } from '@/types/artwork';

import ArrowIcon from '@/assets/social-arrow-icon.svg';
import { Loader } from '@/components/ui/Loader';

interface Props {
  artworkId: number;
  artworkCategory: ArtworkCategory;
  className?: string;
}

export const RecommendedArtworks = ({
  artworkId,
  artworkCategory,
  className = '',
}: Props) => {
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const fetchRecommended = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await artworksApi.getAll({
          category: artworkCategory,
          limit: 5,
        });

        if (isMounted) {
          const data = response.data
            .filter((art) => art.id !== artworkId)
            .slice(0, 4);
          setArtworks(data);
        }
      } catch {
        if (isMounted) {
          setError('Failed to load recommendations');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchRecommended();

    return () => {
      isMounted = false;
    };
  }, [artworkCategory, artworkId]);

  const renderCard = (artwork: Artwork) => {
    const { title, image_url: image, id, created_at } = artwork;
    const date = formatSlashDate(created_at) || 'xx/xx/xxxx';

    return (
      <div key={id} className="flex flex-col gap-[16px]">
        <div className="text-muted text-[16px] lg:text-[min(1.11vw,16px)] font-[300] text-right">
          {date}
        </div>

        <Link to={`/gallery/${id}`} className="flex flex-col gap-[16px] group">
          <div className="w-full aspect-[4/5] overflow-hidden">
            <img
              src={image}
              alt={title}
              className={`
                w-full h-full object-cover 
                transition-transform duration-500 ease-out 
                group-hover:scale-105
              `}
            />
          </div>

          <div className="flex justify-between items-start">
            <span
              title={title}
              className={`
                text-primary text-[16px]/[24px] lg:text-[min(1.11vw,16px)] lg:leading-[min(1.66vw,24px)] font-[500] 
                tracking-[1px] uppercase pr-[8px] line-clamp-1
                transition-colors duration-300 group-hover:text-primary/70
              `}
            >
              {title}
            </span>
            <img
              src={ArrowIcon}
              aria-hidden="true"
              className={`
                w-[10px] h-[10px] invert mt-[6px] mr-[5px] shrink-0 
                transition-all duration-300 group-hover:opacity-70 
                group-hover:translate-x-[2px] group-hover:-translate-y-[2px]
              `}
            />
          </div>
        </Link>
      </div>
    );
  };

  const renderExploreCard = () => (
    <div className="flex flex-col gap-[16px]">
      <div
        aria-hidden="true"
        className="invisible select-none text-[16px] lg:text-[min(1.11vw,16px)] font-[300]"
      >
        00/00/0000
      </div>

      <div className="flex flex-col gap-[16px]">
        <div className="w-full aspect-[4/5] flex items-center justify-center p-[16px] text-center">
          <Link
            to="/gallery"
            className={`
              inline-block text-primary text-[14px]/[20px]
              lg:text-[min(1.11vw,16px)] lg:leading-[min(1.52vw,22px)]
              font-[500] tracking-[1px] uppercase
              transition-[scale,color] duration-500 ease-in-out
              hover:scale-105 hover:text-primary/70
            `}
          >
            Explore Gallery
          </Link>
        </div>

        <div
          aria-hidden="true"
          className={`
            invisible select-none text-[16px]/[24px]
            lg:text-[min(1.11vw,16px)] lg:leading-[min(1.66vw,24px)] font-[500]
          `}
        >
          &nbsp;
        </div>
      </div>
    </div>
  );

  let content;

  if (isLoading) {
    content = (
      <div className="h-full flex justify-center pt-[26px] lg:items-center lg:pt-0">
        <Loader text="Loading..." compact />
      </div>
    );
  } else if (error) {
    content = (
      <div className="h-full flex items-center justify-center px-[16px] pt-[26px] lg:pt-0">
        <p className="text-primary text-[14px] uppercase font-[600] tracking-[1px]">
          {error}
        </p>
      </div>
    );
  } else if (artworks.length === 0) {
    content = (
      <div className="h-full flex flex-col items-center justify-center gap-[16px] text-center px-[16px] py-[26px] md:py-[40px] lg:py-0">
        <p className="text-primary text-[14px] lg:text-[16px] uppercase font-[600] tracking-[1px]">
          No similar artworks found
        </p>
        <Link
          to="/gallery"
          className={`
            border border-primary px-[20px] py-[10px]
            text-[12px]/[18px] font-[500] uppercase tracking-[1px] text-primary
            transition-colors duration-300 hover:bg-primary hover:text-background
          `}
        >
          Explore Gallery
        </Link>
      </div>
    );
  } else {
    const mobileArtworks = artworks.slice(0, 2);
    const showDesktopExploreCard = artworks.length === 1 || artworks.length === 3;
    const hasTwoDesktopRows =
      artworks.length + (showDesktopExploreCard ? 1 : 0) > 2;

    const mobileView = (
      <div
        className={`
          grid grid-cols-2 gap-[16px] md:gap-[24px]
          max-w-[400px] md:max-w-[540px] mx-auto
          px-[12px] md:px-[24px] pt-[12px] pb-[38px] md:py-[28px]
        `}
      >
        {mobileArtworks.map(renderCard)}
        {mobileArtworks.length === 1 && renderExploreCard()}
      </div>
    );

    const desktopView = (
      <div
        className={`
          relative h-full flex flex-col py-[24px] lg:py-[min(1.66vw,24px)]
          ${hasTwoDesktopRows ? 'justify-start' : 'justify-center'}
        `}
      >
        {hasTwoDesktopRows && (
          <div
            className={`
              absolute top-0 bottom-0 left-[calc(50%-0.5px)]
              w-[1px] bg-primary pointer-events-none
            `}
          />
        )}

        <div
          className={`
            grid grid-cols-2 gap-y-[24px] px-[24px] lg:gap-y-[min(1.66vw,24px)] lg:px-[min(1.66vw,24px)]
            gap-x-[24px] lg:gap-x-[min(3.33vw,48px)]
          `}
        >
          {artworks.map(renderCard)}
          {showDesktopExploreCard && renderExploreCard()}
        </div>
      </div>
    );

    content = (
      <>
        <div className="block lg:hidden">{mobileView}</div>
        <div className="hidden lg:block lg:h-full">{desktopView}</div>
      </>
    );
  }

  return (
    <section
      className={`
        border-primary -mx-global px-global
        lg:mx-0 lg:px-0
        ${className}
      `}
    >
      <div
        className={`
          h-full border-x border-primary
          lg:border-x-0
        `}
      >
        {content}
      </div>
    </section>
  );
};
