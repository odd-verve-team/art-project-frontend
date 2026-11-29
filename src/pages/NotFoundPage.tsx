import { Link } from 'react-router-dom';

import { cn } from '@/utils/cn';

// #region Constants & Styles
const CTA_LINK_BASE = `
  flex items-center justify-center
  w-full py-[16px] px-[24px]
  border text-[12px]/[16px] font-[500] uppercase tracking-[1px]
  transition-opacity duration-300 hover:opacity-80
  md:w-[190px] md:py-[12px] md:px-[20px] md:text-[11px]/[16px]
  lg:w-[200px]
`;
// #endregion

export const NotFoundPage = () => {
  const currentYear = new Date().getFullYear();

  return (
    <section
      aria-labelledby="not-found-title"
      className="flex flex-1 flex-col justify-between bg-primary text-background px-global pb-footer"
    >
      <div
        className={`
          max-w-[1440px] mx-auto w-full
          flex flex-1 flex-col items-center justify-center py-[24px] text-center
          lg:pb-[48px]
        `}
      >
        <p
          aria-hidden="true"
          className={`
            select-none font-[700] leading-none
            text-[min(34vw,136px)]
            md:text-[180px]
            lg:text-[min(18.05vw,260px)]
          `}
        >
          404
        </p>

        <h1
          id="not-found-title"
          className={`
            mt-[28px] text-[20px]/[26px] font-[500] uppercase tracking-[2px]
            md:mt-[24px] md:text-[22px]/[28px]
            lg:text-[24px]/[32px]
          `}
        >
          PAGE NOT FOUND
        </h1>

        <p
          className={`
            mt-[12px] max-w-[300px] text-[14px]/[20px] font-[300] text-muted
            md:mt-[10px] md:max-w-[520px] md:text-[14px]/[22px]
            lg:text-[15px]/[22px]
          `}
        >
          The page you are looking for doesn’t exist or has been moved.
        </p>

        <div
          className={`
            mt-[36px] flex w-full flex-col gap-[12px]
            md:mt-[32px] md:w-auto md:flex-row md:items-center md:justify-center md:gap-[16px]
          `}
        >
          <Link
            to="/"
            className={cn(
              CTA_LINK_BASE,
              'bg-background text-primary border-background',
            )}
          >
            BACK TO HOME
          </Link>

          <Link
            to="/gallery"
            className={cn(
              CTA_LINK_BASE,
              'bg-transparent text-background border-background/70 hover:border-background',
            )}
          >
            GO TO GALLERY
          </Link>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto w-full text-center md:text-right">
        <p className="text-muted text-[10px]/[24px] font-[500] tracking-[1px] uppercase">
          © {currentYear} ODD VERVE
        </p>
      </div>
    </section>
  );
};
