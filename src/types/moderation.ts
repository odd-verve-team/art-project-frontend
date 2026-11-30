import type { Artwork, ArtworkCategory, PaginationMeta } from './artwork';
import type { SocialMedia } from './artist';
import type { Address, ApplicationStatus } from './user';

export type ModerationTab = 'paintings' | 'artists';
export type ModerationStatus = 'pending' | 'approved' | 'rejected';
export type ModerationDecision = 'approved' | 'rejected';
export type ModerationStatusFilter = 'all' | ModerationStatus;
export type ModerationSort = 'date_desc' | 'date_asc';

export type ModerationCounts = Record<ModerationStatusFilter, number>;

export interface ArtistApplication {
  id: number;
  first_name: string | null;
  last_name: string | null;
  email: string;
  phone_number: string | null;
  avatar_url: string | null;
  address: Address;
  bio: string | null;
  statement: string | null;
  style: string | null;
  art_categories: ArtworkCategory[];
  social_media: SocialMedia;
  application_status: ApplicationStatus;
  created_at: string;
}

export interface GetModerationParams {
  status?: ModerationStatus;
  sort?: ModerationSort;
  page?: number;
  limit?: number;
}

export interface ModerationArtworksResponse {
  data: Artwork[];
  meta: PaginationMeta;
  counts?: ModerationCounts;
}

export interface ModerationArtistsResponse {
  data: ArtistApplication[];
  meta: PaginationMeta;
  counts?: ModerationCounts;
}

export interface ModerationDecisionRequest {
  status: ModerationDecision;
}

export interface ModerationArtworkDecisionResponse {
  data: Artwork;
  counts?: ModerationCounts;
}

export interface ModerationArtistDecisionResponse {
  data: ArtistApplication;
  counts?: ModerationCounts;
}
