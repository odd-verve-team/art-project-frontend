import { AnimatePresence, motion } from 'framer-motion';

import type { ArtistApplication } from '@/types/moderation';
import type { Address } from '@/types/user';
import { DEFAULT_AVATAR, SOCIAL_LINKS_CONFIG } from '@/constants/common';
import { CATEGORY_OPTIONS } from '@/constants/gallery';
import { ADDRESS_FIELDS, ARTIST_TEXT_FIELDS } from '@/constants/profile';

import { cn } from '@/utils/cn';
import { formatSlashDate, formatSlashDateTime } from '@/utils/formatDate';
import { getFullName } from '@/utils/getFullName';
import { getModerationStatusMeta } from '@/utils/getModerationStatusMeta';

import { ModerationField, ModerationTextBox } from './ModerationField';

import ArrowIcon from '@/assets/social-arrow-icon.svg';

interface ModerationArtistCardProps {
  artist: ArtistApplication;
  isOpen: boolean;
  onToggle: () => void;
  onModerate: (id: number, status: 'approved' | 'rejected') => void;
}

// #region Constants & Styles
const SECTION_LABEL_STYLE = `
  block text-[9px]/[12px] font-[500] uppercase tracking-[1px] text-muted
`;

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

const getSocialUsername = (url: string) => {
  const cleanUrl = url.split('?')[0].replace(/\/$/, '');
  const username = cleanUrl.split('/').pop() || '';
  return username ? `@${username}` : url;
};
// #endregion

export const ModerationArtistCard = ({
  artist,
  isOpen,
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
          'w-full px-[8px] py-[12px] text-left cursor-pointer outline-none transition-colors duration-200',
          statusMeta.bg,
        )}
      >
        <div className="flex items-center justify-between gap-[8px]">
          <span className="text-[10px]/[14px] uppercase tracking-[0.5px] text-muted">
            {formatSlashDate(artist.created_at)}
          </span>

          <div className="flex items-center gap-[10px]">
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

        <div className="mt-[8px] min-w-0">
          <h3 className="text-[12px]/[16px] font-[500] uppercase tracking-[0.5px] text-primary truncate">
            {fullName}
          </h3>
          <p className="mt-[2px] text-[10px]/[14px] uppercase tracking-[0.5px] text-muted truncate">
            {subtitle}
          </p>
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
            <div className="px-[8px] pt-[8px] pb-[20px]">
              <div className="border border-primary p-[12px] bg-background">
                <img
                  src={artist.avatar_url || DEFAULT_AVATAR}
                  alt={fullName}
                  className="w-full max-h-[300px] object-cover mx-auto"
                />
              </div>

              <div className="mt-[14px] flex items-center gap-[8px]">
                <span className={META_ROW_LABEL}>SUBMITTED AT</span>
                <span className={META_ROW_VALUE}>
                  {formatSlashDateTime(artist.created_at)}
                </span>
              </div>

              <div className="mt-[16px] flex flex-col gap-[14px]">
                <div className="grid grid-cols-2 gap-[12px]">
                  <ModerationField
                    label="FIRST NAME"
                    value={artist.first_name}
                  />
                  <ModerationField label="LAST NAME" value={artist.last_name} />
                </div>

                <ModerationField label="EMAIL" value={artist.email} />
                <ModerationField label="PHONE" value={artist.phone_number} />

                <div>
                  <span className={SECTION_LABEL_STYLE}>ADDRESS</span>
                  <div className="mt-[6px] border border-primary">
                    {ADDRESS_FIELDS.map((field) => {
                      const value =
                        artist.address?.[field.name as keyof Address];

                      return (
                        <div
                          key={field.name}
                          className="flex items-center justify-between gap-[12px] px-[12px] py-[8px] border-b border-dashed border-primary/50 last:border-b-0"
                        >
                          <span className="text-[9px]/[14px] font-[500] uppercase tracking-[1px] text-muted shrink-0">
                            {field.label}
                          </span>
                          <span className="text-[12px]/[16px] text-primary text-right break-words">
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
                    value={artist[field.name as 'bio' | 'statement' | 'style']}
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
                            className="px-[10px] py-[5px] bg-primary text-background text-[10px]/[14px] font-[500] uppercase tracking-[1px]"
                          >
                            {label}
                          </span>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="mt-[6px] text-[12px]/[16px] text-muted">—</p>
                  )}
                </div>

                <div>
                  <span className={SECTION_LABEL_STYLE}>
                    SOCIAL ({filledSocials.length} OF{' '}
                    {SOCIAL_LINKS_CONFIG.length})
                  </span>

                  {filledSocials.length > 0 ? (
                    <div className="mt-[8px] flex flex-col gap-[8px]">
                      {filledSocials.map((item) => {
                        const url = artist.social_media[item.key];
                        if (!url) return null;

                        return (
                          <a
                            key={item.key}
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-[8px] w-fit max-w-full text-[11px]/[16px] uppercase tracking-[0.5px] text-primary hover:opacity-70 transition-opacity"
                          >
                            <img
                              src={item.icon}
                              alt={item.placeholder}
                              className="w-[14px] h-[14px] shrink-0"
                            />
                            <span className="underline underline-offset-[3px] truncate">
                              {getSocialUsername(url)}
                            </span>
                          </a>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="mt-[6px] text-[12px]/[16px] text-muted">—</p>
                  )}
                </div>
              </div>

              {isPending && (
                <div className="mt-[20px] grid grid-cols-2 gap-[12px]">
                  <button
                    type="button"
                    onClick={() => onModerate(artist.id, 'rejected')}
                    className={cn(
                      ACTION_BUTTON_BASE,
                      'bg-background text-primary',
                    )}
                  >
                    REJECT
                  </button>
                  <button
                    type="button"
                    onClick={() => onModerate(artist.id, 'approved')}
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
