import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getArtworkStatusMeta } from '@/utils/getArtworkStatusMeta';
import { formatSlashDate } from '@/utils/formatDate';
import { getMediumLabel } from '@/utils/formatArtworkLabels';
import { cn } from '@/utils/cn';
import type { ArtistArtworkListItem } from '@/types/artwork';

interface Props {
  artwork: ArtistArtworkListItem;
  artistName: string;
  isActing?: boolean;
  onMarkSold?: (id: number) => void;
  onDelete?: (id: number) => void;
}

const ACTION_BTN_BASE = `
  px-[10px] py-[4px] border border-primary
  text-[10px]/[14px] font-[500] uppercase tracking-[1px]
  transition-opacity duration-200 cursor-pointer
  hover:opacity-75 disabled:opacity-50 disabled:cursor-not-allowed
  md:px-[12px] md:py-[5px] md:text-[11px]/[14px]
  lg:px-[14px] lg:py-[6px] lg:text-[12px]/[16px]
`;

export const ProfileArtCard = ({
  artwork,
  artistName,
  isActing = false,
  onMarkSold,
  onDelete,
}: Props) => {
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  const {
    id,
    image_url: image,
    title,
    year,
    medium,
    status,
    created_at,
    painting_width,
    painting_height,
  } = artwork;

  const size = `${painting_width}x${painting_height} cm`;
  const date = formatSlashDate(created_at) || 'xx/xx/xxxx';

  const specs = [
    { label: 'size', value: size },
    { label: 'year', value: year },
    { label: 'medium', value: getMediumLabel(medium).toLowerCase(), className: 'first-letter:uppercase' },
    { label: 'artist', value: artistName, className: 'font-[700] uppercase' },
  ];

  const artworkStatusMeta = getArtworkStatusMeta(status);
  const canMarkSold = status === 'approved' && Boolean(onMarkSold);

  return (
    <div
      className={`
        flex min-h-[224px]
        md:min-h-[min(37.5vw,540px)]
      `}
    >
      <div
        className={`
          flex items-center justify-center shrink-0 border border-primary
          w-[45%] max-h-[260px] p-[8px]
          md:w-[min(27.77vw,400px)] md:max-h-none md:p-[16px]
          lg:p-[24px]
        `}
      >
        <img
          src={image}
          alt={title}
          className="w-full h-full object-contain"
        />
      </div>
      <div
        className={cn(
          `flex flex-col items-start w-full min-w-0`,
          `p-[8px_16px] md:p-[12px_24px] lg:p-[16px_24px_24px_40px]`,
          artworkStatusMeta.bg,
        )}
      >
        <div
          className={`
            flex flex-col w-full
            md:flex-row md:justify-between md:items-start md:gap-[16px]
          `}
        >
          <h3
            className={`
              text-primary font-[500] break-words
              text-[16px]/[16px]
              md:text-[22px]/[26px]
              lg:text-[28px]/[32px]
              xl:text-[36px]/[40px]
            `}
          >
            <Link
              to={`/gallery/${id}`}
              className="inline-block hover:opacity-70 transition-opacity duration-300"
            >
              {title}
            </Link>
          </h3>
          <span
            className={`
              text-muted font-[500] tracking-[1px] shrink-0
              text-[10px]/[12px]
              md:text-[10px]/[16px]
              lg:text-[12px]/[20px]
              xl:text-[14px]/[24px]
            `}
          >
            {date}
          </span>
        </div>
        <div
          className={`
            flex flex-col
            gap-[12px] mt-[16px]
            md:gap-[10px] md:mt-[16px]
            lg:gap-[14px] lg:mt-[20px]
            xl:gap-[20px] xl:mt-[32px]
          `}
        >
          {specs.map((spec) => (
            <div
              key={spec.label}
              className={`
                flex text-primary font-[300]
                text-[12px]
                md:text-[14px]/[18px]
                lg:text-[18px]/[22px]
                xl:text-[24px]/[28px]
              `}
            >
              <span
                className={`
                  shrink-0 uppercase
                  w-[60px]
                  md:w-[75px]
                  lg:w-[95px]
                  xl:w-[120px]
                `}
              >
                {spec.label}
              </span>
              <span className={spec.className}>{spec.value}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-[10px] w-full mt-auto pt-[16px]">
          <div className="flex items-center">
            <span
              className={`
                text-primary font-[300] uppercase
                w-[60px] text-[10px]
                md:w-[75px] md:text-[11px]
                lg:w-[95px] lg:text-[12px]
                xl:w-[120px] xl:text-[14px]
              `}
            >
              status
            </span>
            <span
              className={`
                text-primary font-[700] uppercase
                text-[10px]
                md:text-[11px]
                lg:text-[12px]
                xl:text-[14px]
              `}
            >
              {artworkStatusMeta.label}
            </span>
            <span
              className={`
                ml-[5px] text-primary font-[700]
                text-[10px]
                md:text-[11px]
                lg:text-[12px]
                xl:text-[14px]
              `}
            >
              {artworkStatusMeta.icon}
            </span>
          </div>

          {(canMarkSold || onDelete) && (
            <div className="flex flex-wrap items-center gap-[8px]">
              {isConfirmingDelete ? (
                <>
                  <span className="text-[10px] md:text-[11px] font-[500] uppercase tracking-[0.5px] text-primary">
                    Delete?
                  </span>
                  <button
                    type="button"
                    disabled={isActing}
                    onClick={() => onDelete?.(id)}
                    className={cn(
                      ACTION_BTN_BASE,
                      'bg-red-600 border-red-600 text-white',
                    )}
                  >
                    {isActing ? 'Deleting...' : 'Confirm'}
                  </button>
                  <button
                    type="button"
                    disabled={isActing}
                    onClick={() => setIsConfirmingDelete(false)}
                    className={cn(
                      ACTION_BTN_BASE,
                      'bg-background text-primary',
                    )}
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  {canMarkSold && (
                    <button
                      type="button"
                      disabled={isActing}
                      onClick={() => onMarkSold?.(id)}
                      className={cn(
                        ACTION_BTN_BASE,
                        'bg-primary text-background',
                      )}
                    >
                      {isActing ? 'Updating...' : 'Mark as sold'}
                    </button>
                  )}
                  {onDelete && (
                    <button
                      type="button"
                      disabled={isActing}
                      onClick={() => setIsConfirmingDelete(true)}
                      className={cn(
                        ACTION_BTN_BASE,
                        'bg-background text-primary',
                      )}
                    >
                      Delete
                    </button>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};