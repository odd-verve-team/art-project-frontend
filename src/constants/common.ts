import type { SocialMedia } from "@/types/artist";

import InstagramIcon from '@/assets/socials/instagram-icon.svg';
import TwitterIcon from '@/assets/socials/twitter-icon.svg';
import TelegramIcon from '@/assets/socials/telegram-icon.svg';
import FacebookIcon from '@/assets/socials/facebook-icon.svg';

export const DEFAULT_AVATAR =
  'https://res.cloudinary.com/mpczkqqv/image/upload/default_avatar.png';

export const FALLBACK_AVATAR_DATA_URI =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64' fill='none'%3E%3Crect width='64' height='64' fill='%23E5E5E5'/%3E%3Ccircle cx='32' cy='24' r='11' fill='%23707070'/%3E%3Cpath d='M14 54c0-9.941 8.059-18 18-18s18 8.059 18 18' fill='%23707070'/%3E%3C/svg%3E";

export const SOCIAL_LINKS_CONFIG: {
  key: keyof SocialMedia;
  placeholder: string;
  icon: string;
}[] = [
  { key: 'instagram', placeholder: 'instagram', icon: InstagramIcon },
  { key: 'twitter', placeholder: 'twitter', icon: TwitterIcon },
  { key: 'telegram', placeholder: 'telegram', icon: TelegramIcon },
  { key: 'facebook', placeholder: 'facebook', icon: FacebookIcon },
];
