import { useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';
import type { Artwork } from '@/types/artwork';
import { getArtworkStatusMeta } from '@/utils/getArtworkStatusMeta';
import { getMediumLabel } from '@/utils/formatArtworkLabels';
import { getFullName } from '@/utils/getFullName';
import EuroIcon from '@/assets/euro_icon.svg';

interface Props {
  artwork: Artwork;
  className?: string;
}

export const ArtworkInfo = ({ artwork, className = '' }: Props) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();
  const location = useLocation();

  const size = `${artwork.painting_width}x${artwork.painting_height} cm`;
  const price = Number(artwork.price).toLocaleString('de-DE');
  const isSold = artwork.status === 'sold';
  const isOwnArtwork = Boolean(
    user && artwork.artist?.id && Number(user.id) === artwork.artist.id,
  );
  const canPurchase = artwork.status === 'approved' && !isOwnArtwork;
  const statusBadgeLabel = isSold
    ? 'sold'
    : isOwnArtwork
      ? 'your artwork'
      : getArtworkStatusMeta(artwork.status).label.toLowerCase();

  const specs = [
    {
      label: 'size',
      value: size,
    },
    {
      label: 'year',
      value: artwork.year,
    },
    {
      label: 'medium',
      value: getMediumLabel(artwork.medium).toLowerCase(),
      className: 'first-letter:uppercase',
    },
    {
      label: 'artist',
      value: getFullName(artwork.artist?.first_name, artwork.artist?.last_name),
      className: 'font-[700] uppercase',
    },
  ];

  const scrollToForm = () => {
    if (!isAuthenticated) {
      navigate('/login', {
        state: { from: `${location.pathname}#order-form` },
      });
      return;
    }

    const formElement = document.getElementById('order-form');
    if (formElement) {
      formElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      className={`
        border-b border-primary -mx-global px-global
        lg:mx-0 lg:px-0
        ${className}
      `}
    >
      <div
        className={`
          flex flex-col justify-center h-full
          border-x border-primary p-[12px]
          lg:border-x-0 lg:justify-start lg:px-[min(1.66vw,24px)] lg:py-[min(1.11vw,16px)]
        `}
      >
        <span
          className={`
            hidden
            lg:block lg:text-muted lg:text-[min(1.11vw,16px)] lg:font-[300] lg:uppercase lg:mb-[min(1.38vw,20px)]
          `}
        >
          about
        </span>

        <div
          className={`
            flex flex-col gap-[16px]
            lg:gap-[min(1.66vw,24px)]
          `}
        >
          {specs.map((spec) => (
            <div 
              key={spec.label}
              className={`
                flex text-primary font-[300] text-[16px]
                lg:text-[min(1.66vw,24px)]
              `}
            >
              <span 
                className={`
                  w-[80px] uppercase
                  lg:w-[min(8.33vw,120px)]
                `}
              >
                {spec.label}
              </span>
              <span className={spec.className}>{spec.value}</span>
            </div>
          ))}
        </div>

        <div 
          className={`
            flex flex-wrap items-center justify-between gap-x-[12px] gap-y-[12px]
            mt-[22px] mb-[12px]
            lg:mt-auto lg:mb-[0px]
          `}
        >
          <div className="flex items-center text-primary shrink-0">
            <span 
              className={`
                font-[300] uppercase shrink-0 w-[80px] text-[16px]
                lg:text-[min(1.66vw,24px)] lg:w-[min(8.33vw,120px)]
              `}
            >
              price
            </span>
            <span 
              className={`
                flex items-center gap-[4px] font-[600] whitespace-nowrap
                text-[24px] lg:text-[min(1.66vw,24px)]
              `}
            >
              {price}
              <img src={EuroIcon} alt="Euro" />
            </span>
          </div>

          {!canPurchase ? (
            <span
              className={`
                border border-primary px-[14px] py-[8px]
                text-[12px]/[18px] font-[500] tracking-[1px] uppercase text-muted whitespace-nowrap
                lg:py-[min(0.62vw,9px)] lg:px-[min(1.11vw,16px)] lg:text-[min(0.97vw,14px)] lg:leading-[min(1.38vw,20px)]
              `}
            >
              {statusBadgeLabel}
            </span>
          ) : (
            <button
              type="button"
              onClick={scrollToForm}
              className={`
                bg-primary text-background p-[10px_45px_10px_45px]
                text-[16px]/[24px] font-[500] tracking-[1px] uppercase
                hover:opacity-80 transition-opacity duration-300 cursor-pointer
                lg:py-[min(0.69vw,10px)] lg:px-[min(1.87vw,27px)] lg:text-[min(1.11vw,16px)] lg:leading-[min(1.66vw,24px)]
              `}
            >
              buy
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
