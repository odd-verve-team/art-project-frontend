import { useEffect, useMemo, useState } from 'react';

import type { ArtistArtworkMin } from '@/types/artist';
import type { Artwork } from '@/types/artwork';
import { ArtworkCard } from './ArtworkCard';

const getColumnsCount = () => {
  return window.innerWidth >= 1024 ? 3 : 2;
};

export const ArtworkGrid = ({ artworks }: { artworks: (Artwork | ArtistArtworkMin)[] }) => {
  const [columnsCount, setColumnsCount] = useState<number>(getColumnsCount);

  useEffect(() => {
    const handleResize = () => {
      const newCount = getColumnsCount();
      if (newCount !== columnsCount) {
        setColumnsCount(newCount);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [columnsCount]);

  const columns: (Artwork | ArtistArtworkMin)[][] = useMemo(() => {
    if (!Array.isArray(artworks)) return [];

    const columnWrappers: (Artwork | ArtistArtworkMin)[][] = Array.from(
      { length: columnsCount },
      () => [],
    );
    const columnHeights: number[] = new Array(columnsCount).fill(0);

    artworks.forEach((art) => {
      const width =
        art.image_width ||
        ('painting_width' in art ? art.painting_width : 0) ||
        1;
      const height =
        art.image_height ||
        ('painting_height' in art ? art.painting_height : 0) ||
        1;
      const ratio = height / width;

      const minH = Math.min(...columnHeights);
      const index = columnHeights.indexOf(minH);

      columnWrappers[index].push(art);
      columnHeights[index] += ratio;
    });

    return columnWrappers;
  }, [artworks, columnsCount]);

  return (
    <div
      className={`
        grid 
        gap-[8px] 
        md:gap-[16px] 
        lg:gap-[24px]
      `}
      style={{
        gridTemplateColumns: `repeat(${columnsCount}, minmax(0, 1fr))`,
      }}
    >
      {columns.map((column, index) => (
        <div
          key={index}
          className={`
            flex 
            flex-col 
            gap-[8px] 
            md:gap-[16px] 
            lg:gap-[24px]
          `}
        >
          {column.map((artwork) => (
            <ArtworkCard key={artwork.id} artwork={artwork} />
          ))}
        </div>
      ))}
    </div>
  );
};
