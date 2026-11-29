import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';

import type { Artwork } from '@/types/artwork';
import type { ModerationDecision } from '@/types/moderation';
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
  isSubmitting?: boolean;
  onToggle: () => void;
  onModerate: (id: number, status: ModerationDecision) => void;
}

// #region Constants & Styles
const ACTION_BUTTON_BASE = `
  w-full py-[12px] px-[16px]
  border border-primary
  text-[11px]/[14px] font-[500] uppercase tracking-[1px]
  cursor-pointer outline-none transition-opacity duration-200
  hover:opacity-80
  md:text-[12px]/[16px]
  lg:w-[160px]
`;

const META_ROW_LABEL = `
  text-[9px]/[14px] font-[500] uppercase tracking-[1px] text-muted
  md:text-[10px]/[14px]
`;

const META_ROW_VALUE = `
  text-[10px]/[14px] font-[500] uppercase tracking-[0.5px] text-primary
  md:text-[11px]/[16px]
`;
// #endregion

export const ModerationPaintingCard = ({
  artwork,
  isOpen,
  isSubmitting = false,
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
          `w-full px-[8px] py-[12px] text-left cursor-pointer outline-none transition-colors duration-200
          flex flex-wrap items-center justify-between gap-x-[8px] gap-y-[8px]
          md:flex-nowrap md:px-[14px] md:py-[14px] md:gap-[16px]
          lg:px-[16px] lg:py-[16px] lg:gap-[24px]`,
          statusMeta.bg,
        )}
      >
        <span className="order-1 shrink-0 text-[10px]/[14px] uppercase tracking-[0.5px] text-muted md:w-[82px] md:text-[11px]/[16px]">
          {formatSlashDate(artwork.created_at)}
        </span>

        <div className="order-3 w-full flex items-center gap-[10px] min-w-0 md:order-2 md:w-auto md:flex-1 md:gap-[14px]">
          {!isOpen && (
            <img
              src={artwork.image_url}
              alt={artwork.title}
              className="w-[36px] h-[36px] object-cover border border-primary/20 shrink-0 md:w-[40px] md:h-[40px]"
            />
          )}

          <div className="min-w-0">
            <h3 className="text-[12px]/[16px] font-[500] uppercase tracking-[0.5px] text-primary truncate md:text-[13px]/[18px] lg:text-[14px]/[20px]">
              {artwork.title}
            </h3>
            <p className="mt-[2px] text-[10px]/[14px] uppercase tracking-[0.5px] text-muted truncate md:text-[11px]/[16px]">
              BY {artistName} · {mediumLabel} · {artwork.painting_width} ×{' '}
              {artwork.painting_height} CM
            </p>
          </div>
        </div>

        <div className="order-2 flex items-center gap-[10px] shrink-0 md:order-3 md:gap-[16px] lg:gap-[24px]">
          <span className="text-[11px]/[14px] font-[500] text-primary whitespace-nowrap md:text-[12px]/[16px] lg:text-[13px]/[18px]">
            {formattedPrice}
          </span>

          <span className="inline-flex items-center gap-[4px] text-[10px]/[14px] font-[500] uppercase tracking-[1px] text-primary whitespace-nowrap md:min-w-[88px] md:justify-end md:text-[11px]/[16px]">
            <span aria-hidden="true">{statusMeta.icon}</span>
            <span>{statusMeta.label}</span>
          </span>

          <img
            src={ArrowIcon}
            aria-hidden="true"
            className={cn(
              'w-[8px] h-[8px] invert transition-transform duration-300 ease-in-out shrink-0 md:w-[10px] md:h-[10px]',
              '-rotate-45',
              isOpen && 'rotate-[135deg]',
            )}
          />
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
            <div className="px-[8px] pt-[8px] pb-[20px] md:px-[14px] md:pt-[14px] md:pb-[24px] lg:px-[16px] lg:pt-[20px] lg:pb-[28px]">
              <div className="flex flex-col lg:flex-row lg:items-start lg:gap-[min(2.77vw,40px)]">
                <div className="w-fit max-w-full mx-auto border border-primary p-[12px] bg-background lg:mx-0 lg:w-[min(25vw,360px)] lg:p-[16px] shrink-0">
                  <img
                    src={artwork.image_url}
                    alt={artwork.title}
                    className="block w-auto max-w-full max-h-[340px] object-contain mx-auto lg:w-full lg:max-h-[420px]"
                  />
                </div>

                <div className="mt-[14px] flex-1 min-w-0 lg:mt-0">
                  <div className="flex flex-col gap-[4px] md:flex-row md:items-center md:justify-between md:gap-[16px]">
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

                  <div className="mt-[16px] flex flex-col gap-[14px] lg:mt-[20px] lg:gap-[18px]">
                    <ModerationField label="NAME" value={artwork.title} />

                    <div className="grid grid-cols-3 gap-[12px] md:gap-[16px]">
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

                    <div className="grid grid-cols-2 gap-[12px] md:gap-[16px]">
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
                    <div className="mt-[20px] grid grid-cols-2 gap-[12px] lg:mt-[24px] lg:flex lg:justify-end lg:gap-[16px]">
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => onModerate(artwork.id, 'rejected')}
                        className={cn(
                          ACTION_BUTTON_BASE,
                          'bg-background text-primary',
                          isSubmitting &&
                            'opacity-70 cursor-not-allowed hover:opacity-70',
                        )}
                      >
                        REJECT
                      </button>
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => onModerate(artwork.id, 'approved')}
                        className={cn(
                          ACTION_BUTTON_BASE,
                          'bg-primary text-background',
                          isSubmitting &&
                            'opacity-70 cursor-not-allowed hover:opacity-70',
                        )}
                      >
                        APPROVE
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
};
