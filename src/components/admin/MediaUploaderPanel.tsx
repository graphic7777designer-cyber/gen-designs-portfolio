import { useRef, useState, type DragEvent } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Film,
  FolderOpen,
  Image as ImageIcon,
  Link2,
  Loader2,
  Replace,
  Star,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import {
  formatBytes,
  isSafeMediaUrl,
  makeSafeId,
  type AllowedMimeType,
  type MediaLibraryRecord,
  type MediaType,
} from '../../lib/portfolioTypes';
import {
  saveMediaLibraryItem,
  uploadMediaFile,
  validateMediaFile,
  type DraftMediaInput,
} from '../../lib/portfolioService';

interface MediaUploaderPanelProps {
  media: DraftMediaInput[];
  onChange: (next: DraftMediaInput[]) => void;
  libraryItems: MediaLibraryRecord[];
  onLibraryAdded: (item: MediaLibraryRecord) => void;
}

interface UploadQueueItem {
  id: string;
  fileName: string;
  progress: number;
  status: 'uploading' | 'error';
  error?: string;
}

export function MediaUploaderPanel({
  media,
  onChange,
  libraryItems,
  onLibraryAdded,
}: MediaUploaderPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const [replacingId, setReplacingId] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [optimizeImages, setOptimizeImages] = useState(true);
  const [uploads, setUploads] = useState<UploadQueueItem[]>([]);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [externalUrl, setExternalUrl] = useState('');
  const [externalType, setExternalType] = useState<MediaType>('image');
  const [externalAlt, setExternalAlt] = useState('');
  const [showLibraryPicker, setShowLibraryPicker] = useState(false);

  const handleFiles = async (fileList: FileList | File[], replaceTargetId?: string) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    for (const file of files) {
      const check = validateMediaFile(file);
      const qId = makeSafeId('up');
      if (!check.valid) {
        setUploads((prev) => [
          ...prev,
          { id: qId, fileName: file.name, progress: 0, status: 'error', error: check.error },
        ]);
        continue;
      }

      setUploads((prev) => [
        ...prev,
        { id: qId, fileName: file.name, progress: 4, status: 'uploading' },
      ]);

      try {
        const uploaded = await uploadMediaFile(
          file,
          (percent) => {
            setUploads((prev) =>
              prev.map((u) => (u.id === qId ? { ...u, progress: percent } : u))
            );
          },
          optimizeImages
        );

        // Also register inside Media Library for future reuse
        try {
          const libRec = await saveMediaLibraryItem({
            fileName: uploaded.fileName,
            url: uploaded.url,
            storagePath: uploaded.storagePath,
            type: uploaded.type,
            mimeType: uploaded.mimeType,
            sizeBytes: uploaded.sizeBytes,
            altText: '',
            description: '',
          });
          onLibraryAdded(libRec);
        } catch {
          // Non-fatal if library log fails; still attach asset to project draft
        }

        if (replaceTargetId) {
          onChange(
            media.map((item) =>
              item.id === replaceTargetId
                ? {
                    ...item,
                    url: uploaded.url,
                    storagePath: uploaded.storagePath,
                    fileName: uploaded.fileName,
                    mimeType: uploaded.mimeType,
                    type: uploaded.type,
                    sizeBytes: uploaded.sizeBytes,
                  }
                : item
            )
          );
        } else {
          const newEntry: DraftMediaInput = {
            id: makeSafeId('pm'),
            type: uploaded.type,
            url: uploaded.url,
            storagePath: uploaded.storagePath,
            fileName: uploaded.fileName,
            mimeType: uploaded.mimeType,
            altText: '',
            caption: '',
            sizeBytes: uploaded.sizeBytes,
            isThumbnail: media.length === 0,
          };
          onChange([...media, newEntry]);
        }

        setUploads((prev) => prev.filter((u) => u.id !== qId));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Upload failed.';
        setUploads((prev) =>
          prev.map((u) =>
            u.id === qId ? { ...u, status: 'error', error: message } : u
          )
        );
      }
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files?.length) {
      void handleFiles(e.dataTransfer.files);
    }
  };

  const handleAddExternalUrl = () => {
    setUrlError(null);
    const trimmed = externalUrl.trim();
    if (!isSafeMediaUrl(trimmed)) {
      setUrlError('Enter a valid https://, http://, or / asset URL.');
      return;
    }
    const lower = trimmed.toLowerCase();
    const mimeType: AllowedMimeType =
      externalType === 'video'
        ? lower.endsWith('.webm')
          ? 'video/webm'
          : 'video/mp4'
        : lower.endsWith('.png')
          ? 'image/png'
          : lower.endsWith('.gif')
            ? 'image/gif'
            : lower.endsWith('.webp')
              ? 'image/webp'
              : 'image/jpeg';

    const fileName = trimmed.split('/').pop()?.split('?')[0] || `linked-${externalType}`;
    const nextItem: DraftMediaInput = {
      id: makeSafeId('pm'),
      type: externalType,
      url: trimmed,
      storagePath: null,
      fileName: fileName.slice(0, 120),
      mimeType,
      altText: externalAlt.trim(),
      caption: '',
      sizeBytes: 0,
      isThumbnail: media.length === 0,
    };
    onChange([...media, nextItem]);
    setExternalUrl('');
    setExternalAlt('');
  };

  const moveItem = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= media.length) return;
    const copy = [...media];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    onChange(copy);
  };

  const setThumbnail = (id: string) => {
    onChange(media.map((m) => ({ ...m, isThumbnail: m.id === id })));
  };

  const removeItem = (id: string) => {
    const remaining = media.filter((m) => m.id !== id);
    if (remaining.length > 0 && !remaining.some((m) => m.isThumbnail)) {
      remaining[0] = { ...remaining[0], isThumbnail: true };
    }
    onChange(remaining);
  };

  const reuseFromLibrary = (lib: MediaLibraryRecord) => {
    const nextItem: DraftMediaInput = {
      id: makeSafeId('pm'),
      type: lib.type,
      url: lib.url,
      storagePath: lib.storagePath || null,
      fileName: lib.fileName,
      mimeType: lib.mimeType,
      altText: lib.altText,
      caption: lib.description,
      sizeBytes: lib.sizeBytes,
      isThumbnail: media.length === 0,
    };
    onChange([...media, nextItem]);
    setShowLibraryPicker(false);
  };

  return (
    <div className="space-y-5">
      {/* Drag & drop dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
          dragging
            ? 'border-[#2EFF66] bg-[#2EFF66]/[0.08]'
            : 'border-white/15 bg-[#080B09] hover:border-[#2EFF66]/45'
        }`}
      >
        <UploadCloud className="mx-auto h-8 w-8 text-[#2EFF66]" />
        <p className="mt-3 text-sm font-medium text-[#F2F5F3]">
          Drag &amp; drop images or videos here
        </p>
        <p className="mt-1 text-xs text-[#98A49C]">
          JPG, JPEG, PNG, WEBP, GIF (max 10 MB) · MP4, WEBM (max 100 MB)
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".jpg,.jpeg,.png,.webp,.gif,.mp4,.webm,image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm"
            className="hidden"
            onChange={(e) => {
              if (e.target.files) {
                void handleFiles(e.target.files);
                e.target.value = '';
              }
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#2EFF66] px-4 py-2 text-xs font-semibold text-[#050806] hover:bg-[#52FF83] cursor-pointer"
          >
            <UploadCloud className="h-4 w-4" />
            <span>Select Files</span>
          </button>

          <button
            type="button"
            onClick={() => setShowLibraryPicker((p) => !p)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-[#F2F5F3] hover:border-[#2EFF66]/50 cursor-pointer"
          >
            <FolderOpen className="h-4 w-4 text-[#2EFF66]" />
            <span>Reuse From Library ({libraryItems.length})</span>
          </button>
        </div>

        <label className="mt-4 inline-flex items-center gap-2 text-xs text-[#98A49C] cursor-pointer">
          <input
            type="checkbox"
            checked={optimizeImages}
            onChange={(e) => setOptimizeImages(e.target.checked)}
            className="rounded border-white/20 accent-[#2EFF66]"
          />
          <span>Auto-compress JPG/PNG to WebP before upload</span>
        </label>
      </div>

      {/* Hidden replace file picker */}
      <input
        ref={replaceInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,.gif,.mp4,.webm,image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && replacingId) {
            void handleFiles([e.target.files[0]], replacingId);
            e.target.value = '';
            setReplacingId(null);
          }
        }}
      />

      {/* Library reuse tray */}
      {showLibraryPicker && (
        <div className="rounded-2xl border border-white/10 bg-[#0A0D0B] p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs font-medium text-[#F2F5F3]">Select from Media Library</p>
            <button
              type="button"
              onClick={() => setShowLibraryPicker(false)}
              className="text-xs text-[#98A49C] hover:text-[#F2F5F3] cursor-pointer"
            >
              Close
            </button>
          </div>
          {libraryItems.length === 0 ? (
            <p className="text-xs text-[#98A49C]">No reusable media uploaded yet.</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {libraryItems.slice(0, 12).map((lib) => (
                <button
                  key={lib.id}
                  type="button"
                  onClick={() => reuseFromLibrary(lib)}
                  className="group overflow-hidden rounded-xl border border-white/10 bg-[#050606] text-left transition-colors hover:border-[#2EFF66] cursor-pointer"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#0D110E]">
                    {lib.type === 'video' ? (
                      <div className="flex h-full w-full items-center justify-center text-[#2EFF66]">
                        <Film className="h-6 w-6" />
                      </div>
                    ) : (
                      <img
                        src={lib.url}
                        alt={lib.altText || lib.fileName}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <p className="truncate p-2 text-[11px] text-[#98A49C] group-hover:text-[#F2F5F3]">
                    {lib.fileName}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Direct HTTPS URL attach (fallback if Firebase Storage isn't enabled yet) */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#080B09] p-4">
        <p className="flex items-center gap-1.5 text-xs font-medium text-[#F2F5F3]">
          <Link2 className="h-3.5 w-3.5 text-[#2EFF66]" />
          <span>Or Attach Persistent Image / Video URL</span>
        </p>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
          <select
            value={externalType}
            onChange={(e) => setExternalType(e.target.value as MediaType)}
            className="rounded-lg border border-white/10 bg-[#0B0F0C] px-3 py-2 text-xs text-[#F2F5F3] sm:col-span-2"
          >
            <option value="image">Image</option>
            <option value="video">Video</option>
          </select>
          <input
            type="url"
            value={externalUrl}
            onChange={(e) => setExternalUrl(e.target.value)}
            placeholder="https://example.com/design.webp or .mp4"
            className="rounded-lg border border-white/10 bg-[#0B0F0C] px-3 py-2 text-xs text-[#F2F5F3] placeholder-[#98A49C]/50 outline-none focus:border-[#2EFF66] sm:col-span-5"
          />
          <input
            type="text"
            value={externalAlt}
            onChange={(e) => setExternalAlt(e.target.value)}
            placeholder="Alt text description"
            className="rounded-lg border border-white/10 bg-[#0B0F0C] px-3 py-2 text-xs text-[#F2F5F3] placeholder-[#98A49C]/50 outline-none focus:border-[#2EFF66] sm:col-span-3"
          />
          <button
            type="button"
            onClick={handleAddExternalUrl}
            className="inline-flex min-h-[36px] items-center justify-center rounded-lg border border-[#2EFF66]/40 bg-[#2EFF66]/12 px-3 py-2 text-xs font-semibold text-[#2EFF66] hover:bg-[#2EFF66]/20 cursor-pointer sm:col-span-2"
          >
            Add URL
          </button>
        </div>
        {urlError && (
          <p className="mt-2 flex items-center gap-1.5 text-xs text-red-300">
            <AlertCircle className="h-3.5 w-3.5" />
            <span>{urlError}</span>
          </p>
        )}
      </div>

      {/* Active upload queue */}
      {uploads.length > 0 && (
        <div className="space-y-2">
          {uploads.map((u) => (
            <div
              key={u.id}
              className="rounded-xl border border-white/10 bg-[#0A0D0B] p-3 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-medium text-[#F2F5F3]">{u.fileName}</span>
                {u.status === 'uploading' ? (
                  <span className="inline-flex items-center gap-1 font-mono text-[#2EFF66]">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    {u.progress}%
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setUploads((prev) => prev.filter((item) => item.id !== u.id))}
                    className="text-red-300 hover:underline cursor-pointer"
                  >
                    Dismiss
                  </button>
                )}
              </div>
              {u.status === 'uploading' && (
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-[#2EFF66] transition-all duration-150"
                    style={{ width: `${u.progress}%` }}
                  />
                </div>
              )}
              {u.error && <p className="mt-1.5 text-red-300 leading-relaxed">{u.error}</p>}
            </div>
          ))}
        </div>
      )}

      {/* Attached media items list */}
      {media.length > 0 && (
        <div className="space-y-3">
          {media.map((item, idx) => (
            <div
              key={item.id}
              className={`grid grid-cols-1 gap-4 rounded-2xl border p-4 sm:grid-cols-12 ${
                item.isThumbnail
                  ? 'border-[#2EFF66]/45 bg-[#0D1610]'
                  : 'border-white/10 bg-[#090C0A]'
              }`}
            >
              {/* Preview */}
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[#050606] sm:col-span-3">
                {item.type === 'video' ? (
                  <video
                    src={item.url}
                    controls
                    muted
                    playsInline
                    preload="metadata"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <img
                    src={item.url}
                    alt={item.altText || item.fileName}
                    className="h-full w-full object-cover"
                  />
                )}
                <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded bg-[#050606]/80 px-1.5 py-0.5 font-mono text-[10px] text-[#F2F5F3]">
                  {item.type === 'video' ? (
                    <Film className="h-3 w-3 text-[#2EFF66]" />
                  ) : (
                    <ImageIcon className="h-3 w-3 text-[#2EFF66]" />
                  )}
                  <span>{item.type}</span>
                </span>
              </div>

              {/* Fields */}
              <div className="space-y-2.5 sm:col-span-6">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="truncate font-medium text-[#F2F5F3]">{item.fileName}</span>
                  {item.sizeBytes > 0 && (
                    <span className="font-mono text-[11px] text-[#98A49C]">
                      · {formatBytes(item.sizeBytes)}
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  value={item.altText}
                  onChange={(e) =>
                    onChange(
                      media.map((m) => (m.id === item.id ? { ...m, altText: e.target.value } : m))
                    )
                  }
                  placeholder="Alt text (for accessibility & SEO)"
                  className="w-full rounded-lg border border-white/10 bg-[#050606] px-3 py-1.5 text-xs text-[#F2F5F3] outline-none focus:border-[#2EFF66]"
                />
                <input
                  type="text"
                  value={item.caption}
                  onChange={(e) =>
                    onChange(
                      media.map((m) => (m.id === item.id ? { ...m, caption: e.target.value } : m))
                    )
                  }
                  placeholder="Optional caption shown inside lightbox"
                  className="w-full rounded-lg border border-white/10 bg-[#050606] px-3 py-1.5 text-xs text-[#F2F5F3] outline-none focus:border-[#2EFF66]"
                />
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-1.5 sm:col-span-3 sm:flex-col sm:items-stretch sm:justify-center">
                <button
                  type="button"
                  onClick={() => setThumbnail(item.id)}
                  className={`inline-flex items-center justify-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium cursor-pointer ${
                    item.isThumbnail
                      ? 'border-[#2EFF66] bg-[#2EFF66] text-[#050806]'
                      : 'border-white/15 text-[#F2F5F3] hover:border-[#2EFF66]/50'
                  }`}
                >
                  <Star className="h-3 w-3" />
                  <span>{item.isThumbnail ? 'Thumbnail' : 'Set Cover'}</span>
                </button>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, -1)}
                    aria-label="Move media up"
                    className="inline-flex items-center justify-center rounded-lg border border-white/10 py-1.5 text-[#F2F5F3] disabled:opacity-35 hover:border-[#2EFF66]/50 cursor-pointer"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === media.length - 1}
                    onClick={() => moveItem(idx, 1)}
                    aria-label="Move media down"
                    className="inline-flex items-center justify-center rounded-lg border border-white/10 py-1.5 text-[#F2F5F3] disabled:opacity-35 hover:border-[#2EFF66]/50 cursor-pointer"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setReplacingId(item.id);
                      replaceInputRef.current?.click();
                    }}
                    aria-label="Replace file"
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-white/10 py-1.5 text-[11px] text-[#F2F5F3] hover:border-[#2EFF66]/50 cursor-pointer"
                  >
                    <Replace className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label="Remove media"
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-red-400/25 py-1.5 text-[11px] text-red-300 hover:bg-red-500/15 cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
