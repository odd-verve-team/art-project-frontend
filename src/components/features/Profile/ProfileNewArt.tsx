import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { artistsApi } from '@/services/api';
import { cn } from '@/utils/cn';

import { ProfileFormDropdown } from './ProfileFormDropdown';
import { ProfileArtUploader } from './ProfileArtUploader';

import {
  FILTER_LIMITS,
  MEDIUM_OPTIONS,
  CATEGORY_OPTIONS,
} from '@/constants/gallery';

import PencilIcon from '@/assets/pencil-icon.svg';

// #region Constants & Styles
const INPUT_GROUP = `
  group flex items-center justify-between 
  pb-[4px] border-b border-primary transition-colors duration-300
  focus-within:border-primary/50
`;

const INPUT_LABEL = `
  text-[12px] text-primary uppercase font-[400] tracking-[1px] shrink-0
  md:text-[14px]
  lg:text-[16px]
`;

const NUMBER_INPUT = `
  w-[42px] h-[24px] 
  bg-transparent outline-none border border-primary transition-colors
  text-center text-primary font-[500] text-[16px]/[24px]
  focus:border-primary/50
  md:w-[48px] md:h-[28px]
`;

const MULTIPLIER_TEXT = `
  text-primary font-[500] text-[16px]/[24px]
`;
// #endregion

export interface NewArtFormData {
  image: FileList | null;
  title: string;
  painting_width: number;
  painting_height: number;
  year: number;
  medium: string;
  category: string;
  description: string;
  price: number;
}

export const ProfileNewArt = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    control,
    formState: { isValid, errors },
  } = useForm<NewArtFormData>({
    mode: 'onChange',
  });

  const titleValue = useWatch({ control, name: 'title' });
  const selectedYear = useWatch({ control, name: 'year' });
  const selectedMedium = useWatch({ control, name: 'medium' });
  const selectedCategory = useWatch({ control, name: 'category' });
  const currentImage = useWatch({ control, name: 'image' });

  const yearOptions = Array.from(
    { length: FILTER_LIMITS.MAX_YEAR - FILTER_LIMITS.MIN_YEAR + 1 },
    (_, i) => {
      const year = FILTER_LIMITS.MAX_YEAR - i;
      return { label: year, value: year };
    },
  );

  const onSubmit = async (data: NewArtFormData) => {
    if (!data.image || data.image.length === 0) return;

    setIsSubmitting(true);
    setSubmitError(null);

    const file = data.image[0];
    const formData = new FormData();

    formData.append('title', data.title);
    formData.append('painting_width', String(data.painting_width));
    formData.append('painting_height', String(data.painting_height));
    formData.append('year', String(data.year));
    formData.append('medium', data.medium);
    formData.append('category', data.category);
    formData.append('description', data.description);
    formData.append('price', String(data.price));
    formData.append('image', file);

    try {
      await artistsApi.createArtwork(formData);
      reset();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to create artwork';
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTextareaKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>,
  ) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      e.currentTarget.blur();
    }
    if (e.key === 'Escape') {
      e.currentTarget.blur();
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === 'Escape') {
      e.preventDefault();
      e.currentTarget.blur();
    }
  };

  const { onChange: priceOnChange, ...priceRegister } = register('price', {
    required: 'Price is required',
    min: { value: 1, message: 'Price must be at least 1 €' },
    max: {
      value: FILTER_LIMITS.MAX_PRICE,
      message: 'Maximum price is 75.000 €',
    },
    setValueAs: (v) => {
      const parsed = parseInt(String(v).replace(/\D/g, ''), 10);
      return Number.isNaN(parsed) ? undefined : parsed;
    },
  });

  const { onChange: widthOnChange, ...widthRegister } = register(
    'painting_width',
    {
      required: true,
      min: { value: 1, message: 'Dimensions must be at least 1 cm' },
      max: { value: 9999, message: 'Maximum dimension is 9999 cm' },
      setValueAs: (v) => {
        const parsed = parseInt(String(v).replace(/\D/g, ''), 10);
        return Number.isNaN(parsed) ? undefined : parsed;
      },
    },
  );

  const { onChange: heightOnChange, ...heightRegister } = register(
    'painting_height',
    {
      required: true,
      min: { value: 1, message: 'Dimensions must be at least 1 cm' },
      max: { value: 9999, message: 'Maximum dimension is 9999 cm' },
      setValueAs: (v) => {
        const parsed = parseInt(String(v).replace(/\D/g, ''), 10);
        return Number.isNaN(parsed) ? undefined : parsed;
      },
    },
  );

  const { onChange: descOnChange, ...descRegister } = register('description', {
    required: true,
  });

  const isFormReady = isValid && currentImage && !isSubmitting;

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className={`
        flex flex-col gap-[32px] 
        p-[16px_8px] border border-primary
        md:p-[24px]
        lg:flex-row lg:justify-between lg:items-stretch lg:gap-[64px] lg:border-none lg:p-0
      `}
    >
      <div
        className={`
          order-2 flex flex-col gap-[32px]
          lg:order-1 lg:flex-1 lg:max-w-[600px]
        `}
      >
        <div className={INPUT_GROUP}>
          <label htmlFor="artwork-title" className={INPUT_LABEL}>
            Name
          </label>
          <input
            id="artwork-title"
            type="text"
            placeholder="TITLE"
            {...register('title', { required: true })}
            onKeyDown={handleInputKeyDown}
            className={`
              flex-1 ml-[16px] truncate
              bg-transparent outline-none 
              text-right text-primary font-[500] text-[16px]/[24px] 
              placeholder:text-primary/50 focus:placeholder:text-transparent
            `}
          />

          {!titleValue && (
            <img
              src={PencilIcon}
              alt="Edit"
              className="w-[12px] h-[12px] ml-[8px] pointer-events-none group-focus-within:hidden"
            />
          )}
        </div>

        <div>
          <div className={INPUT_GROUP}>
            <label className={INPUT_LABEL}>Size</label>

            <div className="flex items-center justify-end gap-[6px] ml-[16px]">
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                aria-label="Artwork width in cm"
                {...widthRegister}
                onKeyDown={handleInputKeyDown}
                onChange={(e) => {
                  e.target.value = e.target.value.replace(/\D/g, '');
                  widthOnChange(e);
                }}
                className={NUMBER_INPUT}
              />
              <span className={MULTIPLIER_TEXT}>×</span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                aria-label="Artwork height in cm"
                {...heightRegister}
                onKeyDown={handleInputKeyDown}
                onChange={(e) => {
                  e.target.value = e.target.value.replace(/\D/g, '');
                  heightOnChange(e);
                }}
                className={NUMBER_INPUT}
              />
              <span className={MULTIPLIER_TEXT}>cm</span>
            </div>
          </div>

          {(errors.painting_width || errors.painting_height) && (
            <p className="mt-[6px] text-red-500 text-[11px] uppercase tracking-[0.5px] text-right">
              {errors.painting_width?.message ||
                errors.painting_height?.message}
            </p>
          )}
        </div>

        <input
          type="hidden"
          {...register('year', {
            required: true,
            min: FILTER_LIMITS.MIN_YEAR,
            max: new Date().getFullYear(),
          })}
        />
        <input type="hidden" {...register('medium', { required: true })} />
        <input type="hidden" {...register('category', { required: true })} />

        <ProfileFormDropdown
          label="Year"
          value={selectedYear}
          options={yearOptions}
          onSelect={(val) =>
            setValue('year', val as number, { shouldValidate: true })
          }
        />
        <ProfileFormDropdown
          label="Medium"
          value={selectedMedium}
          options={MEDIUM_OPTIONS}
          onSelect={(val) =>
            setValue('medium', val as string, { shouldValidate: true })
          }
        />
        <ProfileFormDropdown
          label="Category"
          value={selectedCategory}
          options={CATEGORY_OPTIONS}
          onSelect={(val) =>
            setValue('category', val as string, { shouldValidate: true })
          }
        />

        <div className="flex flex-col gap-[12px]">
          <label htmlFor="artwork-description" className={INPUT_LABEL}>
            Description
          </label>
          <textarea
            id="artwork-description"
            {...descRegister}
            onChange={(e) => {
              descOnChange(e);
              e.target.style.height = 'auto';
              e.target.style.height = `${e.target.scrollHeight}px`;
            }}
            onKeyDown={handleTextareaKeyDown}
            placeholder="CONCEPT, INSPIRATION OR ARTWORK DETAILS..."
            className={`
              w-full min-h-[120px] p-[12px_16px] 
              bg-transparent outline-none border border-primary transition-colors
              resize-none overflow-hidden
              text-primary font-[500] text-[12px]/[18px]
              focus:border-primary/50
              md:text-[14px]/[20px]
              lg:min-h-[160px]
            `}
          />
        </div>

        <div>
          <div className={INPUT_GROUP}>
            <label htmlFor="artwork-price" className={INPUT_LABEL}>
              Price
            </label>

            <div className="flex flex-1 items-center justify-end ml-[16px] gap-[4px]">
              <input
                id="artwork-price"
                type="text"
                inputMode="numeric"
                placeholder="0"
                {...priceRegister}
                onKeyDown={handleInputKeyDown}
                onChange={(e) => {
                  const onlyNumbers = e.target.value.replace(/\D/g, '');
                  e.target.value = onlyNumbers.replace(
                    /\B(?=(\d{3})+(?!\d))/g,
                    '.',
                  );
                  priceOnChange(e);
                }}
                className={`
                  w-full bg-transparent outline-none 
                  text-right text-primary font-[500] text-[16px]/[24px] 
                  placeholder:text-primary/50
                `}
              />
              <span className={MULTIPLIER_TEXT}>€</span>
            </div>
          </div>

          {errors.price && (
            <p className="mt-[6px] text-red-500 text-[11px] uppercase tracking-[0.5px] text-right">
              {errors.price.message}
            </p>
          )}
        </div>
      </div>

      <div
        className={`
          contents
          lg:order-2 lg:flex lg:flex-col lg:justify-between lg:shrink-0
          lg:w-[360px] xl:w-[400px]
        `}
      >
        <div className="order-1 lg:order-none">
          <ProfileArtUploader
            currentImage={currentImage}
            onImageSelect={(fileList) =>
              setValue('image', fileList, { shouldValidate: true })
            }
          />
        </div>

        <button
          type="submit"
          disabled={!isFormReady}
          className={cn(
            `order-3 w-full mt-[16px] py-[14px] text-[14px] font-[500] tracking-[1px] uppercase transition-all duration-300 lg:order-none lg:mt-[32px]`,
            isFormReady
              ? 'bg-primary text-background cursor-pointer hover:opacity-80'
              : 'bg-primary/50 text-background/80 cursor-not-allowed',
          )}
        >
          {isSubmitting ? 'Submitting...' : 'Submit for approval'}
        </button>

        {submitError && (
          <p className="order-4 mt-2 text-red-500 text-[12px] text-center uppercase tracking-[1px] lg:order-none">
            {submitError}
          </p>
        )}
      </div>
    </form>
  );
};
