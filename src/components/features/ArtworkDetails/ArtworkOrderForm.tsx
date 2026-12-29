import { useRef, useState, type SyntheticEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';

import { notificationsApi } from '@/services/api';
import { useAuthStore } from '@/store/useAuthStore';
import { useProfileStore } from '@/store/useProfileStore';
import { getFullName, parseFullName } from '@/utils/getFullName';
import { cn } from '@/utils/cn';

import type { Artwork } from '@/types/artwork';

// #region Constants & Styles
const LABEL_CLASS =
  'text-muted text-[10px]/[16px] font-[500] uppercase tracking-[1px] shrink-0';

const VALUE_CLASS =
  'text-[12px]/[18px] font-[500] uppercase tracking-[0.5px] text-right break-words';

const NAME_INPUT_CLASS = `
  w-full max-w-[240px] bg-transparent outline-none
  text-primary text-[12px]/[18px] font-[500] uppercase tracking-[0.5px] text-right
  placeholder:text-muted placeholder:opacity-100 placeholder:uppercase placeholder:tracking-[0.5px]
  disabled:opacity-50
`;

const TEXTAREA_CLASS = `
  w-full min-h-[76px] p-[10px_12px] bg-transparent border border-primary/40
  text-primary text-[12px]/[18px] font-[400] outline-none resize-y
  focus:border-primary focus-visible:ring-1 focus-visible:ring-primary transition-colors
  placeholder:text-muted placeholder:text-[11px] disabled:opacity-50
`;
// #endregion

interface Props {
  artwork: Artwork;
  className?: string;
}

export const ArtworkOrderForm = ({ artwork, className = '' }: Props) => {
  const shouldReduceMotion = useReducedMotion();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const profile = useProfileStore((state) => state.profile);
  const isProfileLoading = useProfileStore((state) => state.isLoading);
  const updateProfile = useProfileStore((state) => state.updateProfile);

  const location = useLocation();
  const navigate = useNavigate();

  const [fullNameInput, setFullNameInput] = useState('');
  const [isNameEdited, setIsNameEdited] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { id, title, image_url: image } = artwork;

  const savedFullName = getFullName(profile?.first_name, profile?.last_name, '');
  const hasSavedFullName = Boolean(
    profile?.first_name?.trim() && profile?.last_name?.trim(),
  );
  const displayedNameInput = isNameEdited ? fullNameInput : savedFullName;
  const isWaitingForProfile = isProfileLoading && !profile;

  const email = profile?.email || user?.email || '';
  const phone = profile?.phone_number || '';
  const cityCountry = [profile?.address?.city, profile?.address?.country]
    .filter(Boolean)
    .join(', ');

  const profilePreviewRows = [
    { label: 'email', value: email, linkToSettingsIfEmpty: false },
    { label: 'phone', value: phone, linkToSettingsIfEmpty: true },
    { label: 'location', value: cityCountry, linkToSettingsIfEmpty: true },
  ];

  const handleSubmit = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!isAuthenticated) {
      navigate('/login', {
        state: { from: `${location.pathname}#order-form` },
      });
      return;
    }

    if (isWaitingForProfile) {
      return;
    }

    let parsedName: { first_name: string; last_name: string } | null = null;
    if (!hasSavedFullName) {
      parsedName = parseFullName(displayedNameInput);
      if (!parsedName) {
        setNameError(
          !displayedNameInput.trim()
            ? 'Full name is required'
            : 'Enter both first and last name',
        );
        nameInputRef.current?.focus();
        return;
      }
      setNameError(null);
    }

    setIsSubmitting(true);
    setIsSuccess(false);
    setErrorMessage(null);

    try {
      if (!hasSavedFullName && parsedName) {
        await updateProfile(parsedName);
      }
      await notificationsApi.buyArtwork(id, message);
      setIsSuccess(true);
      setMessage('');
      setIsNameEdited(false);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Failed to send purchase request';
      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="order-form"
      className={`
        flex flex-col gap-[16px] mb-[24px]
        ${className}
      `}
    >
      <div
        className={`
          flex overflow-hidden select-none
          w-screen relative left-[50%] right-[50%] -ml-[50vw] -mr-[50vw]
          border-y border-primary
        `}
      >
        <motion.div
          className="flex shrink-0"
          animate={shouldReduceMotion ? undefined : { x: ['0%', '-50%'] }}
          transition={
            shouldReduceMotion
              ? undefined
              : { repeat: Infinity, ease: 'linear', duration: 10 }
          }
        >
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className={`
                pr-[30px] whitespace-nowrap text-[60px]/[60px]
                lg:text-[min(4.16vw,60px)] lg:leading-[min(4.16vw,60px)]
                font-[200] tracking-[1px] uppercase
              `}
            >
              Inquiry & Order Form <span className="ml-[30px] h-full">/</span>
            </span>
          ))}
        </motion.div>
      </div>

      <div
        className={`
          p-[12px] border border-primary
          lg:px-[24px] lg:py-[32px]
        `}
      >
        <form
          onSubmit={handleSubmit}
          noValidate
          className={`
            flex flex-col gap-[36px]
            lg:flex-row lg:justify-between lg:gap-[64px]
          `}
        >
          <div
            className={`
              flex flex-col justify-between gap-[24px] mt-[12px]
              lg:flex-1 lg:mt-0 lg:mr-[min(5.55vw,80px)]
            `}
          >
            {isAuthenticated ? (
              <>
                <div className="flex flex-col gap-[16px]">
                  <span className="text-[12px]/[18px] font-[500] uppercase tracking-[1px] text-primary">
                    Buyer Contact Details
                  </span>

                  <div className="flex flex-col border-t border-primary/20">
                    <div className="py-[10px] border-b border-primary/20">
                      <div className="flex items-baseline justify-between gap-[16px]">
                        {hasSavedFullName || isWaitingForProfile ? (
                          <>
                            <span className={LABEL_CLASS}>full name</span>
                            <span
                              className={cn(
                                VALUE_CLASS,
                                hasSavedFullName ? 'text-primary' : 'text-muted',
                              )}
                            >
                              {hasSavedFullName ? savedFullName : 'Loading...'}
                            </span>
                          </>
                        ) : (
                          <>
                            <label
                              htmlFor="order-buyer-full-name"
                              className={LABEL_CLASS}
                            >
                              full name
                            </label>
                            <input
                              ref={nameInputRef}
                              id="order-buyer-full-name"
                              name="full_name"
                              type="text"
                              autoComplete="name"
                              maxLength={150}
                              required
                              value={displayedNameInput}
                              onChange={(e) => {
                                setFullNameInput(e.target.value);
                                setIsNameEdited(true);
                                if (nameError) setNameError(null);
                              }}
                              placeholder="NAME SURNAME"
                              disabled={isSubmitting || isSuccess}
                              aria-invalid={Boolean(nameError)}
                              aria-describedby={
                                nameError
                                  ? 'order-buyer-full-name-error'
                                  : undefined
                              }
                              className={NAME_INPUT_CLASS}
                            />
                          </>
                        )}
                      </div>

                      {nameError && (
                        <p
                          id="order-buyer-full-name-error"
                          role="alert"
                          className="mt-[4px] text-red-500 text-[10px]/[14px] font-[500] uppercase tracking-[0.5px] text-right"
                        >
                          {nameError}
                        </p>
                      )}
                    </div>

                    {profilePreviewRows.map((row) => (
                      <div
                        key={row.label}
                        className="flex items-baseline justify-between gap-[16px] py-[10px] border-b border-primary/20"
                      >
                        <span className={LABEL_CLASS}>{row.label}</span>
                        {row.value ? (
                          <span className={cn(VALUE_CLASS, 'text-primary')}>
                            {row.value}
                          </span>
                        ) : row.linkToSettingsIfEmpty ? (
                          <Link
                            to="/profile/settings"
                            className={cn(
                              VALUE_CLASS,
                              'text-muted transition-colors duration-300 hover:text-primary',
                            )}
                          >
                            Not specified
                          </Link>
                        ) : (
                          <span className={cn(VALUE_CLASS, 'text-muted')}>
                            Not specified
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-[8px]">
                  <label
                    htmlFor="order-inquiry-message"
                    className={LABEL_CLASS}
                  >
                    Message to the artist (optional)
                  </label>
                  <textarea
                    id="order-inquiry-message"
                    name="message"
                    rows={3}
                    maxLength={1000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write a short note or question for the artist..."
                    disabled={isSubmitting || isSuccess}
                    className={TEXTAREA_CLASS}
                  />
                </div>

                <div className="flex flex-col gap-[8px]">
                  <p className="text-[11px]/[16px] font-[300] text-muted">
                    These contact details from your profile will be shared with
                    the artist when you submit an inquiry.
                  </p>
                  <Link
                    to="/profile/settings"
                    className="w-fit text-[11px]/[16px] font-[500] uppercase tracking-[1px] text-primary underline underline-offset-[4px] hover:opacity-70 transition-opacity"
                  >
                    Update contact details
                  </Link>
                </div>
              </>
            ) : (
              <div className="flex flex-col justify-center gap-[12px] h-full py-[16px]">
                <span className="text-[12px]/[18px] font-[500] uppercase tracking-[1px] text-primary">
                  Sign in required
                </span>
                <p className="text-[13px]/[20px] font-[300] text-muted max-w-[440px]">
                  Please sign in to submit a purchase inquiry. Your profile
                  contact details will be shared directly with the artist.
                </p>
              </div>
            )}
          </div>

          <div
            className={`
              flex flex-col gap-[36px]
              lg:w-[min(27.77vw,400px)] lg:shrink-0 lg:justify-between lg:gap-[0px]
            `}
          >
            <div
              className={`
                flex flex-col items-center justify-center gap-[12px]
                md:gap-[14px]
                lg:h-full lg:gap-[16px] lg:pb-[24px]
              `}
            >
              <img
                src={image}
                alt={title}
                className={`
                  w-auto h-auto object-contain max-w-[180px] max-h-[200px]
                  md:max-w-[220px] md:max-h-[220px]
                  lg:max-w-full lg:max-h-[min(16.66vw,240px)] lg:object-center
                `}
              />
              <span
                className={`
                  text-[12px]/[18px] font-[300] text-center break-words max-w-full
                  md:text-[14px]/[20px]
                  lg:text-[min(1.11vw,16px)] lg:leading-normal
                `}
              >
                Artwork: "{title}"
              </span>
            </div>

            <div className="flex flex-col gap-[10px] w-full">
              {isAuthenticated ? (
                <button
                  type="submit"
                  disabled={isSubmitting || isSuccess || isWaitingForProfile}
                  className={`
                    w-full py-[10px] bg-primary text-background 
                    text-[16px] font-[500] uppercase tracking-[1px]
                    hover:opacity-80 transition-opacity duration-300 cursor-pointer
                    disabled:opacity-50 disabled:cursor-not-allowed
                  `}
                >
                  {isSubmitting
                    ? 'sending...'
                    : isSuccess
                      ? 'request sent'
                      : 'send'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    navigate('/login', {
                      state: { from: `${location.pathname}#order-form` },
                    })
                  }
                  className={`
                    w-full py-[10px] bg-primary text-background 
                    text-[16px] font-[500] uppercase tracking-[1px]
                    hover:opacity-80 transition-opacity duration-300 cursor-pointer
                  `}
                >
                  sign in to inquire
                </button>
              )}

              {isSuccess && (
                <p
                  role="status"
                  className="text-[12px] uppercase tracking-wide font-[400] text-center"
                >
                  Request sent! The artist has been notified.
                </p>
              )}

              {errorMessage && (
                <p
                  role="alert"
                  className="text-[12px] text-red-500 font-[400] text-center"
                >
                  {errorMessage.endsWith('.')
                    ? errorMessage
                    : `${errorMessage}.`}
                </p>
              )}
            </div>
          </div>
        </form>
      </div>
    </section>
  );
};
