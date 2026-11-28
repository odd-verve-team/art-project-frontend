export type ModerationTab = 'paintings' | 'artists';
export type ModerationStatus = 'pending' | 'approved' | 'rejected';
export type ModerationStatusFilter = 'all' | ModerationStatus;
export type ModerationSort = 'date_desc' | 'date_asc';

export type ModerationCounts = Record<ModerationStatusFilter, number>;
