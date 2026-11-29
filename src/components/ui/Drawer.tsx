import { useEffect, useState } from 'react';

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export const Drawer = ({ isOpen, onClose, children }: DrawerProps) => {
  const [isMounted, setIsMounted] = useState(isOpen);

  if (isOpen && !isMounted) {
    setIsMounted(true);
  }

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          onClose();
        }
      };

      document.addEventListener('keydown', handleKeyDown);
      return () => {
        document.body.style.overflow = 'unset';
        document.removeEventListener('keydown', handleKeyDown);
      };
    }

    document.body.style.overflow = 'unset';
    const timer = setTimeout(() => setIsMounted(false), 500);
    return () => {
      document.body.style.overflow = 'unset';
      clearTimeout(timer);
    };
  }, [isOpen, onClose]);

  if (!isMounted) return null;

  const overlayClass = isOpen ? 'animate-fade-in' : 'animate-fade-out';
  const modalClass = isOpen ? 'animate-zoom-in' : 'animate-zoom-out';

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[100] flex items-center justify-center p-[16px]"
    >
      <div
        className={`absolute inset-0 bg-black/60 ${overlayClass}`}
        onClick={onClose}
      />

      <div
        className={`relative w-full max-w-[500px] max-h-[90vh] bg-primary text-background border border-background/30 shadow-2xl flex flex-col ${modalClass}`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-[20px] right-[20px] text-background text-[20px] leading-none p-[4px] hover:opacity-70 transition-opacity cursor-pointer"
        >
          ✕
        </button>

        <div className="p-[28px] md:p-[40px] h-full overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
};
