import { useState } from 'react';

import { FOOTER_HOVER } from './footerConstants';

// #region Constants & Styles
const INPUT_CLASS = `
  w-full pb-[4px]
  text-background uppercase outline-none
  bg-transparent border-b border-background/70
  placeholder:text-muted
  focus:border-background transition-colors
`;

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
// #endregion

export const NewsletterForm = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setError('Please enter your name');
      return;
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setError('Please enter a valid email address');
      return;
    }

    setError(null);
    setName('');
    setEmail('');
    setIsSubscribed(true);
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={`
        flex flex-col gap-[16px] w-full 
        lg:max-w-[570px] 
        text-[10px]/[24px] font-[500] tracking-[1px]
        lg:text-[12px]
      `}
    >
      <h3 className="text-[14px] text-background uppercase text-justify lg:text-left">
        BE THE FIRST TO RECEIVE NOTIFICATIONS ABOUT ALL OUR EVENTS AND
        EXHIBITIONS
      </h3>

      <div className="flex flex-col gap-[12px] mt-[6px]">
        <label htmlFor="newsletter-name" className="sr-only">
          Your name
        </label>
        <input
          id="newsletter-name"
          type="text"
          value={name}
          placeholder="your name"
          className={INPUT_CLASS}
          onChange={(e) => {
            setName(e.target.value);
            if (error) setError(null);
            if (isSubscribed) setIsSubscribed(false);
          }}
          required
        />
        <label htmlFor="newsletter-email" className="sr-only">
          Your email
        </label>
        <input
          id="newsletter-email"
          type="email"
          value={email}
          placeholder="your email"
          className={INPUT_CLASS}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError(null);
            if (isSubscribed) setIsSubscribed(false);
          }}
          required
        />
      </div>

      {error && (
        <p role="alert" className="text-red-400 text-[11px]/[16px] uppercase">
          {error}
        </p>
      )}

      {isSubscribed && (
        <p
          role="status"
          className="text-background text-[11px]/[16px] uppercase tracking-[1px]"
        >
          Thank you for subscribing
        </p>
      )}

      <button
        type="submit"
        className={`
          w-full py-[12px] mt-[16px] 
          lg:w-auto lg:self-end lg:px-[22px] lg:py-[5px] lg:mt-0
          text-[12px] text-primary bg-background uppercase 
          ${FOOTER_HOVER}
        `}
      >
        send
      </button>
    </form>
  );
};
