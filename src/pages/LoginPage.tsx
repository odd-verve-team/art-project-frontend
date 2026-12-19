import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

import { authApi } from '@/services/api';
import { useAuthStore } from '@/store/useAuthStore';

import { OtpInput } from '@/components/ui/OtpInput';
import { BackButton } from '@/components/ui/BackButton';

type Step = 'email' | 'code';

export const LoginPage = () => {
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [timer, setTimer] = useState(0);

  const setTokens = useAuthStore((state) => state.setTokens);
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/profile';

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (error) setError(null);
    setEmail(e.target.value);
  };

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail) return;

    setIsLoading(true);
    setError(null);

    try {
      await authApi.sendCode({ email: trimmedEmail });
      setEmail(trimmedEmail);
      setStep('code');
      setTimer(60);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Failed to send verification code';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    setIsLoading(true);
    setError(null);
    setCode('');

    try {
      await authApi.sendCode({ email });
      setTimer(60);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Failed to resend verification code';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCodeChange = async (newCode: string) => {
    if (error) setError(null);
    setCode(newCode);

    if (/^\d{6}$/.test(newCode)) {
      setIsLoading(true);
      try {
        const { tokens, user } = await authApi.verifyCode({
          email,
          code: newCode,
        });
        setTokens(tokens, user);
        navigate(from, { replace: true });
      } catch (err) {
        const message =
          err instanceof Error && err.message
            ? err.message
            : 'Incorrect code, please try again';
        setError(message);
        setCode('');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleBack = () => {
    if (step === 'code') {
      setError(null);
      setCode('');
      setStep('email');
    } else {
      navigate(-1);
    }
  };

  useEffect(() => {
    if (timer === 0) return;

    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  return (
    <div
      className={`
        relative flex flex-col justify-center items-center
        min-h-dvh py-[72px] px-global
      `}
    >
      <BackButton
        onClick={handleBack}
        className="absolute top-[32px] left-global w-[16px] h-[16px] md:w-[24px] md:h-[24px]"
      />

      <div className="w-full max-w-[400px] md:max-w-[440px] mx-auto flex flex-col items-center">
        <h2
          className={`
            flex flex-col items-center text-center text-primary font-[700]
            gap-[16px] mb-[56px] text-[44px]/[52px]
            md:gap-[20px] md:mb-[72px] md:text-[52px]/[64px]
            lg:mb-[88px] lg:text-[60px]/[72px]
          `}
        >
          <span>LOG IN</span>
          <span>or</span>
          <span>SIGN UP</span>
        </h2>

        {step === 'email' && (
          <form
            className="w-full flex flex-col gap-[24px] md:gap-[32px]"
            onSubmit={handleSubmit}
          >
            <label htmlFor="login-email" className="sr-only">
              Email address
            </label>
            <input
              id="login-email"
              type="email"
              name="email"
              required
              placeholder="enter your email"
              value={email}
              onChange={handleEmailChange}
              className={`
                w-full pb-[4px] border-b border-primary outline-none
                text-primary text-[16px] md:text-[20px] font-[400] uppercase
                placeholder:text-border focus:border-primary/50
                transition-colors duration-300
              `}
            />

            {error && (
              <p className="text-red-500 text-[12px] lowercase font-[500] tracking-[1px] text-center">
                {error}
              </p>
            )}

            <button
              type="submit"
              className={`
                text-background text-[16px]/[24px] tracking-[1px] uppercase
                bg-primary py-[10px] cursor-pointer outline-none
                transition-opacity duration-500 ease-in-out hover:opacity-70 focus:opacity-70
                disabled:opacity-70 disabled:cursor-not-allowed
              `}
              disabled={!email.trim() || isLoading}
            >
              {isLoading ? 'sending...' : 'done'}
            </button>
          </form>
        )}

        {step === 'code' && (
          <div className="flex flex-col w-full">
            <p className="mb-[16px] text-primary text-[16px] md:text-[20px] font-[400] uppercase text-center">
              enter code from email
            </p>

            <OtpInput value={code} onChange={handleCodeChange} />

            <div className="mt-[6px] min-h-[24px] flex items-center justify-center">
              {error && (
                <p className="text-red-500 text-[12px] lowercase font-[500] tracking-[1px] text-center">
                  {error}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleResendCode}
              className={`
                uppercase text-center cursor-pointer
                text-border text-[12px] tracking-[1px] font-[500]
                transition-colors duration-500 ease-in-out
                hover:text-primary
                disabled:cursor-not-allowed disabled:hover:text-border
              `}
              disabled={timer > 0 || isLoading}
            >
              {timer > 0 ? `resend the code (${timer}s)` : 'resend the code'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
