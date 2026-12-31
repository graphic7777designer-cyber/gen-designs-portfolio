import { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Film,
  Image as ImageIcon,
  Loader2,
  Search,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { formatBytes, type MediaLibraryRecord } from '../../lib/portfolioTypes';
import {
  deleteMediaLibraryItem,
  saveMediaLibraryItem,
  updateMediaLibraryMeta,
  uploadMediaFile,
} from '../../lib/portfolioService';

interface MediaLibraryViewProps {
  items: MediaLibraryRecord[];
  onRefresh: () => Promise<void>;
}

export function MediaLibraryView({ items, onRefresh }: MediaLibraryViewProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'image' | 'video'>('all');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<MediaLibraryRecord | null>(null);
  const [altDraft, setAltDraft] = useState('');
  const [descDraft, setDescDraft] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<MediaLibraryRecord | null>(null);
  const [busyDelete, setBusyDelete] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (!q) return true;
      return (
        item.fileName.toLowerCase().includes(q) ||
        item.altText.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });
  }, [items, search, typeFilter]);

  const handleUpload = async (files: FileList) => {
    setError(null);
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        setUploadProgress(5);
        const uploaded = await uploadMediaFile(file, (p) => setUploadProgress(p), true);
        await saveMediaLibraryItem({
          fileName: uploaded.fileName,
          url: uploaded.url,
          storagePath: uploaded.storagePath,
          type: uploaded.type,
          mimeType: uploaded.mimeType,
          sizeBytes: uploaded.sizeBytes,
          altText: '',
          description: '',
        });
      }
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleCopy = async (item: MediaLibraryRecord) => {
    try {
      await navigator.clipboard.writeText(item.url);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setError('Could not copy URL automatically.');
    }
  };

  const handleSaveMeta = async () => {
    if (!previewItem) return;
    try {
      await updateMediaLibraryMeta(previewItem.id, { altText: altDraft, description: descDraft });
      await onRefresh();
      setPreviewItem(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update media details.');
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setBusyDelete(true);
    try {
      await deleteMediaLibraryItem(confirmDelete);
      setConfirmDelete(null);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete media.');
    } finally {
      setBusyDelete(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#F2F5F3]">Media Library</h2>
          <p className="mt-1 text-xs text-[#98A49C]">
            Browse, search, edit alt text, copy URLs, and reuse uploaded images and videos.
          </p>
        </div>

        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".jpg,.jpeg,.png,.webp,.gif,.mp4,.webm"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) {
              void handleUpload(e.target.files);
              e.target.value = '';
            }
          }}
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#2EFF66] px-4 py-2 text-xs font-semibold text-[#050806] hover:bg-[#52FF83] disabled:opacity-60 cursor-pointer"
        >
          {uploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Uploading {uploadProgress}%</span>
            </>
          ) : (
            <>
              <UploadCloud className="h-4 w-4" />
              <span>Upload Media</span>
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-2xl border border-red-400/35 bg-red-500/10 p-4 text-xs text-red-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Search & filter controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#98A49C]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by file name or alt text..."
            className="w-full rounded-xl border border-white/10 bg-[#080B09] py-2.5 pl-10 pr-4 text-xs text-[#F2F5F3] outline-none focus:border-[#2EFF66]"
          />
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#080B09] p-1 text-xs">
          {(['all', 'image', 'video'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`rounded-lg px-3 py-1.5 font-medium capitalize cursor-pointer ${
                typeFilter === t
                  ? 'bg-[#2EFF66] text-[#050806]'
                  : 'text-[#98A49C] hover:text-[#F2F5F3]'
              }`}
            >
              {t === 'all' ? 'All Files' : `${t}s`}
            </button>
          ))}
        </div>
      </div>

      {/* Media grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-white/15 py-16 text-center">
          <p className="text-sm font-medium text-[#F2F5F3]">No media files found</p>
          <p className="mt-1 text-xs text-[#98A49C]">
            Upload images or videos here or directly inside any project editor.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((item) => (
            <div key={item.id} className="overflow-hidden rounded-2xl glass-panel">
              <button
                type="button"
                onClick={() => {
                  setPreviewItem(item);
                  setAltDraft(item.altText);
                  setDescDraft(item.description);
                }}
                className="relative block aspect-[4/3] w-full overflow-hidden bg-[#050606] cursor-pointer"
              >
                {item.type === 'video' ? (
                  <video
                    src={item.url}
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
              </button>
              <div className="space-y-2 p-3">
                <p className="truncate text-xs font-medium text-[#F2F5F3]">{item.fileName}</p>
                <p className="font-mono text-[10px] text-[#98A49C]">
                  {formatBytes(item.sizeBytes)}
                </p>
                <div className="flex items-center gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => void handleCopy(item)}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-white/10 py-1.5 text-[11px] text-[#F2F5F3] hover:border-[#2EFF66]/50 cursor-pointer"
                  >
                    {copiedId === item.id ? (
                      <>
                        <Check className="h-3 w-3 text-[#2EFF66]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Copy URL</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    aria-label="Delete media item"
                    onClick={() => setConfirmDelete(item)}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-red-400/25 text-red-300 hover:bg-red-500/15 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Preview & edit alt modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-[#040505]/90 p-4 backdrop-blur-xl"
          onClick={() => setPreviewItem(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl overflow-hidden rounded-3xl glass-panel"
          >
            <button
              type="button"
              onClick={() => setPreviewItem(null)}
              aria-label="Close media preview"
              className="absolute right-4 top-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#050606]/80 text-[#F2F5F3] hover:border-[#2EFF66] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="aspect-video w-full bg-[#050606]">
              {previewItem.type === 'video' ? (
                <video
                  src={previewItem.url}
                  controls
                  playsInline
                  preload="metadata"
                  className="h-full w-full object-contain"
                />
              ) : (
                <img
                  src={previewItem.url}
                  alt={previewItem.altText || previewItem.fileName}
                  className="h-full w-full object-contain"
                />
              )}
            </div>
            <div className="space-y-3 p-6">
              <p className="font-mono text-xs text-[#98A49C]">{previewItem.fileName}</p>
              <input
                type="text"
                value={altDraft}
                onChange={(e) => setAltDraft(e.target.value)}
                placeholder="Alt text"
                className="w-full rounded-lg border border-white/10 bg-[#080B09] px-3 py-2 text-xs text-[#F2F5F3]"
              />
              <input
                type="text"
                value={descDraft}
                onChange={(e) => setDescDraft(e.target.value)}
                placeholder="Description"
                className="w-full rounded-lg border border-white/10 bg-[#080B09] px-3 py-2 text-xs text-[#F2F5F3]"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  className="rounded-lg border border-white/15 px-4 py-2 text-xs text-[#F2F5F3] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => void handleSaveMeta()}
                  className="rounded-lg bg-[#2EFF66] px-4 py-2 text-xs font-semibold text-[#050806] cursor-pointer"
                >
                  Save Details
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-[130] flex items-center justify-center bg-[#040505]/90 p-4 backdrop-blur-xl"
          onClick={() => setConfirmDelete(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl p-6 glass-panel"
          >
            <h3 className="font-display text-lg font-bold text-[#F2F5F3]">Delete media file?</h3>
            <p className="mt-2 text-xs leading-relaxed text-[#98A49C]">
              Remove <span className="text-[#F2F5F3]">{confirmDelete.fileName}</span> from your
              Media Library? This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="rounded-lg border border-white/15 px-4 py-2 text-xs text-[#F2F5F3] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyDelete}
                onClick={() => void handleDelete()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-red-500 px-4 py-2 text-xs font-semibold text-white hover:bg-red-400 cursor-pointer"
              >
                {busyDelete && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Delete Permanently</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
