import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Eye,
  Loader2,
  Plus,
  Rocket,
  Save,
  Star,
  X,
} from 'lucide-react';
import {
  FIELD_LIMITS,
  PROJECT_CATEGORIES,
  SOFTWARE_PRESETS,
  type MediaLibraryRecord,
  type ProjectCategory,
  type ProjectRecord,
  type ProjectStatus,
} from '../../lib/portfolioTypes';
import {
  fetchProjectMedia,
  saveProjectWithMedia,
  type DraftMediaInput,
} from '../../lib/portfolioService';
import { MediaUploaderPanel } from './MediaUploaderPanel';

interface ProjectEditorProps {
  existingProject: ProjectRecord | null;
  libraryItems: MediaLibraryRecord[];
  onLibraryAdded: (item: MediaLibraryRecord) => void;
  onSaved: (savedStatus: ProjectStatus, title: string) => void;
  onCancel: () => void;
  onPreview: (preview: {
    title: string;
    description: string;
    category: ProjectCategory;
    completionDate: string;
    softwareUsed: string[];
    tags: string[];
    media: DraftMediaInput[];
  }) => void;
}

function toDatetimeLocalValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function ProjectEditor({
  existingProject,
  libraryItems,
  onLibraryAdded,
  onSaved,
  onCancel,
  onPreview,
}: ProjectEditorProps) {
  const [title, setTitle] = useState(existingProject?.title || '');
  const [description, setDescription] = useState(existingProject?.description || '');
  const [category, setCategory] = useState<ProjectCategory>(
    existingProject?.category || 'Logo Design'
  );
  const [featured, setFeatured] = useState(Boolean(existingProject?.featured));
  const [softwareUsed, setSoftwareUsed] = useState<string[]>(
    existingProject?.softwareUsed || ['Adobe Illustrator']
  );
  const [customSoftware, setCustomSoftware] = useState('');
  const [tags, setTags] = useState<string[]>(existingProject?.tags || []);
  const [tagInput, setTagInput] = useState('');
  const [completionDate, setCompletionDate] = useState(
    existingProject?.completionDate || new Date().toISOString().slice(0, 10)
  );
  const [publishMode, setPublishMode] = useState<'now' | 'schedule'>(
    existingProject?.status === 'scheduled' ? 'schedule' : 'now'
  );
  const [scheduledLocal, setScheduledLocal] = useState(() => {
    const existingMs = existingProject?.scheduledAt?.toMillis?.();
    if (existingMs) return toDatetimeLocalValue(new Date(existingMs));
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    tomorrow.setMinutes(0, 0, 0);
    return toDatetimeLocalValue(tomorrow);
  });

  const [media, setMedia] = useState<DraftMediaInput[]>([]);
  const [loadingMedia, setLoadingMedia] = useState(Boolean(existingProject));
  const [savingAction, setSavingAction] = useState<ProjectStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!existingProject) return;
    let active = true;
    setLoadingMedia(true);
    fetchProjectMedia(existingProject.id)
      .then((records) => {
        if (!active) return;
        setMedia(
          records.map((r) => ({
            id: r.id,
            type: r.type,
            url: r.url,
            storagePath: r.storagePath || null,
            fileName: r.fileName,
            mimeType: r.mimeType,
            altText: r.altText,
            caption: r.caption,
            sizeBytes: r.sizeBytes,
            isThumbnail: r.isThumbnail,
          }))
        );
      })
      .catch(() => {
        if (active) setError('Could not load existing project media.');
      })
      .finally(() => {
        if (active) setLoadingMedia(false);
      });
    return () => {
      active = false;
    };
  }, [existingProject]);

  const toggleSoftware = (name: string) => {
    setSoftwareUsed((prev) =>
      prev.includes(name)
        ? prev.filter((s) => s !== name)
        : prev.length < FIELD_LIMITS.softwareMaxCount
          ? [...prev, name]
          : prev
    );
  };

  const addCustomSoftware = () => {
    const clean = customSoftware.trim();
    if (!clean || softwareUsed.includes(clean) || softwareUsed.length >= FIELD_LIMITS.softwareMaxCount) {
      return;
    }
    setSoftwareUsed((prev) => [...prev, clean.slice(0, 60)]);
    setCustomSoftware('');
  };

  const addTag = () => {
    const clean = tagInput.trim().replace(/^#/, '');
    if (!clean || tags.includes(clean) || tags.length >= FIELD_LIMITS.tagsMaxCount) {
      return;
    }
    setTags((prev) => [...prev, clean.slice(0, FIELD_LIMITS.tagMaxLength)]);
    setTagInput('');
  };

  const handleSave = async (targetStatus: ProjectStatus) => {
    setError(null);
    setSuccessMsg(null);

    if (title.trim().length < FIELD_LIMITS.titleMin) {
      setError('Please enter a project title (at least 2 characters).');
      return;
    }

    let scheduledAtDate: Date | null = null;
    if (targetStatus === 'scheduled') {
      const parsed = new Date(scheduledLocal);
      if (Number.isNaN(parsed.getTime()) || parsed.getTime() <= Date.now()) {
        setError('Please choose a future date and time for scheduled publishing.');
        return;
      }
      scheduledAtDate = parsed;
    }

    if ((targetStatus === 'published' || targetStatus === 'scheduled') && media.length === 0) {
      setError('Add at least one image or video before publishing or scheduling.');
      return;
    }

    setSavingAction(targetStatus);
    try {
      await saveProjectWithMedia({
        id: existingProject?.id,
        title,
        description,
        category,
        status: targetStatus,
        featured,
        softwareUsed,
        tags,
        completionDate,
        scheduledAtDate,
        media,
      });
      setSuccessMsg(
        targetStatus === 'published'
          ? 'Project published directly to your live public portfolio.'
          : targetStatus === 'scheduled'
            ? `Project scheduled for ${scheduledAtDate?.toLocaleString()}.`
            : 'Project saved privately as draft.'
      );
      onSaved(targetStatus, title.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save project.');
    } finally {
      setSavingAction(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#98A49C] hover:text-[#2EFF66] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Projects</span>
        </button>
        <h2 className="font-display text-2xl font-bold text-[#F2F5F3]">
          {existingProject ? 'Edit Project' : 'Create New Project'}
        </h2>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-red-400/40 bg-red-500/10 p-4 text-xs text-red-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-[#2EFF66]/40 bg-[#2EFF66]/10 p-4 text-xs text-[#D8FFE2]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2EFF66]" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left main column: details + media uploader */}
        <div className="space-y-6 lg:col-span-8">
          <div className="space-y-5 rounded-3xl p-6 glass-panel">
            <div>
              <label htmlFor="proj-title" className="block text-xs font-medium text-[#F2F5F3]">
                Project Title <span className="text-[#2EFF66]">*</span>
              </label>
              <input
                id="proj-title"
                type="text"
                maxLength={FIELD_LIMITS.titleMax}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Apex Esports Geometric Logo Suite"
                className="mt-2 w-full rounded-xl border border-white/10 bg-[#080B09] px-4 py-3 text-sm text-[#F2F5F3] placeholder-[#98A49C]/50 outline-none focus:border-[#2EFF66]"
              />
            </div>

            <div>
              <label htmlFor="proj-desc" className="block text-xs font-medium text-[#F2F5F3]">
                Project Description
              </label>
              <textarea
                id="proj-desc"
                rows={5}
                maxLength={FIELD_LIMITS.descriptionMax}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the client goal, design concept, deliverables, and creative process..."
                className="mt-2 w-full resize-y rounded-xl border border-white/10 bg-[#080B09] px-4 py-3 text-sm text-[#F2F5F3] placeholder-[#98A49C]/50 outline-none focus:border-[#2EFF66]"
              />
              <p className="mt-1 text-right font-mono text-[10px] text-[#98A49C]">
                {description.length} / {FIELD_LIMITS.descriptionMax}
              </p>
            </div>
          </div>

          <div className="rounded-3xl p-6 glass-panel">
            <h3 className="font-display text-lg font-semibold text-[#F2F5F3]">
              Project Images &amp; Videos
            </h3>
            <p className="mt-1 text-xs text-[#98A49C]">
              Upload multiple images (JPG, PNG, WEBP, GIF) and process videos (MP4, WEBM), reorder
              them, and pick your cover thumbnail.
            </p>
            <div className="mt-5">
              {loadingMedia ? (
                <div className="flex items-center justify-center gap-2 py-12 text-xs text-[#98A49C]">
                  <Loader2 className="h-4 w-4 animate-spin text-[#2EFF66]" />
                  <span>Loading project media...</span>
                </div>
              ) : (
                <MediaUploaderPanel
                  media={media}
                  onChange={setMedia}
                  libraryItems={libraryItems}
                  onLibraryAdded={onLibraryAdded}
                />
              )}
            </div>
          </div>
        </div>

        {/* Right sidebar column: metadata + scheduling + publish actions */}
        <div className="space-y-6 lg:col-span-4">
          <div className="space-y-5 rounded-3xl p-6 glass-panel">
            <div>
              <label htmlFor="proj-cat" className="block text-xs font-medium text-[#F2F5F3]">
                Project Category
              </label>
              <select
                id="proj-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as ProjectCategory)}
                className="mt-2 w-full rounded-xl border border-white/10 bg-[#080B09] px-4 py-3 text-sm text-[#F2F5F3] outline-none focus:border-[#2EFF66]"
              >
                {PROJECT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat} className="bg-[#0B0E0C]">
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="proj-date" className="block text-xs font-medium text-[#F2F5F3]">
                Completion Date
              </label>
              <input
                id="proj-date"
                type="date"
                value={completionDate}
                onChange={(e) => setCompletionDate(e.target.value)}
                className="mt-2 w-full rounded-xl border border-white/10 bg-[#080B09] px-4 py-2.5 text-sm text-[#F2F5F3] outline-none focus:border-[#2EFF66]"
              />
            </div>

            <label className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#080B09] p-3.5 cursor-pointer">
              <div className="flex items-center gap-2.5">
                <Star
                  className={`h-4 w-4 ${featured ? 'text-[#2EFF66]' : 'text-[#98A49C]'}`}
                  fill={featured ? '#2EFF66' : 'none'}
                />
                <div>
                  <p className="text-xs font-medium text-[#F2F5F3]">Featured Project</p>
                  <p className="text-[11px] text-[#98A49C]">Prioritize on homepage</p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="h-4 w-4 accent-[#2EFF66]"
              />
            </label>

            {/* Software used */}
            <div>
              <p className="text-xs font-medium text-[#F2F5F3]">Software Used</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {SOFTWARE_PRESETS.map((tool) => {
                  const active = softwareUsed.includes(tool);
                  return (
                    <button
                      key={tool}
                      type="button"
                      onClick={() => toggleSoftware(tool)}
                      className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-[#2EFF66] bg-[#2EFF66]/15 text-[#2EFF66]'
                          : 'border-white/10 text-[#98A49C] hover:text-[#F2F5F3]'
                      }`}
                    >
                      {tool}
                    </button>
                  );
                })}
              </div>
              <div className="mt-2 flex gap-2">
                <input
                  type="text"
                  value={customSoftware}
                  onChange={(e) => setCustomSoftware(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomSoftware();
                    }
                  }}
                  placeholder="Add custom tool..."
                  className="flex-1 rounded-lg border border-white/10 bg-[#080B09] px-3 py-1.5 text-xs text-[#F2F5F3] outline-none focus:border-[#2EFF66]"
                />
                <button
                  type="button"
                  onClick={addCustomSoftware}
                  aria-label="Add custom software"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 text-[#F2F5F3] hover:border-[#2EFF66] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Design Tags */}
            <div>
              <p className="text-xs font-medium text-[#F2F5F3]">
                Design Tags ({tags.length}/{FIELD_LIMITS.tagsMaxCount})
              </p>
              <div className="mt-2 flex gap-2">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addTag();
                    }
                  }}
                  placeholder="e.g. minimalist, neon, print"
                  className="flex-1 rounded-lg border border-white/10 bg-[#080B09] px-3 py-1.5 text-xs text-[#F2F5F3] outline-none focus:border-[#2EFF66]"
                />
                <button
                  type="button"
                  onClick={addTag}
                  aria-label="Add design tag"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 text-[#F2F5F3] hover:border-[#2EFF66] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
              {tags.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-lg bg-white/[0.06] px-2.5 py-1 text-[11px] text-[#F2F5F3]"
                    >
                      <span>{tag}</span>
                      <button
                        type="button"
                        aria-label={`Remove tag ${tag}`}
                        onClick={() => setTags((prev) => prev.filter((t) => t !== tag))}
                        className="text-[#98A49C] hover:text-red-300 cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Scheduling & Primary Publish Controls */}
          <div className="space-y-4 rounded-3xl p-6 glass-panel">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-medium text-[#F2F5F3]">
                <CalendarClock className="h-4 w-4 text-[#2EFF66]" />
                <span>Publishing Schedule</span>
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-[#080B09] p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setPublishMode('now')}
                  className={`rounded-lg py-1.5 font-medium cursor-pointer ${
                    publishMode === 'now'
                      ? 'bg-white/[0.12] text-[#F2F5F3]'
                      : 'text-[#98A49C] hover:text-[#F2F5F3]'
                  }`}
                >
                  Publish Now
                </button>
                <button
                  type="button"
                  onClick={() => setPublishMode('schedule')}
                  className={`rounded-lg py-1.5 font-medium cursor-pointer ${
                    publishMode === 'schedule'
                      ? 'bg-white/[0.12] text-[#F2F5F3]'
                      : 'text-[#98A49C] hover:text-[#F2F5F3]'
                  }`}
                >
                  Schedule Later
                </button>
              </div>
              {publishMode === 'schedule' && (
                <div className="mt-3">
                  <input
                    type="datetime-local"
                    value={scheduledLocal}
                    onChange={(e) => setScheduledLocal(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#080B09] px-3 py-2 text-xs text-[#F2F5F3] outline-none focus:border-[#2EFF66]"
                  />
                  <p className="mt-1.5 text-[11px] leading-relaxed text-[#98A49C]">
                    Enforced server-side by Firestore Security Rules: visitors cannot see this
                    project until the server timestamp reaches your scheduled time.
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-2.5 border-t border-white/[0.08] pt-4">
              {publishMode === 'schedule' ? (
                <button
                  type="button"
                  disabled={savingAction !== null}
                  onClick={() => void handleSave('scheduled')}
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#2EFF66] px-4 py-2.5 text-sm font-semibold text-[#050806] hover:bg-[#52FF83] disabled:opacity-60 cursor-pointer"
                >
                  {savingAction === 'scheduled' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CalendarClock className="h-4 w-4" />
                  )}
                  <span>SCHEDULE PUBLICATION</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={savingAction !== null}
                  onClick={() => void handleSave('published')}
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#2EFF66] px-4 py-2.5 text-sm font-semibold text-[#050806] hover:bg-[#52FF83] disabled:opacity-60 cursor-pointer"
                >
                  {savingAction === 'published' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Rocket className="h-4 w-4" />
                  )}
                  <span>PUBLISH PROJECT</span>
                </button>
              )}

              <button
                type="button"
                disabled={savingAction !== null}
                onClick={() =>
                  onPreview({
                    title: title || 'Untitled Project',
                    description,
                    category,
                    completionDate,
                    softwareUsed,
                    tags,
                    media,
                  })
                }
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-[#F2F5F3] hover:border-[#2EFF66]/50 hover:text-[#2EFF66] cursor-pointer"
              >
                <Eye className="h-4 w-4" />
                <span>PREVIEW PROJECT</span>
              </button>

              <button
                type="button"
                disabled={savingAction !== null}
                onClick={() => void handleSave('draft')}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-xs font-semibold text-[#98A49C] hover:border-white/30 hover:text-[#F2F5F3] disabled:opacity-60 cursor-pointer"
              >
                {savingAction === 'draft' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                <span>SAVE AS DRAFT</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
