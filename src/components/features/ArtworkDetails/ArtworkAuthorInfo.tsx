import { Link } from 'react-router-dom';

import { getFullName } from '@/utils/getFullName';
import { getCategoryLabel } from '@/utils/formatArtworkLabels';
import { handleAvatarError } from '@/utils/handleAvatarError';

import type { Artist, ArtworkAuthorDetail } from '@/types/artwork';
import { DEFAULT_AVATAR } from '@/constants/common';

import ArrowIcon from '@/assets/social-arrow-icon.svg';

interface Props {
  artist: Artist | ArtworkAuthorDetail;
  className?: string;
}

export const ArtworkAuthorInfo = ({ artist, className = '' }: Props) => {
  const name = getFullName(artist.first_name, artist.last_name);
  const image = artist.avatar_url || DEFAULT_AVATAR;
  const isDefaultAvatar = image === DEFAULT_AVATAR;
  const artistHref = artist.id ? `/artists/${artist.id}` : '#';

  const bio = 'bio' in artist ? artist.bio || '' : '';
  const categories = 'art_categories' in artist && artist.art_categories
    ? artist.art_categories.map(getCategoryLabel).join(' / ')
    : '';

  const mobileView = (
    <div className="flex flex-col">
      <span
        className={`
          text-muted text-[12px] font-[300] uppercase
        `}
      >
        artist
      </span>

      <div className="flex flex-col gap-[3px] mt-[16px]">
        <span
          className={`
            text-primary text-[16px] font-[600] uppercase
          `}
        >
          {name}
        </span>
        <span
          className={`
            text-muted text-[10px]/[20px] font-[500] 
            tracking-[1px] uppercase text-justify
          `}
        >
          {categories}
        </span>
      </div>

      <Link
        to={artistHref}
        className="group flex flex-col mt-[16px]"
      >
        <div
          className={`
            w-[177px] h-[229px] mx-auto 
            overflow-hidden mb-[16px]
          `}
        >
          <img
            src={image}
            alt={name}
            aria-hidden="true"
            onError={handleAvatarError}
            className={`
              w-full h-full object-cover 
              transition-transform duration-500 ease-out group-hover:scale-105
            `}
          />
        </div>

        <div className="flex gap-[16px] items-end">
          <span
            className={`
              text-primary text-[16px]/[18px] font-[300] text-justify 
              line-clamp-2 grow transition-colors duration-300 group-hover:text-primary/70
            `}
          >
            {bio}
          </span>
          <img
            src={ArrowIcon}
            aria-hidden="true"
            className={`
              w-[10px] h-[10px] invert mb-[3px] shrink-0 rotate-45 
              transition-[translate,opacity] duration-300 ease-out 
              group-hover:opacity-70 group-hover:translate-x-[2px]
            `}
          />
        </div>
      </Link>

      <Link
        to={artistHref}
        className="group flex items-center gap-[8px] mt-[24px] w-fit"
      >
        <img
          src={image}
          alt={name}
          aria-hidden="true"
          onError={handleAvatarError}
          className="w-[24px] h-[24px] rounded-full object-cover"
        />
        <span
          className={`
            text-primary text-[12px] font-[600] uppercase 
            transition-colors duration-300 group-hover:text-primary/70
          `}
        >
          {name}
        </span>
      </Link>
    </div>
  );

  const desktopView = (
    <>
      <div
        className={`
          flex flex-col min-h-0 border-r border-primary 
          pt-[16px] p-[24px] lg:p-[min(3.33vw,48px)]
        `}
      >
        <span
          className={`
            text-muted text-[16px] lg:text-[min(1.11vw,16px)] font-[300] uppercase mb-[16px]
          `}
        >
          artist
        </span>

        {isDefaultAvatar ? (
          <div className="flex items-center ml-[24px] flex-1 border-primary">
            <span
              className={`
                text-primary text-[min(10.41vw,150px)] leading-[min(9.02vw,130px)] font-[600] uppercase
              `}
            >
              art
              <br />
              ist
            </span>
          </div>
        ) : (
          <Link to={artistHref} className="group flex flex-col flex-1 min-h-0">
            <div className="w-full h-full border-primary overflow-hidden">
              <img
                src={image}
                alt={name}
                aria-hidden="true"
                onError={handleAvatarError}
                className={`
                  w-full h-full object-cover 
                  transition-transform duration-500 ease-out group-hover:scale-105
                `}
              />
            </div>
          </Link>
        )}
      </div>

      <div
        className={`
          flex flex-col justify-between 
          px-[24px] pb-[24px] pt-[56px]
          lg:px-[min(1.66vw,24px)] lg:pb-[min(1.66vw,24px)] lg:pt-[min(3.88vw,56px)]
        `}
      >
        <div className="flex flex-col gap-[3px]">
          <span className="text-primary text-[24px] lg:text-[min(1.66vw,24px)] font-[600] uppercase">
            {name}
          </span>
          <span
            className={`
              text-muted text-[12px]/[24px] lg:text-[min(0.83vw,12px)] lg:leading-[min(1.66vw,24px)] font-[500] 
              tracking-[1px] uppercase text-justify
            `}
          >
            {categories}
          </span>
        </div>

        <div>
          <Link to={artistHref} className="group flex flex-col">
            <span
              className={`
                text-primary text-[18px]/[24px] lg:text-[min(1.25vw,18px)] lg:leading-[min(1.66vw,24px)] font-[300] text-justify 
                line-clamp-3 mb-[24px] transition-colors duration-300 group-hover:text-primary/70
              `}
            >
              {bio}
            </span>
          </Link>

          <Link
            to={artistHref}
            className="group flex items-center gap-[8px] w-fit"
          >
            <img
              src={image}
              alt={name}
              aria-hidden="true"
              onError={handleAvatarError}
              className="w-[24px] h-[24px] rounded-full object-cover"
            />
            <span
              className={`
                text-primary text-[12px] font-[600] uppercase 
                transition-colors duration-300 group-hover:text-primary/70
              `}
            >
              {name}
            </span>
          </Link>
        </div>
      </div>
    </>
  );

  const content = (
    <>
      <div className="block lg:hidden">
        {mobileView}
      </div>

      <div className="hidden lg:grid lg:grid-cols-2 lg:h-full">
        {desktopView}
      </div>
    </>
  );

  return (
    <section
      className={`
        border-b border-primary -mx-global px-global
        lg:mx-0 lg:px-0 lg:border-b-0 lg:overflow-hidden
        ${className}
      `}
    >
      <div
        className={`
          flex flex-col justify-center h-full
          border-x border-primary p-[12px]
          lg:border-x-0 lg:p-0
        `}
      >
        {content}
      </div>
    </section>
  );
};
