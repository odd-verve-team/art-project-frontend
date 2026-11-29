import { Link } from 'react-router-dom';

import { cn } from '@/utils/cn';

// #region Constants & Styles
const CTA_LINK_BASE = `
  flex items-center justify-center
  w-full py-[16px] px-[24px]
  border text-[12px]/[16px] font-[500] uppercase tracking-[1px]
  transition-opacity duration-300 hover:opacity-80
`;
// #endregion

export const NotFoundPage = () => {
  const currentYear = new Date().getFullYear();

  return (
    <section
      aria-labelledby="not-found-title"
      className="flex flex-1 flex-col justify-between bg-primary text-background px-global pb-footer"
    >
      <div className="max-w-[1440px] mx-auto w-full flex flex-1 flex-col items-center justify-center py-[24px] text-center">
        <p
          aria-hidden="true"
          className="select-none font-[700] text-[min(34vw,136px)] leading-none"
        >
          404
        </p>

        <h1
          id="not-found-title"
          className="mt-[28px] text-[20px]/[26px] font-[500] uppercase tracking-[2px]"
        >
          PAGE NOT FOUND
        </h1>

        <p className="mt-[12px] max-w-[300px] text-[14px]/[20px] font-[300] text-muted">
          The page you are looking for doesn’t exist or has been moved.
        </p>

        <div className="mt-[36px] flex w-full flex-col gap-[12px]">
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

      <div className="max-w-[1440px] mx-auto w-full text-center">
        <p className="text-muted text-[10px]/[24px] font-[500] tracking-[1px] uppercase">
          © {currentYear} ODD VERVE
        </p>
      </div>
    </section>
  );
};
