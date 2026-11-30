import { useEffect, useMemo, useRef, useState } from 'react';
import { useOutletContext } from 'react-router-dom';

import { notificationsApi } from '@/services/api';
import { useAuthStore } from '@/store/useAuthStore';
import { useProfileStore } from '@/store/useProfileStore';
import { cn } from '@/utils/cn';
import { handleAvatarError } from '@/utils/handleAvatarError';
import {
  formatE164Phone,
  parseE164Phone,
  sanitizePhoneDigits,
  validateE164Phone,
} from '@/utils/phone';

import type { Address, UserDetail, UserProfile } from '@/types/user';
import type { ArtistProfile, SocialMedia } from '@/types/artist';
import type { ArtworkCategory } from '@/types/artwork';

import {
  ADDRESS_FIELDS,
  ARTIST_TEXT_FIELDS,
  MAX_PHONE_LENGTH,
  PERSONAL_FIELDS,
  type AddressFieldName,
  type ArtistTextFieldName,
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
const FIELD_ERROR_CLASS =
  'mt-[4px] text-red-500 text-[11px]/[14px] font-[500] tracking-[0.5px] uppercase';
//#endregion

type ValidationFieldKey =
  | 'first_name'
  | 'last_name'
  | 'phone_number'
  | AddressFieldName
  | ArtistTextFieldName
  | 'art_categories';

type FieldErrors = Partial<Record<ValidationFieldKey, string>>;

interface ProfileFormSnapshot {
  first_name: string;
  last_name: string;
  phone_number: string;
  address: Address;
  bio: string;
  statement: string;
  style: string;
  art_categories: ArtworkCategory[];
  social_media: SocialMedia;
}

const VALID_CATEGORIES = new Set<string>(
  CATEGORY_OPTIONS.map((option) => option.value),
);

const extractProfileSnapshot = (
  profile: UserProfile | ArtistProfile,
  isArtist: boolean,
): ProfileFormSnapshot => {
  const artist = profile as Partial<ArtistProfile>;
  const rawCategories = Array.isArray(artist.art_categories)
    ? artist.art_categories.filter((cat): cat is ArtworkCategory =>
        VALID_CATEGORIES.has(cat),
      )
    : [];

  return {
    first_name: profile.first_name ?? '',
    last_name: profile.last_name ?? '',
    phone_number: profile.phone_number ?? '',
    address: {
      country: profile.address?.country ?? '',
      city: profile.address?.city ?? '',
      postal_code: profile.address?.postal_code ?? '',
    },
    bio: isArtist ? (artist.bio ?? '') : (artist.bio ?? ''),
    statement: isArtist ? (artist.statement ?? '') : (artist.statement ?? ''),
    style: isArtist ? (artist.style ?? '') : (artist.style ?? ''),
    art_categories: rawCategories,
    social_media: {
      instagram: artist.social_media?.instagram ?? '',
      twitter: artist.social_media?.twitter ?? '',
      telegram: artist.social_media?.telegram ?? '',
      facebook: artist.social_media?.facebook ?? '',
    },
  };
};

interface ProfileSettingsFormProps {
  user: UserDetail;
  profile: UserProfile | ArtistProfile;
  isArtist: boolean;
  isPending: boolean;
  isRejected: boolean;
  isArtistForm: boolean;
  isSaved: boolean;
  onOpenArtistForm: () => void;
  onSaved: () => void;
  onEdit: () => void;
  onArtistSubmitted: () => void;
}

const ProfileSettingsForm = ({
  user,
  profile,
  isArtist,
  isPending,
  isRejected,
  isArtistForm,
  isSaved,
  onOpenArtistForm,
  onSaved,
  onEdit,
  onArtistSubmitted,
}: ProfileSettingsFormProps) => {
  const updateProfile = useProfileStore((state) => state.updateProfile);

  const baseline = useMemo(
    () => extractProfileSnapshot(profile, isArtist),
    [profile, isArtist],
  );

  const [firstName, setFirstName] = useState(baseline.first_name);
  const [lastName, setLastName] = useState(baseline.last_name);
  const [phoneState, setPhoneState] = useState(() =>
    parseE164Phone(baseline.phone_number),
  );
  const [address, setAddress] = useState<Address>(baseline.address);
  const [bio, setBio] = useState(baseline.bio);
  const [statement, setStatement] = useState(baseline.statement);
  const [style, setStyle] = useState(baseline.style);
  const [selectedCategories, setSelectedCategories] = useState<
    ArtworkCategory[]
  >(baseline.art_categories);
  const [socialMedia, setSocialMedia] = useState<SocialMedia>(
    baseline.social_media,
  );

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  useEffect(() => {
    return () => {
      if (avatarPreview) {
        URL.revokeObjectURL(avatarPreview);
      }
    };
  }, [avatarPreview]);

  const formattedPhone = formatE164Phone(
    phoneState.dialCode,
    phoneState.nationalNumber,
  );

  const isDirty = useMemo(() => {
    if (avatarFile !== null) return true;
    if (firstName !== baseline.first_name) return true;
    if (lastName !== baseline.last_name) return true;
    if (formattedPhone !== baseline.phone_number) return true;
    if (address.country !== baseline.address.country) return true;
    if (address.city !== baseline.address.city) return true;
    if (address.postal_code !== baseline.address.postal_code) return true;

    if (isArtist || isArtistForm) {
      if (bio !== baseline.bio) return true;
      if (statement !== baseline.statement) return true;
      if (style !== baseline.style) return true;

      const sortedCurrent = [...selectedCategories].sort().join(',');
      const sortedBase = [...baseline.art_categories].sort().join(',');
      if (sortedCurrent !== sortedBase) return true;

      for (const social of SOCIAL_LINKS_CONFIG) {
        if (
          (socialMedia[social.key] || '') !==
          (baseline.social_media[social.key] || '')
        ) {
          return true;
        }
      }
    }

    return false;
  }, [
    avatarFile,
    firstName,
    lastName,
    formattedPhone,
    address,
    isArtist,
    isArtistForm,
    bio,
    statement,
    style,
    selectedCategories,
    socialMedia,
    baseline,
  ]);

  const clearFieldError = (key: ValidationFieldKey) => {
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleCategoryToggle = (category: ArtworkCategory) => {
    onEdit();
    clearFieldError('art_categories');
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
      onEdit();
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const validateForm = (requireArtistFields: boolean): boolean => {
    const errors: FieldErrors = {};

    if (!firstName.trim()) {
      errors.first_name = 'First name is required';
    }
    if (!lastName.trim()) {
      errors.last_name = 'Last name is required';
    }
    if (formattedPhone && !validateE164Phone(formattedPhone)) {
      errors.phone_number =
        'Enter a valid phone number (max 15 digits with country code)';
    }

    if (requireArtistFields) {
      if (!address.country.trim()) {
        errors.country = 'Country is required';
      }
      if (!address.city.trim()) {
        errors.city = 'City is required';
      }
      if (!address.postal_code.trim()) {
        errors.postal_code = 'Postal code is required';
      }
      if (!bio.trim()) {
        errors.bio = 'About you is required';
      }
      if (!statement.trim()) {
        errors.statement = 'Artist statement is required';
      }
      if (!style.trim()) {
        errors.style = 'Artistic style is required';
      }
      if (selectedCategories.length === 0) {
        errors.art_categories = 'Select at least one category';
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const buildUpdatePayload = (): FormData | Partial<ArtistProfile> => {
    const includeArtistFields = isArtist || isArtistForm;
    const normalizedAddress: Address = {
      country: address.country.trim(),
      city: address.city.trim(),
      postal_code: address.postal_code.trim(),
    };

    const normalizedSocials: SocialMedia = {
      instagram: socialMedia.instagram?.trim() || null,
      twitter: socialMedia.twitter?.trim() || null,
      telegram: socialMedia.telegram?.trim() || null,
      facebook: socialMedia.facebook?.trim() || null,
    };

    if (avatarFile) {
      const formData = new FormData();
      formData.append('first_name', firstName.trim());
      formData.append('last_name', lastName.trim());
      formData.append('phone_number', formattedPhone);
      formData.append('address', JSON.stringify(normalizedAddress));
      formData.append('avatar_url', avatarFile);

      if (includeArtistFields) {
        formData.append('bio', bio.trim());
        formData.append('style', style.trim());
        formData.append('statement', statement.trim());
        formData.append('art_categories', JSON.stringify(selectedCategories));
        formData.append('social_media', JSON.stringify(normalizedSocials));
      }

      return formData;
    }

    return {
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      phone_number: formattedPhone,
      address: normalizedAddress,
      ...(includeArtistFields && {
        bio: bio.trim(),
        style: style.trim(),
        statement: statement.trim(),
        art_categories: selectedCategories,
        social_media: normalizedSocials,
      }),
    };
  };

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError(null);

    if (!validateForm(isArtistForm)) {
      return;
    }

    if (isArtistForm) {
      setIsSubmitting(true);

      try {
        await updateProfile(buildUpdatePayload());
        await notificationsApi.becomeArtist();
        onArtistSubmitted();
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : 'Failed to send become-artist request';
        setSubmitError(message);
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (!isDirty || isSaved) {
      return;
    }

    setIsSubmitting(true);

    try {
      await updateProfile(buildUpdatePayload());
      setAvatarFile(null);
      setAvatarPreview(null);
      onSaved();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Failed to update your profile';
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const personalFieldValues: Record<PersonalFieldName, string> = {
    first_name: firstName,
    last_name: lastName,
    email: user.email,
    phone_number: formattedPhone,
  };

  const handlePersonalInputChange = (name: PersonalFieldName, value: string) => {
    onEdit();
    if (name === 'first_name') {
      setFirstName(value);
      clearFieldError('first_name');
    } else if (name === 'last_name') {
      setLastName(value);
      clearFieldError('last_name');
    }
  };

  const artistTextValues: Record<ArtistTextFieldName, string> = {
    bio,
    statement,
    style,
  };

  const handleArtistTextChange = (name: ArtistTextFieldName, value: string) => {
    onEdit();
    clearFieldError(name);
    if (name === 'bio') setBio(value);
    else if (name === 'statement') setStatement(value);
    else if (name === 'style') setStyle(value);
  };

  const isSubmitDisabled =
    isSubmitting || (!isArtistForm && (!isDirty || isSaved));

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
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
                aria-label="Upload profile avatar"
                className="hidden"
                onChange={handleAvatarChange}
              />

              {avatarPreview || profile.avatar_url ? (
                <img
                  src={avatarPreview || profile.avatar_url!}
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
                const isEmail = input.name === 'email';
                const isPhone = input.name === 'phone_number';

                if (isPhone) {
                  return (
                    <div key={input.name} className="relative w-full">
                      <PhoneInputWithCode
                        dialCode={phoneState.dialCode}
                        nationalNumber={phoneState.nationalNumber}
                        onDialCodeChange={(nextDialCode) => {
                          onEdit();
                          clearFieldError('phone_number');
                          setPhoneState((prev) => ({
                            dialCode: nextDialCode,
                            nationalNumber: sanitizePhoneDigits(
                              prev.nationalNumber,
                              MAX_PHONE_LENGTH - nextDialCode.length,
                            ),
                          }));
                        }}
                        onNationalNumberChange={(nextNumber) => {
                          onEdit();
                          clearFieldError('phone_number');
                          setPhoneState((prev) => ({
                            ...prev,
                            nationalNumber: nextNumber,
                          }));
                        }}
                        placeholder={input.placeholder}
                        disabled={input.disabled}
                      />
                      {fieldErrors.phone_number && (
                        <p className={FIELD_ERROR_CLASS}>
                          {fieldErrors.phone_number}
                        </p>
                      )}
                    </div>
                  );
                }

                const fieldError =
                  input.name === 'first_name'
                    ? fieldErrors.first_name
                    : input.name === 'last_name'
                      ? fieldErrors.last_name
                      : undefined;

                return (
                  <div key={input.name} className="relative w-full">
                    <label
                      htmlFor={`profile-${input.name}`}
                      className="sr-only"
                    >
                      {input.placeholder}
                    </label>
                    <input
                      id={`profile-${input.name}`}
                      type={input.type}
                      name={input.name}
                      placeholder={input.placeholder}
                      value={personalFieldValues[input.name]}
                      onChange={(e) =>
                        handlePersonalInputChange(input.name, e.target.value)
                      }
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
                    {fieldError && (
                      <p className={FIELD_ERROR_CLASS}>{fieldError}</p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col gap-[8px] px-[8px] md:px-[24px] lg:px-0">
              <span className={TEXT_BASE}>address</span>
              <div className={BOX_CONTAINER_CLASS}>
                {ADDRESS_FIELDS.map((field) => {
                  const fieldError = fieldErrors[field.name];

                  return (
                    <div key={field.name} className="flex flex-col">
                      <div className="flex justify-between items-end border-b border-muted border-dotted pb-[2px]">
                        <input
                          id={`profile-address-${field.name}`}
                          type={field.type}
                          name={field.name}
                          value={address[field.name]}
                          onChange={(e) => {
                            onEdit();
                            clearFieldError(field.name);
                            setAddress((prev) => ({
                              ...prev,
                              [field.name]: e.target.value,
                            }));
                          }}
                          className={cn(INPUT_CLASS, 'border-none pb-0')}
                        />
                        <label
                          htmlFor={`profile-address-${field.name}`}
                          className={cn(
                            TEXT_BASE,
                            'text-muted whitespace-nowrap shrink-0 ml-[20px]',
                          )}
                        >
                          {field.label}
                          {isArtistForm ? ' *' : ''}
                        </label>
                      </div>
                      {fieldError && (
                        <p className={FIELD_ERROR_CLASS}>{fieldError}</p>
                      )}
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
              const fieldError = fieldErrors[field.name];

              return (
                <div key={field.name} className="flex flex-col gap-[12px]">
                  <label htmlFor={`profile-${field.name}`} className={TEXT_BASE}>
                    {field.label}
                    {isArtistForm ? ' *' : ''}
                  </label>
                  <textarea
                    id={`profile-${field.name}`}
                    name={field.name}
                    placeholder={field.placeholder}
                    value={artistTextValues[field.name]}
                    onChange={(e) =>
                      handleArtistTextChange(field.name, e.target.value)
                    }
                    onInput={handleTextareaInput}
                    className={TEXTAREA_CLASS}
                  />
                  {fieldError && (
                    <p className={FIELD_ERROR_CLASS}>{fieldError}</p>
                  )}
                </div>
              );
            })}

            <div className="flex flex-col gap-[12px]">
              <span className={TEXT_BASE}>
                category{isArtistForm ? ' *' : ''}
              </span>
              <div className="flex flex-wrap gap-[8px]">
                {CATEGORY_OPTIONS.map((option) => {
                  const isSelected = selectedCategories.includes(option.value);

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
              {fieldErrors.art_categories && (
                <p className={FIELD_ERROR_CLASS}>
                  {fieldErrors.art_categories}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-[16px] lg:max-w-[600px]">
              <span className={TEXT_BASE}>social</span>
              <div className="flex flex-col gap-[24px]">
                {SOCIAL_LINKS_CONFIG.map((social) => (
                  <div
                    key={social.key}
                    className="relative flex items-center w-full"
                  >
                    <label
                      htmlFor={`profile-social-${social.key}`}
                      className="sr-only"
                    >
                      {social.placeholder}
                    </label>
                    <input
                      id={`profile-social-${social.key}`}
                      type="text"
                      name={social.key}
                      placeholder={social.placeholder}
                      value={socialMedia[social.key] ?? ''}
                      onChange={(e) => {
                        onEdit();
                        setSocialMedia((prev) => ({
                          ...prev,
                          [social.key]: e.target.value,
                        }));
                      }}
                      className={cn(INPUT_CLASS, 'pr-[28px]')}
                    />
                    <img
                      src={social.icon}
                      alt={social.key}
                      className="absolute right-0 bottom-[6px] w-[16px] h-[16px] pointer-events-none"
                    />
                  </div>
                ))}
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
                onClick={onOpenArtistForm}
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
            disabled={isSubmitDisabled}
            className={cn(
              ACTION_BUTTON_BASE,
              'bg-primary text-background py-[10px] text-[16px] font-[600]',
              isSubmitDisabled
                ? 'opacity-50 cursor-not-allowed'
                : 'hover:opacity-70',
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
  );
};

export const ProfileSettings = () => {
  const { user, profile } = useOutletContext<{
    user: UserDetail | null;
    profile: UserProfile | ArtistProfile;
  }>();
  const setUser = useAuthStore((state) => state.setUser);

  const [isArtistForm, setIsArtistForm] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [formRevision, setFormRevision] = useState(0);
  const savedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (savedTimerRef.current !== null) {
        window.clearTimeout(savedTimerRef.current);
      }
    };
  }, []);

  if (!user || !profile) return null;

  const isArtist = user.role?.toLowerCase() === 'artist';
  const isPending = user.application_status === 'pending';
  const isRejected = user.application_status === 'rejected';

  const handleSaved = () => {
    setIsSaved(true);
    setFormRevision((prev) => prev + 1);

    if (savedTimerRef.current !== null) {
      window.clearTimeout(savedTimerRef.current);
    }
    savedTimerRef.current = window.setTimeout(() => {
      setIsSaved(false);
    }, 5000);
  };

  const handleEdit = () => {
    if (isSaved) {
      setIsSaved(false);
      if (savedTimerRef.current !== null) {
        window.clearTimeout(savedTimerRef.current);
        savedTimerRef.current = null;
      }
    }
  };

  const handleArtistSubmitted = () => {
    setUser({ ...user, application_status: 'pending' });
    setIsArtistForm(false);
    setFormRevision((prev) => prev + 1);
  };

  return (
    <section id="profile-settings">
      <ProfileSettingsForm
        key={`${user.id}-${user.email}-${user.role}-${formRevision}`}
        user={user}
        profile={profile}
        isArtist={isArtist}
        isPending={isPending}
        isRejected={isRejected}
        isArtistForm={isArtistForm}
        isSaved={isSaved}
        onOpenArtistForm={() => {
          handleEdit();
          setIsArtistForm(true);
        }}
        onSaved={handleSaved}
        onEdit={handleEdit}
        onArtistSubmitted={handleArtistSubmitted}
      />
    </section>
  );
};
