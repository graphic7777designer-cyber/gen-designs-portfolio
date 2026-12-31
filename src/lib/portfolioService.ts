import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  storage,
} from './firebase';
import {
  ALLOWED_IMAGE_MIME_TYPES,
  ALLOWED_VIDEO_MIME_TYPES,
  FIELD_LIMITS,
  MAX_IMAGE_SIZE_BYTES,
  MAX_VIDEO_SIZE_BYTES,
  isSafeMediaUrl,
  makeSafeId,
  sanitizeFileName,
  type ActivityAction,
  type ActivityLogRecord,
  type AllowedMimeType,
  type MediaLibraryRecord,
  type MediaType,
  type ProjectCategory,
  type ProjectMediaRecord,
  type ProjectRecord,
  type ProjectStatus,
} from './portfolioTypes';

// --- Validation Helpers ---
export function validateMediaFile(file: File): {
  valid: boolean;
  type?: MediaType;
  mimeType?: AllowedMimeType;
  error?: string;
} {
  const mime = file.type.toLowerCase();
  if ((ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(mime)) {
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      return { valid: false, error: `Image "${file.name}" exceeds the 10 MB limit.` };
    }
    return { valid: true, type: 'image', mimeType: mime as AllowedMimeType };
  }
  if ((ALLOWED_VIDEO_MIME_TYPES as readonly string[]).includes(mime)) {
    if (file.size > MAX_VIDEO_SIZE_BYTES) {
      return { valid: false, error: `Video "${file.name}" exceeds the 100 MB limit.` };
    }
    return { valid: true, type: 'video', mimeType: mime as AllowedMimeType };
  }
  return {
    valid: false,
    error: `Unsupported file type for "${file.name}". Allowed: JPG, JPEG, PNG, WEBP, GIF, MP4, WEBM.`,
  };
}

/**
 * Optimizes static JPEG/PNG images to compressed WebP in the browser before upload
 * to improve portfolio loading speed. Preserves animated GIFs and videos untouched.
 */
export async function optimizeImageForWeb(file: File): Promise<File> {
  if (file.type === 'image/gif' || !file.type.startsWith('image/')) {
    return file;
  }
  if (file.size < 220 * 1024 && file.type === 'image/webp') {
    return file;
  }
  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDim = 1920;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const scale = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve(file);
            return;
          }
          const baseName = file.name.replace(/\.[^/.]+$/, '');
          resolve(new File([blob], `${baseName}.webp`, { type: 'image/webp' }));
        },
        'image/webp',
        0.84
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

// --- Firebase Storage Uploads ---
export async function uploadMediaFile(
  file: File,
  onProgress?: (percent: number) => void,
  optimizeImages = true
): Promise<{
  url: string;
  storagePath: string;
  fileName: string;
  mimeType: AllowedMimeType;
  type: MediaType;
  sizeBytes: number;
}> {
  const initialCheck = validateMediaFile(file);
  if (!initialCheck.valid || !initialCheck.type || !initialCheck.mimeType) {
    throw new Error(initialCheck.error || 'Invalid file.');
  }

  const finalFile =
    initialCheck.type === 'image' && optimizeImages ? await optimizeImageForWeb(file) : file;
  const safeName = sanitizeFileName(finalFile.name);
  const folder = initialCheck.type === 'video' ? 'videos' : 'images';
  const storagePath = `portfolio/${folder}/${Date.now()}_${makeSafeId('m')}_${safeName}`;
  const storageRef = ref(storage, storagePath);

  const task = uploadBytesResumable(storageRef, finalFile, {
    contentType: finalFile.type || initialCheck.mimeType,
    cacheControl: 'public,max-age=31536000,immutable',
  });

  await new Promise<void>((resolve, reject) => {
    task.on(
      'state_changed',
      (snap) => {
        if (onProgress && snap.totalBytes > 0) {
          onProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100));
        }
      },
      (error) => {
        const msg =
          error instanceof Error ? error.message : 'Storage upload failed.';
        if (
          msg.includes('storage/unauthorized') ||
          msg.includes('storage/retry-limit-exceeded') ||
          msg.includes('CORS')
        ) {
          reject(
            new Error(
              'Firebase Storage upload was blocked. Enable Firebase Storage in your Firebase Console and deploy storage.rules, or attach a persistent HTTPS media URL below.'
            )
          );
          return;
        }
        reject(new Error(msg));
      },
      () => resolve()
    );
  });

  const url = await getDownloadURL(task.snapshot.ref);
  return {
    url,
    storagePath,
    fileName: safeName,
    mimeType: (finalFile.type || initialCheck.mimeType) as AllowedMimeType,
    type: initialCheck.type,
    sizeBytes: finalFile.size,
  };
}

// --- Activity Log Helper ---
export async function logAdminActivity(
  action: ActivityAction,
  targetTitle: string,
  targetId?: string
): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const logId = makeSafeId('log');
  try {
    await setDoc(doc(db, 'activityLogs', logId), {
      action,
      targetTitle: targetTitle.trim().slice(0, 160) || 'Untitled',
      targetId: targetId || null,
      actorEmail: user.email || 'admin',
      ownerId: user.uid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.warn('Activity log write skipped:', error);
  }
}

// --- Public Portfolio Reads (Strictly Published or Past Scheduled Time) ---
export async function fetchPublicPublishedProjects(): Promise<ProjectRecord[]> {
  const results = new Map<string, ProjectRecord>();

  try {
    const publishedQuery = query(
      collection(db, 'projects'),
      where('status', '==', 'published'),
      limit(60)
    );
    const snap = await getDocs(publishedQuery);
    snap.forEach((d) => {
      results.set(d.id, { id: d.id, ...(d.data() as Omit<ProjectRecord, 'id'>) });
    });
  } catch (error) {
    // Public visitors may run before any rules/docs exist; log cleanly without crashing UI
    console.warn('Public published projects query warning:', error);
  }

  try {
    const scheduledQuery = query(
      collection(db, 'projects'),
      where('status', '==', 'scheduled'),
      where('scheduledAt', '<=', Timestamp.now()),
      limit(30)
    );
    const schedSnap = await getDocs(scheduledQuery);
    schedSnap.forEach((d) => {
      results.set(d.id, { id: d.id, ...(d.data() as Omit<ProjectRecord, 'id'>) });
    });
  } catch {
    // Composite index may not exist yet on fresh project; gracefully ignore
  }

  return Array.from(results.values()).sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    const aMs = a.publishedAt?.toMillis?.() ?? a.createdAt?.toMillis?.() ?? 0;
    const bMs = b.publishedAt?.toMillis?.() ?? b.createdAt?.toMillis?.() ?? 0;
    return bMs - aMs;
  });
}

export async function fetchProjectMedia(projectId: string): Promise<ProjectMediaRecord[]> {
  const path = `projects/${projectId}/media`;
  try {
    const q = query(collection(db, path), orderBy('sortOrder', 'asc'), limit(80));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ProjectMediaRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// --- Admin Reads ---
export async function fetchAllProjectsAdmin(): Promise<ProjectRecord[]> {
  const path = 'projects';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectRecord, 'id'>) }))
      .sort((a, b) => {
        const aMs = a.updatedAt?.toMillis?.() ?? a.createdAt?.toMillis?.() ?? 0;
        const bMs = b.updatedAt?.toMillis?.() ?? b.createdAt?.toMillis?.() ?? 0;
        return bMs - aMs;
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchMediaLibraryAdmin(): Promise<MediaLibraryRecord[]> {
  const path = 'mediaLibrary';
  try {
    const q = query(collection(db, path), limit(150));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<MediaLibraryRecord, 'id'>) }))
      .sort((a, b) => {
        const aMs = a.createdAt?.toMillis?.() ?? 0;
        const bMs = b.createdAt?.toMillis?.() ?? 0;
        return bMs - aMs;
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchActivityLogsAdmin(): Promise<ActivityLogRecord[]> {
  const path = 'activityLogs';
  try {
    const q = query(collection(db, path), limit(40));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ActivityLogRecord, 'id'>) }))
      .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0))
      .slice(0, 20);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// --- Admin Writes: Media Library ---
export async function saveMediaLibraryItem(input: {
  id?: string;
  fileName: string;
  url: string;
  storagePath?: string | null;
  type: MediaType;
  mimeType: AllowedMimeType;
  sizeBytes: number;
  altText?: string;
  description?: string;
}): Promise<MediaLibraryRecord> {
  const user = auth.currentUser;
  if (!user) throw new Error('Administrator authentication required.');
  if (!isSafeMediaUrl(input.url)) {
    throw new Error('Media URL must start with https://, http://, or /.');
  }

  const id = input.id || makeSafeId('lib');
  const path = `mediaLibrary/${id}`;
  const payload = {
    fileName: sanitizeFileName(input.fileName).slice(0, FIELD_LIMITS.fileNameMax) || 'media-asset',
    url: input.url.trim().slice(0, FIELD_LIMITS.urlMax),
    storagePath: input.storagePath || null,
    type: input.type,
    mimeType: input.mimeType,
    sizeBytes: Math.max(0, Math.min(Math.round(input.sizeBytes), MAX_VIDEO_SIZE_BYTES)),
    altText: (input.altText || '').trim().slice(0, FIELD_LIMITS.altTextMax),
    description: (input.description || '').trim().slice(0, FIELD_LIMITS.captionMax),
    ownerId: user.uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'mediaLibrary', id), payload);
    await logAdminActivity('media_uploaded', payload.fileName, id);
    return {
      id,
      ...payload,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateMediaLibraryMeta(
  id: string,
  updates: { altText: string; description: string }
): Promise<void> {
  const path = `mediaLibrary/${id}`;
  try {
    await updateDoc(doc(db, 'mediaLibrary', id), {
      altText: updates.altText.trim().slice(0, FIELD_LIMITS.altTextMax),
      description: updates.description.trim().slice(0, FIELD_LIMITS.captionMax),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteMediaLibraryItem(item: MediaLibraryRecord): Promise<void> {
  const path = `mediaLibrary/${item.id}`;
  try {
    await deleteDoc(doc(db, 'mediaLibrary', item.id));
    if (item.storagePath) {
      try {
        await deleteObject(ref(storage, item.storagePath));
      } catch (storageErr) {
        console.warn('Storage delete warning (file may already be removed):', storageErr);
      }
    }
    await logAdminActivity('media_deleted', item.fileName, item.id);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Admin Writes: Projects + Ordered Media Subcollection ---
export interface DraftMediaInput {
  id: string;
  type: MediaType;
  url: string;
  storagePath?: string | null;
  fileName: string;
  mimeType: AllowedMimeType;
  altText: string;
  caption: string;
  sizeBytes: number;
  isThumbnail: boolean;
}

export interface SaveProjectInput {
  id?: string;
  title: string;
  description: string;
  category: ProjectCategory;
  status: ProjectStatus;
  featured: boolean;
  softwareUsed: string[];
  tags: string[];
  completionDate: string;
  scheduledAtDate?: Date | null;
  media: DraftMediaInput[];
}

export async function saveProjectWithMedia(input: SaveProjectInput): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Administrator authentication required.');

  const cleanTitle = input.title.trim().slice(0, FIELD_LIMITS.titleMax);
  if (cleanTitle.length < FIELD_LIMITS.titleMin) {
    throw new Error('Project title must be at least 2 characters.');
  }

  const cleanSoftware = input.softwareUsed
    .map((s) => s.trim().slice(0, 60))
    .filter(Boolean)
    .slice(0, FIELD_LIMITS.softwareMaxCount);

  const cleanTags = input.tags
    .map((t) => t.trim().slice(0, FIELD_LIMITS.tagMaxLength))
    .filter(Boolean)
    .slice(0, FIELD_LIMITS.tagsMaxCount);

  const validMedia = input.media.filter((m) => isSafeMediaUrl(m.url));
  const thumbnailItem = validMedia.find((m) => m.isThumbnail) || validMedia[0] || null;
  const thumbnailUrl = thumbnailItem ? thumbnailItem.url.trim().slice(0, FIELD_LIMITS.urlMax) : '';
  const primaryMediaType: MediaType = thumbnailItem ? thumbnailItem.type : 'image';

  if (input.status === 'published' && !thumbnailUrl) {
    throw new Error('Please add at least one image or video before publishing.');
  }
  if (input.status === 'scheduled' && !input.scheduledAtDate) {
    throw new Error('Please pick a future date and time to schedule this project.');
  }

  const projectId = input.id || makeSafeId('proj');
  const projectRef = doc(db, 'projects', projectId);
  const existingSnap = input.id ? await getDoc(projectRef) : null;
  const isCreate = !existingSnap || !existingSnap.exists();

  const completionDate = /^\d{4}-\d{2}-\d{2}$/.test(input.completionDate)
    ? input.completionDate
    : new Date().toISOString().slice(0, 10);

  const scheduledTimestamp =
    input.status === 'scheduled' && input.scheduledAtDate
      ? Timestamp.fromDate(input.scheduledAtDate)
      : null;

  const publishedTimestamp =
    input.status === 'published'
      ? (existingSnap?.data()?.publishedAt as Timestamp | undefined) || Timestamp.now()
      : null;

  try {
    if (isCreate) {
      await setDoc(projectRef, {
        title: cleanTitle,
        description: input.description.trim().slice(0, FIELD_LIMITS.descriptionMax),
        category: input.category,
        status: input.status,
        featured: Boolean(input.featured),
        softwareUsed: cleanSoftware,
        tags: cleanTags,
        completionDate,
        scheduledAt: scheduledTimestamp,
        publishedAt: publishedTimestamp,
        thumbnailUrl,
        thumbnailMediaId: thumbnailItem?.id || null,
        primaryMediaType,
        mediaCount: validMedia.length,
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(projectRef, {
        title: cleanTitle,
        description: input.description.trim().slice(0, FIELD_LIMITS.descriptionMax),
        category: input.category,
        status: input.status,
        featured: Boolean(input.featured),
        softwareUsed: cleanSoftware,
        tags: cleanTags,
        completionDate,
        scheduledAt: scheduledTimestamp,
        publishedAt: publishedTimestamp,
        thumbnailUrl,
        thumbnailMediaId: thumbnailItem?.id || null,
        primaryMediaType,
        mediaCount: validMedia.length,
        updatedAt: serverTimestamp(),
      });
    }

    // Sync ordered media subcollection cleanly via batch
    const mediaColPath = `projects/${projectId}/media`;
    const existingMediaSnap = await getDocs(collection(db, mediaColPath));
    const keepIds = new Set(validMedia.map((m) => m.id));
    const batch = writeBatch(db);

    existingMediaSnap.forEach((docSnap) => {
      if (!keepIds.has(docSnap.id)) {
        batch.delete(docSnap.ref);
      }
    });

    validMedia.forEach((m, index) => {
      const mRef = doc(db, mediaColPath, m.id);
      const existsAlready = existingMediaSnap.docs.some((d) => d.id === m.id);
      const isThumb = thumbnailItem?.id === m.id;
      if (existsAlready) {
        batch.update(mRef, {
          url: m.url.trim().slice(0, FIELD_LIMITS.urlMax),
          storagePath: m.storagePath || null,
          fileName: sanitizeFileName(m.fileName).slice(0, FIELD_LIMITS.fileNameMax),
          mimeType: m.mimeType,
          type: m.type,
          altText: m.altText.trim().slice(0, FIELD_LIMITS.altTextMax),
          caption: m.caption.trim().slice(0, FIELD_LIMITS.captionMax),
          sortOrder: index,
          sizeBytes: Math.max(0, Math.min(Math.round(m.sizeBytes), MAX_VIDEO_SIZE_BYTES)),
          isThumbnail: isThumb,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(mRef, {
          projectId,
          type: m.type,
          url: m.url.trim().slice(0, FIELD_LIMITS.urlMax),
          storagePath: m.storagePath || null,
          fileName: sanitizeFileName(m.fileName).slice(0, FIELD_LIMITS.fileNameMax),
          mimeType: m.mimeType,
          altText: m.altText.trim().slice(0, FIELD_LIMITS.altTextMax),
          caption: m.caption.trim().slice(0, FIELD_LIMITS.captionMax),
          sortOrder: index,
          sizeBytes: Math.max(0, Math.min(Math.round(m.sizeBytes), MAX_VIDEO_SIZE_BYTES)),
          isThumbnail: isThumb,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    });

    await batch.commit();

    const action: ActivityAction =
      input.status === 'published'
        ? 'project_published'
        : input.status === 'scheduled'
          ? 'project_scheduled'
          : isCreate
            ? 'project_created'
            : 'project_updated';
    await logAdminActivity(action, cleanTitle, projectId);
    return projectId;
  } catch (error) {
    handleFirestoreError(error, isCreate ? OperationType.CREATE : OperationType.UPDATE, `projects/${projectId}`);
  }
}

export async function updateProjectStatus(
  project: ProjectRecord,
  nextStatus: ProjectStatus
): Promise<void> {
  const path = `projects/${project.id}`;
  try {
    await updateDoc(doc(db, 'projects', project.id), {
      status: nextStatus,
      publishedAt: nextStatus === 'published' ? Timestamp.now() : null,
      scheduledAt: nextStatus === 'scheduled' ? project.scheduledAt || null : null,
      updatedAt: serverTimestamp(),
    });
    const action: ActivityAction =
      nextStatus === 'published' ? 'project_published' : 'project_unpublished';
    await logAdminActivity(action, project.title, project.id);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleProjectFeatured(project: ProjectRecord): Promise<void> {
  const path = `projects/${project.id}`;
  try {
    await updateDoc(doc(db, 'projects', project.id), {
      featured: !project.featured,
      updatedAt: serverTimestamp(),
    });
    await logAdminActivity('project_updated', project.title, project.id);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProjectCascade(project: ProjectRecord): Promise<void> {
  const path = `projects/${project.id}`;
  try {
    const mediaSnap = await getDocs(collection(db, `${path}/media`));
    const batch = writeBatch(db);
    mediaSnap.forEach((mDoc) => batch.delete(mDoc.ref));
    batch.delete(doc(db, 'projects', project.id));
    await batch.commit();
    await logAdminActivity('project_deleted', project.title, project.id);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function exportProjectsBackup(
  projects: ProjectRecord[],
  mediaLibrary: MediaLibraryRecord[]
): Promise<void> {
  const projectsWithMedia = await Promise.all(
    projects.map(async (p) => {
      try {
        const media = await fetchProjectMedia(p.id);
        return { ...p, media };
      } catch {
        return { ...p, media: [] };
      }
    })
  );

  const backup = {
    brand: 'GEN DESIGNS',
    exportedAt: new Date().toISOString(),
    projectCount: projects.length,
    mediaLibraryCount: mediaLibrary.length,
    projects: projectsWithMedia,
    mediaLibrary,
  };

  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `gen-designs-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  await logAdminActivity('backup_exported', `Exported ${projects.length} projects`);
}
