import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Database,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  Film,
  FolderKanban,
  Home,
  Image as ImageIcon,
  LayoutDashboard,
  Loader2,
  LogOut,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useFirebaseAuth } from '../components/FirebaseAuthContext';
import { AdminLoginScreen } from '../components/admin/AdminLoginScreen';
import { ProjectEditor } from '../components/admin/ProjectEditor';
import { MediaLibraryView } from '../components/admin/MediaLibraryView';
import { FIREBASE_CONFIG_META } from '../lib/firebase';
import {
  PROJECT_CATEGORIES,
  type ActivityLogRecord,
  type MediaLibraryRecord,
  type ProjectCategory,
  type ProjectRecord,
  type ProjectStatus,
} from '../lib/portfolioTypes';
import {
  deleteProjectCascade,
  exportProjectsBackup,
  fetchActivityLogsAdmin,
  fetchAllProjectsAdmin,
  fetchMediaLibraryAdmin,
  toggleProjectFeatured,
  updateProjectStatus,
  type DraftMediaInput,
} from '../lib/portfolioService';

type AdminTab = 'overview' | 'projects' | 'editor' | 'media' | 'settings';

interface AdminDashboardPageProps {
  onBackHome: () => void;
}

const ACTION_LABELS: Record<ActivityLogRecord['action'], string> = {
  project_created: 'Created draft',
  project_updated: 'Updated project',
  project_published: 'Published live',
  project_unpublished: 'Moved to draft',
  project_scheduled: 'Scheduled release',
  project_deleted: 'Deleted project',
  media_uploaded: 'Uploaded media',
  media_deleted: 'Deleted media',
  backup_exported: 'Exported JSON backup',
};

export function AdminDashboardPage({ onBackHome }: AdminDashboardPageProps) {
  const { authReady, user, isAdmin, adminCheckLoading, logout } = useFirebaseAuth();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [mediaLibrary, setMediaLibrary] = useState<MediaLibraryRecord[]>([]);
  const [logs, setLogs] = useState<ActivityLogRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [editingProject, setEditingProject] = useState<ProjectRecord | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ProjectCategory>('all');
  const [confirmDelete, setConfirmDelete] = useState<ProjectRecord | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const [previewData, setPreviewData] = useState<{
    title: string;
    description: string;
    category: ProjectCategory;
    completionDate: string;
    softwareUsed: string[];
    tags: string[];
    media: DraftMediaInput[];
  } | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  };

  const loadAll = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingData(true);
    setBannerError(null);
    try {
      const [p, m, l] = await Promise.all([
        fetchAllProjectsAdmin(),
        fetchMediaLibraryAdmin(),
        fetchActivityLogsAdmin(),
      ]);
      setProjects(p);
      setMediaLibrary(m);
      setLogs(l);
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : 'Unable to load dashboard records from Firestore.'
      );
    } finally {
      setLoadingData(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      void loadAll();
    }
  }, [isAdmin, loadAll]);

  const stats = useMemo(() => {
    const published = projects.filter((p) => p.status === 'published').length;
    const drafts = projects.filter((p) => p.status === 'draft').length;
    const scheduled = projects.filter((p) => p.status === 'scheduled').length;
    const images = mediaLibrary.filter((m) => m.type === 'image').length;
    const videos = mediaLibrary.filter((m) => m.type === 'video').length;
    return { published, drafts, scheduled, images, videos };
  }, [projects, mediaLibrary]);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });
  }, [projects, search, statusFilter, categoryFilter]);

  // Auth readiness loading
  if (!authReady || adminCheckLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050606] text-[#F2F5F3]">
        <div className="flex items-center gap-3 text-sm text-[#98A49C]">
          <Loader2 className="h-5 w-5 animate-spin text-[#2EFF66]" />
          <span>Checking secure session...</span>
        </div>
      </div>
    );
  }

  // Strictly block unauthenticated or unauthorized visitors
  if (!user || !isAdmin) {
    return <AdminLoginScreen onBackHome={onBackHome} />;
  }

  const openNewProject = () => {
    setEditingProject(null);
    setTab('editor');
  };

  const openEditProject = (project: ProjectRecord) => {
    setEditingProject(project);
    setTab('editor');
  };

  const handleTogglePublish = async (project: ProjectRecord) => {
    setBusyId(project.id);
    try {
      const nextStatus: ProjectStatus = project.status === 'published' ? 'draft' : 'published';
      await updateProjectStatus(project, nextStatus);
      await loadAll();
      notify(
        nextStatus === 'published'
          ? `"${project.title}" is now live on your public portfolio.`
          : `"${project.title}" moved to private drafts.`
      );
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Status update failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleFeatured = async (project: ProjectRecord) => {
    setBusyId(project.id);
    try {
      await toggleProjectFeatured(project);
      await loadAll();
      notify(project.featured ? 'Removed from featured.' : 'Marked as featured project.');
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Featured update failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setBusyId(confirmDelete.id);
    try {
      await deleteProjectCascade(confirmDelete);
      setConfirmDelete(null);
      await loadAll();
      notify('Project permanently deleted.');
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handleExportBackup = async () => {
    setExporting(true);
    try {
      await exportProjectsBackup(projects, mediaLibrary);
      await loadAll();
      notify('Backup JSON file downloaded.');
    } catch (err) {
      setBannerError(err instanceof Error ? err.message : 'Backup export failed.');
    } finally {
      setExporting(false);
    }
  };

  const navButtons: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'projects', label: 'Projects', icon: FolderKanban },
    { id: 'media', label: 'Media Library', icon: ImageIcon },
    { id: 'settings', label: 'Backup & Setup', icon: Database },
  ];

  return (
    <div className="min-h-screen bg-[#050606] text-[#F2F5F3]">
      {/* Responsive Top Bar */}
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#060807]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="font-display text-lg font-bold tracking-tight text-[#F2F5F3] whitespace-nowrap">
              GEN DESIGNS
            </span>
            <span className="hidden sm:inline font-mono text-[11px] text-[#2EFF66]">Admin</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={openNewProject}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#2EFF66] px-3.5 py-2 text-xs font-semibold text-[#050806] hover:bg-[#52FF83] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">ADD NEW PROJECT</span>
              <span className="sm:hidden">New</span>
            </button>
            <button
              type="button"
              onClick={onBackHome}
              title="View Public Website"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 px-3 text-xs font-medium text-[#F2F5F3] hover:border-[#2EFF66]/50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Home className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Public Site</span>
            </button>
            <button
              type="button"
              onClick={() => void logout()}
              title="Sign Out"
              aria-label="Sign Out"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-[#98A49C] hover:border-red-400/50 hover:text-red-200 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-6 px-4 pb-24 pt-6 sm:px-6 lg:grid-cols-12 lg:px-8 lg:pb-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block xl:col-span-2">
          <div className="sticky top-24 space-y-2 rounded-3xl p-4 glass-panel">
            {navButtons.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id || (tab === 'editor' && item.id === 'projects');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#2EFF66] text-[#050806]'
                      : 'text-[#98A49C] hover:bg-white/[0.05] hover:text-[#F2F5F3]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}

            <div className="mt-4 border-t border-white/[0.08] pt-4 px-2 text-[11px] text-[#98A49C]">
              <p className="truncate font-medium text-[#F2F5F3]">{user.email}</p>
              <p className="mt-0.5 font-mono text-[10px]">Verified Administrator</p>
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="lg:col-span-9 xl:col-span-10 space-y-6">
          {toast && (
            <div className="flex items-center gap-2 rounded-2xl border border-[#2EFF66]/45 bg-[#0D1A11] px-4 py-3 text-xs text-[#E4FFE9]">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2EFF66]" />
              <span>{toast}</span>
            </div>
          )}

          {bannerError && (
            <div className="flex items-start gap-2 rounded-2xl border border-red-400/35 bg-red-500/10 p-4 text-xs text-red-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span className="break-words">{bannerError}</span>
            </div>
          )}

          {/* TAB: OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-mono text-xs text-[#2EFF66]">Studio Control Center</p>
                  <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#F2F5F3]">
                    Portfolio Overview
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={openNewProject}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#2EFF66] px-5 py-2.5 text-sm font-semibold text-[#050806] hover:bg-[#52FF83] cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>+ ADD NEW PROJECT</span>
                </button>
              </div>

              {/* KPI Cards */}
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                {[
                  { label: 'Published', value: stats.published },
                  { label: 'Drafts', value: stats.drafts },
                  { label: 'Scheduled', value: stats.scheduled },
                  { label: 'Images', value: stats.images },
                  { label: 'Videos', value: stats.videos },
                ].map((kpi) => (
                  <div key={kpi.label} className="rounded-2xl p-5 glass-panel">
                    <p className="text-xs text-[#98A49C]">{kpi.label}</p>
                    <p className="mt-2 font-display text-3xl font-bold text-[#F2F5F3] tabular-nums">
                      {loadingData ? '—' : kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Recent projects */}
                <div className="rounded-3xl p-6 glass-panel lg:col-span-7">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-semibold text-[#F2F5F3]">
                      Recently Added Projects
                    </h2>
                    <button
                      type="button"
                      onClick={() => setTab('projects')}
                      className="text-xs font-medium text-[#2EFF66] hover:underline cursor-pointer"
                    >
                      Manage All
                    </button>
                  </div>
                  {projects.length === 0 ? (
                    <div className="mt-6 rounded-2xl border border-dashed border-white/15 py-12 text-center">
                      <p className="text-sm text-[#F2F5F3]">No live projects added yet</p>
                      <p className="mt-1 text-xs text-[#98A49C]">
                        Click &ldquo;+ ADD NEW PROJECT&rdquo; to publish your first design.
                      </p>
                    </div>
                  ) : (
                    <div className="mt-4 divide-y divide-white/[0.07]">
                      {projects.slice(0, 5).map((p) => (
                        <div key={p.id} className="flex items-center justify-between gap-4 py-3.5">
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="h-12 w-14 shrink-0 overflow-hidden rounded-lg bg-[#090C0A]">
                              {p.thumbnailUrl ? (
                                p.primaryMediaType === 'video' ? (
                                  <div className="flex h-full w-full items-center justify-center text-[#2EFF66]">
                                    <Film className="h-5 w-5" />
                                  </div>
                                ) : (
                                  <img
                                    src={p.thumbnailUrl}
                                    alt={p.title}
                                    className="h-full w-full object-cover"
                                  />
                                )
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-[#98A49C]">
                                  <ImageIcon className="h-4 w-4" />
                                </div>
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-[#F2F5F3]">
                                {p.title}
                              </p>
                              <p className="font-mono text-[11px] text-[#98A49C]">
                                {p.category} · {p.status}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => openEditProject(p)}
                            className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-[#F2F5F3] hover:border-[#2EFF66]/50 cursor-pointer shrink-0"
                          >
                            Edit
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Activity log */}
                <div className="rounded-3xl p-6 glass-panel lg:col-span-5">
                  <h2 className="font-display text-lg font-semibold text-[#F2F5F3]">
                    Recent Activity
                  </h2>
                  {logs.length === 0 ? (
                    <p className="mt-6 text-xs text-[#98A49C]">
                      Your publishing and upload history will appear here.
                    </p>
                  ) : (
                    <ul className="mt-4 space-y-3">
                      {logs.slice(0, 8).map((log) => (
                        <li key={log.id} className="border-b border-white/[0.06] pb-3 last:border-0">
                          <p className="text-xs font-medium text-[#F2F5F3]">
                            {ACTION_LABELS[log.action]}:{' '}
                            <span className="text-[#98A49C] font-normal">{log.targetTitle}</span>
                          </p>
                          <p className="mt-0.5 font-mono text-[10px] text-[#98A49C]">
                            {log.createdAt?.toDate
                              ? log.createdAt.toDate().toLocaleString()
                              : 'Just now'}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB: PROJECTS LIST */}
          {tab === 'projects' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#F2F5F3]">
                    Manage Projects ({filteredProjects.length})
                  </h2>
                  <p className="mt-1 text-xs text-[#98A49C]">
                    Edit, preview, feature, publish/unpublish, or permanently delete projects.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openNewProject}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#2EFF66] px-4 py-2 text-xs font-semibold text-[#050806] hover:bg-[#52FF83] cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>+ ADD NEW PROJECT</span>
                </button>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#98A49C]" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search title, category, or description..."
                    className="w-full rounded-xl border border-white/10 bg-[#080B09] py-2.5 pl-10 pr-4 text-xs text-[#F2F5F3] outline-none focus:border-[#2EFF66]"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'all' | ProjectStatus)}
                  className="rounded-xl border border-white/10 bg-[#080B09] px-3 py-2.5 text-xs text-[#F2F5F3]"
                >
                  <option value="all">All Statuses</option>
                  <option value="published">Published</option>
                  <option value="draft">Drafts</option>
                  <option value="scheduled">Scheduled</option>
                </select>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value as 'all' | ProjectCategory)}
                  className="rounded-xl border border-white/10 bg-[#080B09] px-3 py-2.5 text-xs text-[#F2F5F3]"
                >
                  <option value="all">All Categories</option>
                  {PROJECT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {filteredProjects.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-white/15 py-16 text-center">
                  <p className="text-sm font-medium text-[#F2F5F3]">No matching projects</p>
                  <button
                    type="button"
                    onClick={openNewProject}
                    className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#2EFF66] px-4 py-2 text-xs font-semibold text-[#050806] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Your First Project</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {filteredProjects.map((project) => (
                    <article
                      key={project.id}
                      className="flex flex-col overflow-hidden rounded-2xl glass-panel"
                    >
                      <div className="relative aspect-[16/9] w-full bg-[#090C0A]">
                        {project.thumbnailUrl ? (
                          project.primaryMediaType === 'video' ? (
                            <video
                              src={project.thumbnailUrl}
                              muted
                              playsInline
                              preload="metadata"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <img
                              src={project.thumbnailUrl}
                              alt={project.title}
                              className="h-full w-full object-cover"
                            />
                          )
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[#98A49C]">
                            <ImageIcon className="h-8 w-8" />
                          </div>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-5">
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                            <span className="text-[#98A49C]">
                              {project.category} · {project.mediaCount} files
                            </span>
                            <span
                              className={
                                project.status === 'published'
                                  ? 'text-[#2EFF66]'
                                  : project.status === 'scheduled'
                                    ? 'text-amber-300'
                                    : 'text-[#98A49C]'
                              }
                            >
                              {project.status === 'scheduled'
                                ? `Scheduled`
                                : project.status === 'published'
                                  ? 'Published'
                                  : 'Draft'}
                            </span>
                          </div>
                          <h3 className="mt-2 font-display text-lg font-semibold text-[#F2F5F3]">
                            {project.title}
                          </h3>
                          {project.status === 'scheduled' && project.scheduledAt?.toDate && (
                            <p className="mt-1 flex items-center gap-1 font-mono text-[10px] text-amber-200/80">
                              <CalendarClock className="h-3 w-3" />
                              <span>{project.scheduledAt.toDate().toLocaleString()}</span>
                            </p>
                          )}
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2 border-t border-white/[0.08] pt-4">
                          <button
                            type="button"
                            onClick={() => openEditProject(project)}
                            className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-[#F2F5F3] hover:border-[#2EFF66]/50 cursor-pointer"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            disabled={busyId === project.id}
                            onClick={() => void handleTogglePublish(project)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#2EFF66]/15 px-3 py-1.5 text-xs font-medium text-[#2EFF66] hover:bg-[#2EFF66]/25 cursor-pointer"
                          >
                            <span>{project.status === 'published' ? 'Unpublish' : 'Publish'}</span>
                          </button>
                          <button
                            type="button"
                            disabled={busyId === project.id}
                            onClick={() => void handleToggleFeatured(project)}
                            aria-label="Toggle featured"
                            className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1.5 text-xs text-[#F2F5F3] hover:border-[#2EFF66]/50 cursor-pointer"
                          >
                            <Star
                              className={`h-3.5 w-3.5 ${project.featured ? 'text-[#2EFF66]' : 'text-[#98A49C]'}`}
                              fill={project.featured ? '#2EFF66' : 'none'}
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(project)}
                            aria-label="Delete project"
                            className="ml-auto inline-flex items-center gap-1 rounded-lg border border-red-400/25 px-2.5 py-1.5 text-xs text-red-300 hover:bg-red-500/15 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB: PROJECT EDITOR */}
          {tab === 'editor' && (
            <ProjectEditor
              existingProject={editingProject}
              libraryItems={mediaLibrary}
              onLibraryAdded={(item) => setMediaLibrary((prev) => [item, ...prev])}
              onSaved={(savedStatus, title) => {
                void loadAll();
                notify(
                  savedStatus === 'published'
                    ? `"${title}" published live!`
                    : savedStatus === 'scheduled'
                      ? `"${title}" scheduled.`
                      : `"${title}" saved as draft.`
                );
                setTab('projects');
              }}
              onCancel={() => setTab('projects')}
              onPreview={(preview) => setPreviewData(preview)}
            />
          )}

          {/* TAB: MEDIA LIBRARY */}
          {tab === 'media' && (
            <MediaLibraryView items={mediaLibrary} onRefresh={loadAll} />
          )}

          {/* TAB: BACKUP & SETUP */}
          {tab === 'settings' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#F2F5F3]">
                  Backup &amp; System Configuration
                </h2>
                <p className="mt-1 text-xs text-[#98A49C]">
                  Export your portfolio metadata and review connected Firebase services.
                </p>
              </div>

              <div className="rounded-3xl p-6 glass-panel space-y-4">
                <h3 className="font-display text-lg font-semibold text-[#F2F5F3]">
                  Export Portfolio Backup (JSON)
                </h3>
                <p className="text-xs leading-relaxed text-[#98A49C]">
                  Download a complete snapshot of all {projects.length} projects, media metadata,
                  and {mediaLibrary.length} library entries for offline safekeeping.
                </p>
                <button
                  type="button"
                  disabled={exporting}
                  onClick={() => void handleExportBackup()}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#2EFF66] px-5 py-2.5 text-sm font-semibold text-[#050806] hover:bg-[#52FF83] disabled:opacity-60 cursor-pointer"
                >
                  {exporting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  <span>Download JSON Backup</span>
                </button>
              </div>

              <div className="rounded-3xl p-6 glass-panel space-y-3 text-xs text-[#98A49C]">
                <h3 className="font-display text-lg font-semibold text-[#F2F5F3]">
                  Connected Firebase Services &amp; Checklist
                </h3>
                <p>
                  Project ID:{' '}
                  <span className="font-mono text-[#F2F5F3]">{FIREBASE_CONFIG_META.projectId}</span>
                </p>
                <p>
                  Database ID:{' '}
                  <span className="font-mono text-[#F2F5F3]">{FIREBASE_CONFIG_META.databaseId}</span>
                </p>
                <p>
                  Storage Bucket:{' '}
                  <span className="font-mono text-[#F2F5F3]">
                    {FIREBASE_CONFIG_META.storageBucket}
                  </span>
                </p>
                <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed">
                  <li>
                    <span className="text-[#F2F5F3]">Google Sign-In:</span> Active and ready right
                    now for <span className="text-[#2EFF66]">{user.email}</span>.
                  </li>
                  <li>
                    <span className="text-[#F2F5F3]">Email/Password &amp; Password Reset:</span>{' '}
                    Enable in Firebase Console → Authentication → Sign-in method → Email/Password.
                  </li>
                  <li>
                    <span className="text-[#F2F5F3]">Direct Image/Video File Uploads:</span> Open
                    Firebase Console → Storage → Get Started, then deploy the included{' '}
                    <code className="font-mono text-[#F2F5F3]">storage.rules</code> file. Until
                    then, you can attach persistent HTTPS URLs in the editor immediately.
                  </li>
                </ul>
                <a
                  href={`https://console.firebase.google.com/project/${FIREBASE_CONFIG_META.projectId}/overview`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#2EFF66] hover:underline"
                >
                  <span>Open Firebase Console</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Admin mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-4 border-t border-white/[0.1] bg-[#060807]/95 backdrop-blur-xl lg:hidden"
      >
        {navButtons.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id || (tab === 'editor' && item.id === 'projects');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex min-h-[56px] flex-col items-center justify-center gap-1 text-[10px] font-medium cursor-pointer ${
                active ? 'text-[#2EFF66]' : 'text-[#98A49C]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label.split(' ')[0]}</span>
            </button>
          );
        })}
      </nav>

      {/* Preview Project Modal */}
      {previewData && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-[#040505]/92 p-4 backdrop-blur-xl"
          onClick={() => setPreviewData(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl p-6 sm:p-8 glass-panel"
          >
            <button
              type="button"
              onClick={() => setPreviewData(null)}
              aria-label="Close preview"
              className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#050606]/85 text-[#F2F5F3] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <p className="font-mono text-xs text-[#2EFF66]">
              Preview · {previewData.category} · {previewData.completionDate}
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#F2F5F3]">
              {previewData.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#98A49C]">
              {previewData.description || 'No description entered yet.'}
            </p>
            {previewData.media.length > 0 && (
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {previewData.media.map((m) => (
                  <div key={m.id} className="overflow-hidden rounded-2xl bg-[#050606]">
                    {m.type === 'video' ? (
                      <video
                        src={m.url}
                        controls
                        playsInline
                        preload="metadata"
                        className="aspect-video w-full object-contain"
                      />
                    ) : (
                      <img
                        src={m.url}
                        alt={m.altText || m.fileName}
                        className="aspect-[4/3] w-full object-cover"
                      />
                    )}
                    {m.caption && (
                      <p className="p-3 text-xs text-[#98A49C]">{m.caption}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setPreviewData(null)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-4 py-2 text-xs text-[#F2F5F3] cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Close Preview</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Project Confirmation Dialog */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-[130] flex items-center justify-center bg-[#040505]/90 p-4 backdrop-blur-xl"
          onClick={() => setConfirmDelete(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl p-6 glass-panel"
          >
            <h3 className="font-display text-lg font-bold text-[#F2F5F3]">
              Delete this project?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#98A49C]">
              Permanently delete <span className="text-[#F2F5F3]">{confirmDelete.title}</span> and its
              attached media entries? This action cannot be undone.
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
                disabled={busyId === confirmDelete.id}
                onClick={() => void handleConfirmDelete()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-red-500 px-4 py-2 text-xs font-semibold text-white hover:bg-red-400 cursor-pointer"
              >
                {busyId === confirmDelete.id && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Delete Permanently</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
