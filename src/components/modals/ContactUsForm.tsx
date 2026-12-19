import { useState } from 'react';
import { notificationsApi } from '@/services/api';

// #region Constants & Styles
const INPUT_CLASS = `
  w-full pb-[6px] bg-transparent border-b border-background/70
  text-background text-[12px]/[20px] font-[500] uppercase tracking-[1px] outline-none
  placeholder:text-muted focus:border-background transition-colors disabled:opacity-50
`;

const TEXTAREA_CLASS = `
  w-full min-h-[110px] p-[12px] bg-transparent border border-background/70
  text-background text-[12px]/[18px] font-[400] tracking-[0.5px] outline-none resize-none
  placeholder:text-muted placeholder:uppercase placeholder:tracking-[1px]
  focus:border-background transition-colors disabled:opacity-50
`;

const ERROR_CLASS =
  'mt-[4px] text-red-400 text-[10px]/[14px] font-[500] uppercase tracking-[0.5px]';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
// #endregion

interface ContactFormErrors {
  name?: string;
  email?: string;
  message?: string;
}

export const ContactUsForm = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors: ContactFormErrors = {};

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName) {
      nextErrors.name = 'Name is required';
    }
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = 'Valid email is required';
    }
    if (!trimmedMessage) {
      nextErrors.message = 'Message is required';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      await notificationsApi.sendContactMessage({
        name: trimmedName,
        email: trimmedEmail,
        message: trimmedMessage,
      });
      setName('');
      setEmail('');
      setMessage('');
      setIsSubmitted(true);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to send message';
      setSubmitError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col h-full text-background">
      <h2 className="text-[28px]/[34px] font-[600] uppercase tracking-[0.08em] mb-[12px]">
        Contact us
      </h2>

      <p className="text-[13px]/[20px] font-[300] text-background/75 mb-[28px]">
        Have a question about an artwork, private viewing, or artist
        collaboration? Send us a message and our team will reply shortly.
      </p>

      {isSubmitted ? (
        <div className="flex flex-col items-start gap-[20px] py-[24px] border-t border-background/30">
          <p
            role="status"
            className="text-[14px]/[22px] font-[500] uppercase tracking-[1px]"
          >
            Thank you — your message has been sent.
          </p>
          <button
            type="button"
            onClick={() => setIsSubmitted(false)}
            className="px-[20px] py-[10px] border border-background text-[12px] font-[500] uppercase tracking-[1px] hover:bg-background hover:text-primary transition-colors cursor-pointer"
          >
            Send another message
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col gap-[20px]"
        >
          <div>
            <label htmlFor="contact-name" className="sr-only">
              Your name
            </label>
            <input
              id="contact-name"
              type="text"
              maxLength={150}
              disabled={isSubmitting}
              value={name}
              placeholder="your name"
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) {
                  setErrors((prev) => ({ ...prev, name: undefined }));
                }
                if (submitError) setSubmitError(null);
              }}
              className={INPUT_CLASS}
            />
            {errors.name && <p className={ERROR_CLASS}>{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="contact-email" className="sr-only">
              Your email
            </label>
            <input
              id="contact-email"
              type="email"
              disabled={isSubmitting}
              value={email}
              placeholder="your email"
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) {
                  setErrors((prev) => ({ ...prev, email: undefined }));
                }
                if (submitError) setSubmitError(null);
              }}
              className={INPUT_CLASS}
            />
            {errors.email && <p className={ERROR_CLASS}>{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="contact-message" className="sr-only">
              Your message
            </label>
            <textarea
              id="contact-message"
              maxLength={2000}
              disabled={isSubmitting}
              value={message}
              placeholder="your message"
              onChange={(e) => {
                setMessage(e.target.value);
                if (errors.message) {
                  setErrors((prev) => ({ ...prev, message: undefined }));
                }
                if (submitError) setSubmitError(null);
              }}
              className={TEXTAREA_CLASS}
            />
            {errors.message && <p className={ERROR_CLASS}>{errors.message}</p>}
          </div>

          {submitError && (
            <p role="alert" className={ERROR_CLASS}>
              {submitError}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-[12px] bg-background text-primary text-[14px] font-[600] uppercase tracking-[1px] hover:opacity-80 transition-opacity cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Sending...' : 'Send message'}
          </button>
        </form>
      )}
    </div>
  );
};
