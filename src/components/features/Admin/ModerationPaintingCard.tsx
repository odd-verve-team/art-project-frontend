import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';

import type { Artwork } from '@/types/artwork';
import { CATEGORY_OPTIONS, MEDIUM_OPTIONS } from '@/constants/gallery';

import { cn } from '@/utils/cn';
import { formatSlashDate, formatSlashDateTime } from '@/utils/formatDate';
import { formatEuroPrice } from '@/utils/formatEuroPrice';
import { getFullName } from '@/utils/getFullName';
import { getModerationStatusMeta } from '@/utils/getModerationStatusMeta';

import { ModerationField, ModerationTextBox } from './ModerationField';

import ArrowIcon from '@/assets/social-arrow-icon.svg';

interface ModerationPaintingCardProps {
  artwork: Artwork;
  isOpen: boolean;
  onToggle: () => void;
  onModerate: (id: number, status: 'approved' | 'rejected') => void;
}

// #region Constants & Styles
const ACTION_BUTTON_BASE = `
  w-full py-[12px] px-[16px]
  border border-primary
  text-[11px]/[14px] font-[500] uppercase tracking-[1px]
  cursor-pointer outline-none transition-opacity duration-200
  hover:opacity-80
`;

const META_ROW_LABEL = `
  text-[9px]/[14px] font-[500] uppercase tracking-[1px] text-muted
`;

const META_ROW_VALUE = `
  text-[10px]/[14px] font-[500] uppercase tracking-[0.5px] text-primary
`;
// #endregion

export const ModerationPaintingCard = ({
  artwork,
  isOpen,
  onToggle,
  onModerate,
}: ModerationPaintingCardProps) => {
  const statusMeta = getModerationStatusMeta(artwork.status);
  const isPending = artwork.status === 'pending';

  const artistName =
    getFullName(artwork.artist.first_name, artwork.artist.last_name) ||
    'Unknown Artist';

  const mediumLabel =
    MEDIUM_OPTIONS.find((option) => option.value === artwork.medium)?.label ??
    artwork.medium;

  const categoryLabel =
    CATEGORY_OPTIONS.find((option) => option.value === artwork.category)
      ?.label ?? artwork.category;

  const formattedPrice = formatEuroPrice(artwork.price);

  return (
    <article
      id={`moderation-painting-${artwork.id}`}
      className="border-b border-primary scroll-mt-[100px]"
    >
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={onToggle}
        className={cn(
          'w-full px-[8px] py-[12px] text-left cursor-pointer outline-none transition-colors duration-200',
          statusMeta.bg,
        )}
      >
        <div className="flex items-center justify-between gap-[8px]">
          <span className="text-[10px]/[14px] uppercase tracking-[0.5px] text-muted">
            {formatSlashDate(artwork.created_at)}
          </span>

          <div className="flex items-center gap-[10px]">
            <span className="text-[11px]/[14px] font-[500] text-primary whitespace-nowrap">
              {formattedPrice}
            </span>

            <span className="inline-flex items-center gap-[4px] text-[10px]/[14px] font-[500] uppercase tracking-[1px] text-primary whitespace-nowrap">
              <span aria-hidden="true">{statusMeta.icon}</span>
              <span>{statusMeta.label}</span>
            </span>

            <img
              src={ArrowIcon}
              aria-hidden="true"
              className={cn(
                'w-[8px] h-[8px] invert transition-transform duration-300 ease-in-out shrink-0',
                '-rotate-45',
                isOpen && 'rotate-[135deg]',
              )}
            />
          </div>
        </div>

        <div className="mt-[8px] flex items-center gap-[10px]">
          {!isOpen && (
            <img
              src={artwork.image_url}
              alt={artwork.title}
              className="w-[36px] h-[36px] object-cover border border-primary/20 shrink-0"
            />
          )}

          <div className="min-w-0">
            <h3 className="text-[12px]/[16px] font-[500] uppercase tracking-[0.5px] text-primary truncate">
              {artwork.title}
            </h3>
            <p className="mt-[2px] text-[10px]/[14px] uppercase tracking-[0.5px] text-muted truncate">
              BY {artistName} · {mediumLabel} · {artwork.painting_width} ×{' '}
              {artwork.painting_height} CM
            </p>
          </div>
        </div>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key={`painting-details-${artwork.id}`}
            initial={{ height: 0, opacity: 0 }}
            animate={{
              height: 'auto',
              opacity: 1,
              transition: { duration: 0.25, ease: 'easeInOut' },
            }}
            exit={{
              height: 0,
              opacity: 0,
              transition: { duration: 0.2, ease: 'easeOut' },
            }}
            className="overflow-hidden bg-background"
          >
            <div className="px-[8px] pt-[8px] pb-[20px]">
              <div className="border border-primary p-[12px] bg-background">
                <img
                  src={artwork.image_url}
                  alt={artwork.title}
                  className="w-full max-h-[340px] object-contain mx-auto"
                />
              </div>

              <div className="mt-[14px] flex flex-col gap-[4px]">
                <div className="flex items-center gap-[8px]">
                  <span className={META_ROW_LABEL}>CREATED AT</span>
                  <span className={META_ROW_VALUE}>
                    {formatSlashDateTime(artwork.created_at)}
                  </span>
                </div>

                <div className="flex items-center gap-[8px]">
                  <span className={META_ROW_LABEL}>ARTIST</span>
                  <Link
                    to={`/artists/${artwork.artist.id}`}
                    className={cn(
                      META_ROW_VALUE,
                      'underline underline-offset-[3px] hover:opacity-70 transition-opacity',
                    )}
                  >
                    {artistName}
                  </Link>
                </div>
              </div>

              <div className="mt-[16px] flex flex-col gap-[14px]">
                <ModerationField label="NAME" value={artwork.title} />

                <div className="grid grid-cols-3 gap-[12px]">
                  <ModerationField
                    label="WIDTH, CM"
                    value={artwork.painting_width}
                  />
                  <ModerationField
                    label="HEIGHT, CM"
                    value={artwork.painting_height}
                  />
                  <ModerationField label="YEAR" value={artwork.year} />
                </div>

                <div className="grid grid-cols-2 gap-[12px]">
                  <ModerationField label="MEDIUM" value={mediumLabel} />
                  <ModerationField label="CATEGORY" value={categoryLabel} />
                </div>

                <ModerationField label="PRICE" value={formattedPrice} />

                <ModerationTextBox
                  label="DESCRIPTION"
                  value={artwork.description}
                />
              </div>

              {isPending && (
                <div className="mt-[20px] grid grid-cols-2 gap-[12px]">
                  <button
                    type="button"
                    onClick={() => onModerate(artwork.id, 'rejected')}
                    className={cn(
                      ACTION_BUTTON_BASE,
                      'bg-background text-primary',
                    )}
                  >
                    REJECT
                  </button>
                  <button
                    type="button"
                    onClick={() => onModerate(artwork.id, 'approved')}
                    className={cn(
                      ACTION_BUTTON_BASE,
                      'bg-primary text-background',
                    )}
                  >
                    APPROVE
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
};
