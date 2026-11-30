import type { Address } from '@/types/user';

export type PersonalFieldName =
  | 'first_name'
  | 'last_name'
  | 'email'
  | 'phone_number';
export type AddressFieldName = keyof Address;
export type ArtistTextFieldName = 'bio' | 'statement' | 'style';

export interface PersonalFieldConfig {
  name: PersonalFieldName;
  type: 'text' | 'email' | 'tel';
  placeholder: string;
  required: boolean;
  disabled: boolean;
}

export interface AddressFieldConfig {
  name: AddressFieldName;
  type: 'text';
  label: string;
}

export interface ArtistTextFieldConfig {
  name: ArtistTextFieldName;
  label: string;
  placeholder: string;
}

export interface CountryDialCodeOption {
  code: string;
  dialCode: string;
  label: string;
}

export const MAX_PHONE_LENGTH = 15;
export const DEFAULT_DIAL_CODE = '+380';

export const COUNTRY_DIAL_CODES: CountryDialCodeOption[] = [
  { code: 'UA', dialCode: '+380', label: 'Ukraine (+380)' },
  { code: 'PL', dialCode: '+48', label: 'Poland (+48)' },
  { code: 'DE', dialCode: '+49', label: 'Germany (+49)' },
  { code: 'GB', dialCode: '+44', label: 'United Kingdom (+44)' },
  { code: 'US', dialCode: '+1', label: 'United States (+1)' },
  { code: 'CA', dialCode: '+1', label: 'Canada (+1)' },
  { code: 'FR', dialCode: '+33', label: 'France (+33)' },
  { code: 'IT', dialCode: '+39', label: 'Italy (+39)' },
  { code: 'ES', dialCode: '+34', label: 'Spain (+34)' },
  { code: 'NL', dialCode: '+31', label: 'Netherlands (+31)' },
  { code: 'BE', dialCode: '+32', label: 'Belgium (+32)' },
  { code: 'AT', dialCode: '+43', label: 'Austria (+43)' },
  { code: 'CH', dialCode: '+41', label: 'Switzerland (+41)' },
  { code: 'CZ', dialCode: '+420', label: 'Czechia (+420)' },
  { code: 'SK', dialCode: '+421', label: 'Slovakia (+421)' },
  { code: 'RO', dialCode: '+40', label: 'Romania (+40)' },
  { code: 'BG', dialCode: '+359', label: 'Bulgaria (+359)' },
  { code: 'SE', dialCode: '+46', label: 'Sweden (+46)' },
  { code: 'NO', dialCode: '+47', label: 'Norway (+47)' },
  { code: 'DK', dialCode: '+45', label: 'Denmark (+45)' },
  { code: 'PT', dialCode: '+351', label: 'Portugal (+351)' },
  { code: 'LT', dialCode: '+370', label: 'Lithuania (+370)' },
  { code: 'LV', dialCode: '+371', label: 'Latvia (+371)' },
  { code: 'EE', dialCode: '+372', label: 'Estonia (+372)' },
];

export const PERSONAL_FIELDS: PersonalFieldConfig[] = [
  {
    name: 'first_name',
    type: 'text',
    placeholder: 'name',
    required: true,
    disabled: false,
  },
  {
    name: 'last_name',
    type: 'text',
    placeholder: 'second name',
    required: true,
    disabled: false,
  },
  {
    name: 'email',
    type: 'email',
    placeholder: 'email',
    required: true,
    disabled: true,
  },
  {
    name: 'phone_number',
    type: 'tel',
    placeholder: 'phone number',
    required: false,
    disabled: false,
  },
];

export const ADDRESS_FIELDS: AddressFieldConfig[] = [
  { name: 'country', type: 'text', label: 'country' },
  { name: 'city', type: 'text', label: 'city' },
  { name: 'postal_code', type: 'text', label: 'postal code' },
];

export const ARTIST_TEXT_FIELDS: ArtistTextFieldConfig[] = [
  {
    name: 'bio',
    label: 'about you',
    placeholder: 'tell us about yourself...',
  },
  {
    name: 'statement',
    label: 'your statement',
    placeholder: 'your artist statement...',
  },
  {
    name: 'style',
    label: 'your style',
    placeholder: 'describe your style...',
  },
];
