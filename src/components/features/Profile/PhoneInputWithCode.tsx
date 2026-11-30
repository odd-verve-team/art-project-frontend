import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import {
  COUNTRY_DIAL_CODES,
  MAX_PHONE_LENGTH,
} from '@/constants/profile';
import { sanitizePhoneDigits } from '@/utils/phone';
import { cn } from '@/utils/cn';

import ArrowIcon from '@/assets/social-arrow-icon.svg';

// #region Constants & Styles
const TEXT_BASE = `
  text-[12px]/[24px] font-[500] tracking-[1px] uppercase
  md:text-[13px]/[24px]
  lg:text-[14px]/[24px]
`;

const INPUT_CLASS = cn(
  TEXT_BASE,
  'w-full pb-[2px] bg-transparent text-primary outline-none',
  'placeholder:text-muted transition-colors duration-300',
);
// #endregion

interface PhoneInputWithCodeProps {
  dialCode: string;
  nationalNumber: string;
  onDialCodeChange: (dialCode: string) => void;
  onNationalNumberChange: (nationalNumber: string) => void;
  placeholder?: string;
  disabled?: boolean;
  inputId?: string;
  className?: string;
}

export const PhoneInputWithCode = ({
  dialCode,
  nationalNumber,
  onDialCodeChange,
  onNationalNumberChange,
  placeholder = 'phone number',
  disabled = false,
  inputId = 'profile-phone-number',
  className = '',
}: PhoneInputWithCodeProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const maxLocalDigits = MAX_PHONE_LENGTH - dialCode.length;

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div
      className={cn(
        'relative flex items-end gap-[12px] w-full border-b border-primary focus-within:border-primary/50 transition-colors duration-300',
        className,
      )}
    >
      <div ref={dropdownRef} className="relative shrink-0">
        <button
          type="button"
          disabled={disabled}
          aria-label="Select country dial code"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((prev) => !prev)}
          className={cn(
            TEXT_BASE,
            'flex items-center gap-[6px] pb-[2px] pr-[8px] border-r border-primary/30 cursor-pointer outline-none',
            disabled && 'opacity-70 cursor-not-allowed',
          )}
        >
          <span>{dialCode}</span>
          <img
            src={ArrowIcon}
            aria-hidden="true"
            className={cn(
              'w-[7px] h-[7px] invert transition-transform duration-300 ease-in-out',
              '-rotate-45',
              isOpen && 'rotate-[135deg]',
            )}
          />
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              key="dial-code-menu"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="absolute left-0 top-full mt-[4px] z-30 min-w-[210px] overflow-hidden bg-background border border-primary"
            >
              <div className="flex flex-col max-h-[200px] overflow-y-auto overscroll-contain">
                {COUNTRY_DIAL_CODES.map((option) => {
                  const isSelected = option.dialCode === dialCode;

                  return (
                    <button
                      key={`${option.code}-${option.dialCode}`}
                      type="button"
                      onClick={() => {
                        onDialCodeChange(option.dialCode);
                        setIsOpen(false);
                      }}
                      className={cn(
                        'w-full px-[12px] py-[8px] text-left text-[11px]/[16px] font-[500] uppercase tracking-[0.5px] cursor-pointer transition-colors',
                        isSelected
                          ? 'bg-primary text-background'
                          : 'bg-background text-primary hover:bg-primary/10',
                      )}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <input
        id={inputId}
        type="tel"
        inputMode="numeric"
        maxLength={maxLocalDigits}
        placeholder={placeholder}
        value={nationalNumber}
        disabled={disabled}
        onChange={(e) => {
          onNationalNumberChange(
            sanitizePhoneDigits(e.target.value, maxLocalDigits),
          );
        }}
        className={INPUT_CLASS}
      />
    </div>
  );
};
