import type { UserRole } from '@/types/user';

export type HeaderTheme = 'dark' | 'light';

export const NAV_ITEMS = [
  { label: 'home', path: '/' },
  { label: 'about', path: '/#about' },
  { label: 'gallery', path: '/gallery' },
  { label: 'profile', path: '/profile' },
];

export interface ProfileTab {
  name: string;
  href: string;
  allowedRoles: UserRole[];
}

export const PROFILE_TABS: ProfileTab[] = [
  {
    name: 'Favorites',
    href: '/profile/favorites',
    allowedRoles: ['user', 'artist'],
  },
  {
    name: 'My Arts',
    href: '/profile/arts',
    allowedRoles: ['artist'],
  },
  {
    name: 'Profile Settings',
    href: '/profile/settings',
    allowedRoles: ['user', 'artist'],
  },
  {
    name: 'Preferences & Notifications',
    href: '/profile/notifications',
    allowedRoles: ['user', 'artist'],
  },
  {
    name: 'Admin',
    href: '/profile/admin',
    allowedRoles: ['admin'],
  },
];

export const FOOTER_SOCIAL_ITEMS = [
  { label: 'facebook', url: 'https://www.facebook.com' },
  { label: 'instagram', url: 'https://www.instagram.com' },
  { label: 'youtube', url: 'https://www.youtube.com' },
];
