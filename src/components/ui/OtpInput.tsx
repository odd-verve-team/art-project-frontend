import { useEffect, useRef } from 'react';

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
}

export const OtpInput = ({ value, onChange }: OtpInputProps) => {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const otpArray = value.split('').concat(Array(6).fill('')).slice(0, 6);

  useEffect(() => {
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  useEffect(() => {
    if (value === '') {
      inputRefs.current[0]?.focus();
    }
  }, [value]);

  const handleClick = (index: number) => {
    const firstEmptyIndex = Math.min(value.length, 5);

    if (index > firstEmptyIndex) {
      inputRefs.current[firstEmptyIndex]?.focus();
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number,
  ) => {
    const char = e.target.value.slice(-1);

    if (!/^[0-9]*$/.test(char)) return;

    const newOtpArray = [...otpArray];
    newOtpArray[index] = char;
    onChange(newOtpArray.join(''));

    if (char !== '' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number,
  ) => {
    if (e.key === 'Backspace' && otpArray[index] === '' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pastedDigits = e.clipboardData
      .getData('text')
      .replace(/\D/g, '')
      .slice(0, 6);

    if (!pastedDigits) return;

    e.preventDefault();
    onChange(pastedDigits);
    const focusIndex = Math.min(pastedDigits.length, 5);
    inputRefs.current[focusIndex]?.focus();
  };

  return (
    <div className="flex justify-center gap-[10px] md:gap-[14px]">
      {otpArray.map((char, index) => (
        <input
          key={index}
          ref={(el) => {
            inputRefs.current[index] = el;
          }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={char}
          aria-label={`Verification code digit ${index + 1} of 6`}
          onClick={() => handleClick(index)}
          onChange={(e) => handleChange(e, index)}
          onKeyDown={(e) => handleKeyDown(e, index)}
          onPaste={handlePaste}
          className={`
            w-[42px] h-[42px] md:w-[48px] md:h-[48px]
            border border-primary text-center text-primary
            text-[18px] md:text-[20px] font-[500]
            bg-transparent outline-none focus:border-primary/50 transition-colors
          `}
        />
      ))}
    </div>
  );
};
