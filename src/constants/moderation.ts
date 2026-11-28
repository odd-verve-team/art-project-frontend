import type {
  ModerationSort,
  ModerationStatusFilter,
  ModerationTab,
} from '@/types/moderation';

interface ModerationOption<T extends string> {
  value: T;
  label: string;
}

export const MODERATION_TABS: ModerationOption<ModerationTab>[] = [
  { value: 'paintings', label: 'PAINTINGS' },
  { value: 'artists', label: 'ARTISTS' },
];

export const MODERATION_STATUS_OPTIONS: ModerationOption<ModerationStatusFilter>[] =
  [
    { value: 'all', label: 'ALL' },
    { value: 'pending', label: 'NEW' },
    { value: 'approved', label: 'APPROVED' },
    { value: 'rejected', label: 'REJECTED' },
  ];

export const PAINTING_SORT_OPTIONS: ModerationOption<ModerationSort>[] = [
  { value: 'date_desc', label: 'DATE CREATED: NEWEST' },
  { value: 'date_asc', label: 'DATE CREATED: OLDEST' },
];

export const ARTIST_SORT_OPTIONS: ModerationOption<ModerationSort>[] = [
  { value: 'date_desc', label: 'DATE SUBMITTED: NEWEST' },
  { value: 'date_asc', label: 'DATE SUBMITTED: OLDEST' },
];
