import type { Timestamp } from 'firebase/firestore';

export const ADMIN_OWNER_EMAIL = 'graphic7777designer@gmail.com';

export const PROJECT_CATEGORIES = [
  'Logo Design',
  'Brand Identity',
  'Vector Art',
  'T-Shirt Design',
  'Apparel Design',
  'Photoshop',
  'Illustrator',
  'CorelDRAW',
  'AI Image Design',
  '3D Design',
  'Gaming Graphics',
  'Social Media Design',
  'Custom Artwork',
] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

export type ProjectStatus = 'draft' | 'scheduled' | 'published';

export type MediaType = 'image' | 'video';

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
] as const;

export const ALLOWED_VIDEO_MIME_TYPES = ['video/mp4', 'video/webm'] as const;

export const ALLOWED_MIME_TYPES = [
  ...ALLOWED_IMAGE_MIME_TYPES,
  ...ALLOWED_VIDEO_MIME_TYPES,
] as const;

export type AllowedMimeType = (typeof ALLOWED_MIME_TYPES)[number];

export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_VIDEO_SIZE_BYTES = 100 * 1024 * 1024; // 100 MB

export const SOFTWARE_PRESETS = [
  'Adobe Illustrator',
  'Adobe Photoshop',
  'CorelDRAW',
  'Canva',
  'Blender / 3D',
  'After Effects',
  'AI Image Direction',
  'Mockup Studio',
] as const;

export const FIELD_LIMITS = {
  titleMin: 2,
  titleMax: 140,
  descriptionMax: 4000,
  urlMax: 1000,
  altTextMax: 300,
  captionMax: 500,
  fileNameMax: 240,
  softwareMaxCount: 12,
  tagsMaxCount: 15,
  tagMaxLength: 60,
} as const;

export interface ProjectMediaRecord {
  id: string;
  projectId: string;
  type: MediaType;
  url: string;
  storagePath?: string | null;
  fileName: string;
  mimeType: AllowedMimeType;
  altText: string;
  caption: string;
  sortOrder: number;
  sizeBytes: number;
  isThumbnail: boolean;
  ownerId: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface ProjectRecord {
  id: string;
  title: string;
  description: string;
  category: ProjectCategory;
  status: ProjectStatus;
  featured: boolean;
  softwareUsed: string[];
  tags: string[];
  completionDate: string; // YYYY-MM-DD
  scheduledAt?: Timestamp | null;
  publishedAt?: Timestamp | null;
  thumbnailUrl: string;
  thumbnailMediaId?: string | null;
  primaryMediaType: MediaType;
  mediaCount: number;
  ownerId: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface MediaLibraryRecord {
  id: string;
  fileName: string;
  url: string;
  storagePath?: string | null;
  type: MediaType;
  mimeType: AllowedMimeType;
  sizeBytes: number;
  altText: string;
  description: string;
  ownerId: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export type ActivityAction =
  | 'project_created'
  | 'project_updated'
  | 'project_published'
  | 'project_unpublished'
  | 'project_scheduled'
  | 'project_deleted'
  | 'media_uploaded'
  | 'media_deleted'
  | 'backup_exported';

export interface ActivityLogRecord {
  id: string;
  action: ActivityAction;
  targetTitle: string;
  targetId?: string | null;
  actorEmail: string;
  ownerId: string;
  createdAt?: Timestamp | null;
}

/** Validates safe URLs (blocks javascript:, data:, vbscript:) */
export function isSafeMediaUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > FIELD_LIMITS.urlMax) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function makeSafeId(prefix = 'item'): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 14)
      : `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}_${rand}`;
}

export function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._\-]/g, '_').slice(0, FIELD_LIMITS.fileNameMax);
}
