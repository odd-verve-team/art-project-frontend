import { useOutletContext } from 'react-router-dom';
import { useState } from 'react';

import { notificationsApi } from '@/services/api';
import { useAuthStore } from '@/store/useAuthStore';
import { useProfileStore } from '@/store/useProfileStore';
import { cn } from '@/utils/cn';
import { handleAvatarError } from '@/utils/handleAvatarError';
import {
  formatE164Phone,
  parseE164Phone,
  sanitizePhoneDigits,
} from '@/utils/phone';

import type { UserDetail, UserProfile } from '@/types/user';
import type { ArtistProfile } from '@/types/artist';
import type { ArtworkCategory } from '@/types/artwork';

import {
  ADDRESS_FIELDS,
  ARTIST_TEXT_FIELDS,
  MAX_PHONE_LENGTH,
  PERSONAL_FIELDS,
  type PersonalFieldName,
} from '@/constants/profile';
import { DEFAULT_AVATAR, SOCIAL_LINKS_CONFIG } from '@/constants/common';
import { CATEGORY_OPTIONS } from '@/constants/gallery';
import { PhoneInputWithCode } from './PhoneInputWithCode';

// #region Constants & Styles
const TEXT_BASE = `
  text-[12px]/[24px] font-[500] tracking-[1px] uppercase
  md:text-[13px]/[24px]
  lg:text-[14px]/[24px]
`;

const INPUT_CLASS = cn(
  TEXT_BASE,
  'w-full pb-[2px] bg-transparent border-b border-primary text-primary outline-none',
  'placeholder:text-muted focus:border-primary/50 transition-colors duration-300',
);

const TEXTAREA_CLASS = cn(
  INPUT_CLASS,
  'p-[12px_24px] pb-[12px] border border-muted resize-none overflow-hidden font-[300]',
  'focus:border-primary hover:border-primary',
);

const CATEGORY_BTN_BASE = cn(
  TEXT_BASE,
  'font-[300] p-[5px_15px] lg:p-[8px_20px] border outline-none cursor-pointer transition-colors duration-300',
);

const BOX_CONTAINER_CLASS =
  'flex flex-col gap-[20px] p-[24px] border border-muted';
const ACTION_BUTTON_BASE =
  'w-full uppercase tracking-[1px] transition-opacity duration-500 ease-in-out cursor-pointer';
//#endregion

export const ProfileSettings = () => {
  const { user, profile } = useOutletContext<{
    user: UserDetail | null;
    profile: UserProfile;
  }>();
  const setUser = useAuthStore((state) => state.setUser);
  const updateProfile = useProfileStore((state) => state.updateProfile);

  const [isArtistForm, setIsArtistForm] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<
    ArtworkCategory[]
  >([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [phoneState, setPhoneState] = useState(() =>
    parseE164Phone(profile.phone_number),
  );

  if (!user) return null;

  const isArtist = user.role?.toLowerCase() === 'artist';
  const isPending = user.application_status === 'pending';
  const isRejected = user.application_status === 'rejected';

  const { avatar_url: image } = profile;

  const personalValues: Record<PersonalFieldName, string | null> = {
    first_name: profile.first_name,
    last_name: profile.last_name,
    email: user.email,
    phone_number: profile.phone_number,
  };

  const formattedPhone = formatE164Phone(
    phoneState.dialCode,
    phoneState.nationalNumber,
  );

  const artistProfile = isArtist ? (profile as ArtistProfile) : null;

  const handleCategoryToggle = (category: ArtworkCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category],
    );
  };

  const handleTextareaInput = (e: React.FormEvent<HTMLTextAreaElement>) => {
    const target = e.currentTarget;
    target.style.height = 'auto';
    target.style.height = `${target.scrollHeight}px`;
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setAvatarFile(file);

      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isArtistForm) {
      setIsSubmitting(true);
      setSubmitError(null);

      try {
        await notificationsApi.becomeArtist();
        setUser({ ...user, application_status: 'pending' });
        setIsArtistForm(false);
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : 'Failed to send become-artist request';
        setSubmitError(message);
      } finally {
        setIsSubmitting(false);
      }
    } else {
      setIsSubmitting(true);
      setSubmitError(null);
      setIsSaved(false);

      const formData = new FormData(e.currentTarget);
      const dataToUpdate: Partial<UserProfile | ArtistProfile> = {
        first_name: String(formData.get('first_name') || ''),
        last_name: String(formData.get('last_name') || ''),
        phone_number: String(formData.get('phone_number') || ''),
        address: {
          country: String(formData.get('country') || ''),
          city: String(formData.get('city') || ''),
          postal_code: String(formData.get('postal_code') || ''),
        },
        ...(isArtist && {
          bio: String(formData.get('bio') || ''),
          style: String(formData.get('style') || ''),
          statement: String(formData.get('statement') || ''),
          social_media: {
            instagram: (formData.get('instagram') as string) || null,
            telegram: (formData.get('telegram') as string) || null,
            twitter: (formData.get('twitter') as string) || null,
            facebook: (formData.get('facebook') as string) || null,
          },
        }),
      };

      if (avatarFile) {
        dataToUpdate.avatar = avatarFile;
      }

      try {
        await updateProfile(dataToUpdate);
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 5000);

        if (avatarPreview) {
          URL.revokeObjectURL(avatarPreview);
          setAvatarPreview(null);
          setAvatarFile(null);
        }
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : 'Failed to update your profile';
        setSubmitError(message);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <section id="profile-settings">
      <form
        onSubmit={handleSubmit}
        className="border border-b-0 border-primary lg:border-none"
      >
        <div className="flex flex-col gap-[32px] lg:gap-[40px]">
          <div
            className={`
              flex flex-col gap-[32px]
              lg:flex-row lg:justify-between lg:items-start lg:gap-[64px]
            `}
          >
            <div
              className={`
                order-1 flex justify-center mt-[30px]
                lg:order-2 lg:mt-0 lg:shrink-0
              `}
            >
              <label
                className={`
                  relative flex items-center justify-center cursor-pointer group overflow-hidden
                  border border-primary p-[16px] w-[162px] h-[186px]
                  md:w-[220px] md:h-[250px] md:p-[20px]
                  lg:w-[320px] lg:h-[360px] lg:p-[24px]
                `}
              >
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/webp"
                  className="hidden"
                  onChange={handleAvatarChange}
                />

                {avatarPreview || image ? (
                  <img
                    src={avatarPreview || image!}
                    alt="Profile Avatar"
                    onError={handleAvatarError}
                    className="w-full h-full object-cover transition-opacity group-hover:opacity-70"
                  />
                ) : (
                  <img
                    src={DEFAULT_AVATAR}
                    alt="No Avatar"
                    onError={handleAvatarError}
                    className="transition-opacity group-hover:opacity-70"
                  />
                )}

                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-white text-[12px] uppercase tracking-[1px] font-[500]">
                    Change Photo
                  </span>
                </div>
              </label>
            </div>

            <div
              className={`
                order-2 flex flex-col gap-[32px]
                lg:order-1 lg:flex-1 lg:max-w-[600px]
              `}
            >
              <div className="flex flex-col gap-[24px] px-[8px] md:px-[24px] lg:px-0">
                {PERSONAL_FIELDS.map((input) => {
                  const value = personalValues[input.name];
                  const isEmail = input.name === 'email';
                  const isPhone = input.name === 'phone_number';

                  if (isPhone) {
                    return (
                      <div key={input.name} className="relative w-full">
                        <input
                          type="hidden"
                          name="phone_number"
                          value={formattedPhone}
                        />
                        <PhoneInputWithCode
                          dialCode={phoneState.dialCode}
                          nationalNumber={phoneState.nationalNumber}
                          onDialCodeChange={(nextDialCode) =>
                            setPhoneState((prev) => ({
                              dialCode: nextDialCode,
                              nationalNumber: sanitizePhoneDigits(
                                prev.nationalNumber,
                                MAX_PHONE_LENGTH - nextDialCode.length,
                              ),
                            }))
                          }
                          onNationalNumberChange={(nextNumber) =>
                            setPhoneState((prev) => ({
                              ...prev,
                              nationalNumber: nextNumber,
                            }))
                          }
                          placeholder={input.placeholder}
                          disabled={input.disabled}
                        />
                      </div>
                    );
                  }

                  return (
                    <div key={input.name} className="relative w-full">
                      <input
                        type={input.type}
                        name={input.name}
                        placeholder={input.placeholder}
                        defaultValue={value ? String(value) : ''}
                        className={cn(
                          INPUT_CLASS,
                          input.disabled && 'opacity-70 cursor-not-allowed',
                        )}
                        disabled={input.disabled}
                      />
                      {isEmail ? (
                        <span className="absolute right-0 bottom-[2px] text-[12px]">
                          ✓
                        </span>
                      ) : input.required ? (
                        <span className="absolute right-0 top-0 text-[24px]">
                          *
                        </span>
                      ) : null}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-col gap-[8px] px-[8px] md:px-[24px] lg:px-0">
                <span className={TEXT_BASE}>address</span>
                <div className={BOX_CONTAINER_CLASS}>
                  {ADDRESS_FIELDS.map((field) => {
                    const value = profile.address?.[field.name];

                    return (
                      <div
                        key={field.name}
                        className="flex justify-between items-end border-b border-muted border-dotted pb-[2px]"
                      >
                        <input
                          type={field.type}
                          name={field.name}
                          defaultValue={value ? String(value) : ''}
                          className={cn(INPUT_CLASS, 'border-none pb-0')}
                        />
                        <span
                          className={cn(
                            TEXT_BASE,
                            'text-muted whitespace-nowrap shrink-0 ml-[20px]',
                          )}
                        >
                          {field.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {(isArtist || isArtistForm) && (
            <div className="flex flex-col gap-[24px] px-[8px] md:px-[24px] lg:px-0 lg:gap-[32px]">
              {ARTIST_TEXT_FIELDS.map((field) => {
                const value = artistProfile?.[field.name];

                return (
                  <div key={field.name} className="flex flex-col gap-[12px]">
                    <span className={TEXT_BASE}>{field.label}</span>
                    <textarea
                      name={field.name}
                      placeholder={field.placeholder}
                      defaultValue={value || ''}
                      onInput={handleTextareaInput}
                      className={TEXTAREA_CLASS}
                    />
                  </div>
                );
              })}

              <div className="flex flex-col gap-[12px]">
                <span className={TEXT_BASE}>category</span>
                <div className="flex flex-wrap gap-[8px]">
                  {CATEGORY_OPTIONS.map((option) => {
                    const isSelected = selectedCategories.includes(
                      option.value,
                    );

                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => handleCategoryToggle(option.value)}
                        className={cn(
                          CATEGORY_BTN_BASE,
                          isSelected
                            ? 'bg-primary text-background hover:opacity-70'
                            : 'bg-background text-primary hover:bg-gray-100',
                        )}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-[16px] lg:max-w-[600px]">
                <span className={TEXT_BASE}>social</span>
                <div className="flex flex-col gap-[24px]">
                  {SOCIAL_LINKS_CONFIG.map((social) => {
                    const value = artistProfile?.social_media?.[social.key];

                    return (
                      <div
                        key={social.key}
                        className="relative flex items-center w-full"
                      >
                        <input
                          type="text"
                          name={social.key}
                          placeholder={social.placeholder}
                          defaultValue={value || ''}
                          className={cn(INPUT_CLASS, 'pr-[28px]')}
                        />
                        <img
                          src={social.icon}
                          alt={social.key}
                          className="absolute right-0 bottom-[6px] w-[16px] h-[16px] pointer-events-none"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          <div
            className={`
              flex flex-col gap-[10px]
              lg:w-[320px] lg:ml-auto
            `}
          >
            {!isArtist &&
              (isPending ? (
                <button
                  type="button"
                  disabled
                  className={cn(
                    ACTION_BUTTON_BASE,
                    'text-[14px] font-[500] opacity-60 cursor-not-allowed',
                  )}
                >
                  Application under review
                </button>
              ) : !isArtistForm ? (
                <button
                  type="button"
                  onClick={() => setIsArtistForm(true)}
                  className={cn(
                    ACTION_BUTTON_BASE,
                    'text-[14px] font-[500] hover:opacity-70',
                  )}
                >
                  {isRejected
                    ? 'Re-apply to become an artist'
                    : 'To become an artist'}
                </button>
              ) : null)}

            <button
              type="submit"
              disabled={isSubmitting}
              className={cn(
                ACTION_BUTTON_BASE,
                'bg-primary text-background py-[10px] text-[16px] font-[600] hover:opacity-70',
                isSubmitting && 'opacity-70 cursor-not-allowed',
              )}
            >
              {isSubmitting
                ? isArtistForm
                  ? 'Submitting...'
                  : 'Saving...'
                : isSaved
                  ? 'Saved!'
                  : isArtistForm
                    ? 'Submit for approval'
                    : 'Save'}
            </button>

            {submitError && (
              <p className="text-red-500 text-[12px] text-center lg:text-right mt-[4px]">
                {submitError}
              </p>
            )}
          </div>
        </div>
      </form>
    </section>
  );
};
