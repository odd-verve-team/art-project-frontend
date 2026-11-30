import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

import { useAuthStore } from '@/store/useAuthStore';
import { cn } from '@/utils/cn';

import { PROFILE_TABS } from '@/constants/navigation';
import type { UserRole } from '@/types/user';

import ArrowIcon from '@/assets/social-arrow-icon.svg';

// #region Constants & Styles
const TAB_LINK_BASE = `
  text-[12px]/[24px] font-[500] tracking-[1px] uppercase
  transition-opacity duration-300
  hover:opacity-70
  md:text-[14px]/[24px]
  xl:text-[16px]/[24px]
`;

const LOGOUT_BUTTON = cn(
  TAB_LINK_BASE,
  `w-full py-[5px] text-center cursor-pointer outline-none
  bg-primary text-background border-t border-primary
  hover:opacity-80`,
);
// #endregion

export const ProfileNavigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const user = useAuthStore((state) => state.user);
  const role = user?.role?.toLowerCase() as UserRole | undefined;

  const visibleTabs = PROFILE_TABS.filter((tab) => role ? tab.allowedRoles.includes(role) : false);
  const activeTab = visibleTabs.find((tab) => pathname.startsWith(tab.href)) || visibleTabs[0];

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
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

  const toggleMenu = () => setIsOpen((prev) => !prev);
  const closeMenu = () => setIsOpen(false);
  const handleTabClick = (href: string, shouldCloseMenu = false) => {
    if (shouldCloseMenu) {
      closeMenu();
    }
    if (pathname === href) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const logout = useAuthStore((state) => state.logout);
  const handleLogout = () => {
    closeMenu();
    navigate('/', { replace: true });
    logout();
  };

  if (!visibleTabs.length) return null;

  return (
    <div
      ref={menuRef}
      className={`
        relative w-full mb-[16px] z-[100]
        lg:mb-[48px]
      `}
    >
      <div className="flex justify-end lg:hidden">
        <button
          type="button"
          onClick={toggleMenu}
          aria-expanded={isOpen}
          aria-label="Toggle profile navigation"
          className={cn(
            'flex items-center gap-[6px] outline-none',
            TAB_LINK_BASE,
          )}
        >
          <img
            src={ArrowIcon}
            aria-hidden="true"
            className={cn(
              `w-[8px] h-[8px] invert transition-transform duration-300 ease-in-out`,
              '-rotate-45',
              isOpen && 'rotate-[135deg]',
            )}
          />
          <span className="underline underline-offset-[4px]">
            {activeTab.name}
          </span>
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              key="profile-nav-menu"
              initial={{ height: 0, opacity: 0 }}
              animate={{
                height: 'auto',
                opacity: 1,
                transition: { duration: 0.3, ease: 'easeInOut' },
              }}
              exit={{
                opacity: 0,
                transition: { duration: 0.15, ease: 'easeOut' },
              }}
              className={`
                absolute right-0 top-full mt-[5px] 
                min-w-[250px] overflow-hidden 
                bg-background border-primary border-[1px]
              `}
            >
              <div className="flex flex-col items-end gap-[16px] p-[16px]">
                {visibleTabs.map((tab) => {
                  const isActive = activeTab === tab;
                  return (
                    <Link
                      key={tab.name}
                      to={tab.href}
                      onClick={() => handleTabClick(tab.href, true)}
                      className={cn(
                        TAB_LINK_BASE,
                        isActive && 'underline underline-offset-[4px]',
                      )}
                    >
                      {tab.name}
                    </Link>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className={LOGOUT_BUTTON}
              >
                log out
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <nav className="hidden lg:flex lg:items-center lg:justify-between">
        {visibleTabs.map((tab) => {
          const isActive = activeTab === tab;
          return (
            <Link
              key={tab.name}
              to={tab.href}
              onClick={() => handleTabClick(tab.href)}
              className={cn(
                TAB_LINK_BASE,
                isActive && 'underline underline-offset-[4px]',
              )}
            >
              {tab.name}
            </Link>
          );
        })}
      </nav>
    </div>
  );
};
