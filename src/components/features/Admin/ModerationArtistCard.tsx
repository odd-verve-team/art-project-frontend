import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';

import type { ArtistApplication, ModerationDecision } from '@/types/moderation';
import type { Address } from '@/types/user';
import { DEFAULT_AVATAR, SOCIAL_LINKS_CONFIG } from '@/constants/common';
import { CATEGORY_OPTIONS } from '@/constants/gallery';
import { ADDRESS_FIELDS, ARTIST_TEXT_FIELDS } from '@/constants/profile';

import { cn } from '@/utils/cn';
import { formatSlashDate, formatSlashDateTime } from '@/utils/formatDate';
import { getFullName } from '@/utils/getFullName';
import { getModerationStatusMeta } from '@/utils/getModerationStatusMeta';
import { handleAvatarError } from '@/utils/handleAvatarError';

import { ModerationField, ModerationTextBox } from './ModerationField';

import ArrowIcon from '@/assets/social-arrow-icon.svg';

interface ModerationArtistCardProps {
  artist: ArtistApplication;
  isOpen: boolean;
  isSubmitting?: boolean;
  onToggle: () => void;
  onModerate: (id: number, status: ModerationDecision) => void;
}

// #region Constants & Styles
const SECTION_LABEL_STYLE = `
  block text-[9px]/[12px] font-[500] uppercase tracking-[1px] text-muted
  md:text-[10px]/[14px]
`;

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

const getSocialUsername = (url: string) => {
  const cleanUrl = url.split('?')[0].replace(/\/+$/, '');
  const username = cleanUrl.split('/').pop() || '';
  return username ? `@${username}` : url;
};
// #endregion

export const ModerationArtistCard = ({
  artist,
  isOpen,
  isSubmitting = false,
  onToggle,
  onModerate,
}: ModerationArtistCardProps) => {
  const statusMeta = getModerationStatusMeta(artist.application_status);
  const isPending = artist.application_status === 'pending';

  const fullName =
    getFullName(artist.first_name, artist.last_name) || 'Unnamed Applicant';

  const location = [artist.address?.city, artist.address?.country]
    .filter(Boolean)
    .join(', ');

  const subtitle = [artist.email, location].filter(Boolean).join(' · ') || '—';

  const filledSocials = SOCIAL_LINKS_CONFIG.filter((item) =>
    Boolean(artist.social_media?.[item.key]),
  );

  return (
    <article
      id={`moderation-artist-${artist.id}`}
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
          {formatSlashDate(artist.created_at)}
        </span>

        <div className="order-3 w-full min-w-0 md:order-2 md:w-auto md:flex-1">
          <h3 className="text-[12px]/[16px] font-[500] uppercase tracking-[0.5px] text-primary truncate md:text-[13px]/[18px] lg:text-[14px]/[20px]">
            {fullName}
          </h3>
          <p className="mt-[2px] text-[10px]/[14px] uppercase tracking-[0.5px] text-muted truncate md:text-[11px]/[16px]">
            {subtitle}
          </p>
        </div>

        <div className="order-2 flex items-center gap-[10px] shrink-0 md:order-3 md:gap-[16px] lg:gap-[24px]">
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
            key={`artist-details-${artist.id}`}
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
                <div className="w-full max-w-[250px] mx-auto border border-primary p-[12px] bg-background lg:mx-0 lg:w-[min(18vw,250px)] lg:max-w-none lg:p-[16px] shrink-0">
                  <img
                    src={artist.avatar_url || DEFAULT_AVATAR}
                    alt={fullName}
                    onError={handleAvatarError}
                    className="w-full aspect-[4/5] object-cover object-top"
                  />
                </div>

                <div className="mt-[14px] flex-1 min-w-0 lg:mt-0">
                  <div className="flex flex-col gap-[4px] md:flex-row md:items-center md:justify-between md:gap-[16px]">
                    <div className="flex items-center gap-[8px]">
                      <span className={META_ROW_LABEL}>SUBMITTED AT</span>
                      <span className={META_ROW_VALUE}>
                        {formatSlashDateTime(artist.created_at)}
                      </span>
                    </div>

                    {artist.application_status === 'approved' && (
                      <div className="flex items-center gap-[8px]">
                        <span className={META_ROW_LABEL}>PROFILE</span>
                        <Link
                          to={`/artists/${artist.id}`}
                          className={cn(
                            META_ROW_VALUE,
                            'underline underline-offset-[3px] hover:opacity-70 transition-opacity',
                          )}
                        >
                          {fullName}
                        </Link>
                      </div>
                    )}
                  </div>

                  <div className="mt-[16px] flex flex-col gap-[14px] lg:mt-[20px] lg:gap-[18px]">
                    <div className="grid grid-cols-2 gap-[12px] md:gap-[16px]">
                      <ModerationField
                        label="FIRST NAME"
                        value={artist.first_name}
                      />
                      <ModerationField
                        label="LAST NAME"
                        value={artist.last_name}
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-[14px] md:grid-cols-2 md:gap-[16px]">
                      <ModerationField label="EMAIL" value={artist.email} />
                      <ModerationField
                        label="PHONE"
                        value={artist.phone_number}
                      />
                    </div>

                    <div>
                      <span className={SECTION_LABEL_STYLE}>ADDRESS</span>
                      <div className="mt-[6px] border border-primary">
                        {ADDRESS_FIELDS.map((field) => {
                          const value =
                            artist.address?.[field.name as keyof Address];

                          return (
                            <div
                              key={field.name}
                              className="flex items-center justify-between gap-[12px] px-[12px] py-[8px] border-b border-dashed border-primary/50 last:border-b-0 md:px-[14px] md:py-[10px]"
                            >
                              <span className="text-[9px]/[14px] font-[500] uppercase tracking-[1px] text-muted shrink-0 md:text-[10px]/[14px]">
                                {field.label}
                              </span>
                              <span className="text-[12px]/[16px] text-primary text-right break-words md:text-[13px]/[18px]">
                                {value || '—'}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {ARTIST_TEXT_FIELDS.map((field) => (
                      <ModerationTextBox
                        key={field.name}
                        label={field.label}
                        value={
                          artist[field.name as 'bio' | 'statement' | 'style']
                        }
                      />
                    ))}

                    <div>
                      <span className={SECTION_LABEL_STYLE}>
                        CATEGORY ({artist.art_categories.length})
                      </span>

                      {artist.art_categories.length > 0 ? (
                        <div className="mt-[8px] flex flex-wrap gap-[8px]">
                          {artist.art_categories.map((category) => {
                            const label =
                              CATEGORY_OPTIONS.find(
                                (option) => option.value === category,
                              )?.label ?? category;

                            return (
                              <span
                                key={category}
                                className="px-[10px] py-[5px] bg-primary text-background text-[10px]/[14px] font-[500] uppercase tracking-[1px] md:px-[12px] md:py-[6px] md:text-[11px]/[14px]"
                              >
                                {label}
                              </span>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="mt-[6px] text-[12px]/[16px] text-muted">
                          —
                        </p>
                      )}
                    </div>

                    <div>
                      <span className={SECTION_LABEL_STYLE}>
                        SOCIAL ({filledSocials.length} OF{' '}
                        {SOCIAL_LINKS_CONFIG.length})
                      </span>

                      {filledSocials.length > 0 ? (
                        <div className="mt-[8px] flex flex-col gap-[8px] md:flex-row md:flex-wrap md:gap-x-[24px] md:gap-y-[10px]">
                          {filledSocials.map((item) => {
                            const url = artist.social_media[item.key];
                            if (!url) return null;

                            return (
                              <a
                                key={item.key}
                                href={url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-[8px] w-fit max-w-full text-[11px]/[16px] uppercase tracking-[0.5px] text-primary hover:opacity-70 transition-opacity md:text-[12px]/[18px]"
                              >
                                <img
                                  src={item.icon}
                                  alt={item.placeholder}
                                  className="w-[14px] h-[14px] shrink-0 md:w-[16px] md:h-[16px]"
                                />
                                <span className="underline underline-offset-[3px] truncate">
                                  {getSocialUsername(url)}
                                </span>
                              </a>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="mt-[6px] text-[12px]/[16px] text-muted">
                          —
                        </p>
                      )}
                    </div>
                  </div>

                  {isPending && (
                    <div className="mt-[20px] grid grid-cols-2 gap-[12px] lg:mt-[24px] lg:flex lg:justify-end lg:gap-[16px]">
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => onModerate(artist.id, 'rejected')}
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
                        onClick={() => onModerate(artist.id, 'approved')}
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
