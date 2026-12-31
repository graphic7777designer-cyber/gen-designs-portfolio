import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { ArrowRight, Home } from 'lucide-react';
import {
  PORTFOLIO_ITEMS,
  type PageId,
  type PortfolioItem,
} from './data/siteData';
import { fetchPublicPublishedProjects } from './lib/portfolioService';
import type { ProjectRecord } from './lib/portfolioTypes';
import { FirebaseAuthProvider } from './components/FirebaseAuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { SeoManager } from './components/SeoManager';
import { PageTransition } from './components/PageTransition';
import { PortfolioLightbox } from './components/PortfolioLightbox';
import { FiverrModal } from './components/FiverrModal';
import { ScrollToTopButton } from './components/ScrollToTopButton';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServicesPage } from './pages/ServicesPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { ContactPage } from './pages/ContactPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

const VALID_PAGES: PageId[] = ['home', 'about', 'services', 'portfolio', 'contact'];

function getAppBasePath(): string {
  const withoutTrailing = window.location.pathname.replace(/\/+$/, '');
  const withoutIndex = withoutTrailing.replace(/\/index\.html$/i, '');
  const withoutAdmin = withoutIndex.replace(/\/admin$/i, '');
  if (!withoutAdmin || withoutAdmin === '/') return '/';
  return `${withoutAdmin}/`;
}

function isAdminPath(): boolean {
  const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  const hash = window.location.hash.replace(/^#\/?/, '').split('?')[0].toLowerCase().trim();
  return path === '/admin' || path.endsWith('/admin') || hash === 'admin';
}

function readRouteFromLocation(): { page: PageId; isAdmin: boolean; notFound: boolean } {
  if (isAdminPath()) {
    return { page: 'home', isAdmin: true, notFound: false };
  }
  const raw = window.location.hash.replace(/^#\/?/, '').split('?')[0].toLowerCase().trim();
  if (!raw || raw === 'home') return { page: 'home', isAdmin: false, notFound: false };
  if (VALID_PAGES.includes(raw as PageId)) {
    return { page: raw as PageId, isAdmin: false, notFound: false };
  }
  return { page: 'home', isAdmin: false, notFound: true };
}

function mapProjectToPortfolioItem(project: ProjectRecord): PortfolioItem {
  return {
    id: `live_${project.id}`,
    firestoreProjectId: project.id,
    isLive: true,
    title: project.title,
    category: project.category,
    tools:
      project.softwareUsed && project.softwareUsed.length > 0
        ? project.softwareUsed.join(' · ')
        : 'GEN DESIGNS Studio',
    year: project.completionDate || 'Published',
    description: project.description || '',
    deliverables: project.tags?.join(' · ') || 'Custom Design Package',
    imageUrl: project.primaryMediaType === 'video' ? undefined : project.thumbnailUrl,
    videoUrl: project.primaryMediaType === 'video' ? project.thumbnailUrl : undefined,
    primaryMediaType: project.primaryMediaType,
    mediaCount: project.mediaCount,
    tags: project.tags,
    featured: project.featured,
  };
}

function mapCategoryToService(category: string): string {
  const map: Record<string, string> = {
    Logos: 'Professional Logo Design',
    'Logo Design': 'Professional Logo Design',
    'Vector Art': 'Vector Tracing and Illustration',
    Illustrator: 'Adobe Illustrator Design',
    CorelDRAW: 'CorelDRAW Design',
    Apparel: 'T-Shirt and Apparel Design',
    'T-Shirt Design': 'T-Shirt and Apparel Design',
    'Apparel Design': 'T-Shirt and Apparel Design',
    Branding: 'Brand Identity Design',
    'Brand Identity': 'Brand Identity Design',
    Photoshop: 'Adobe Photoshop Editing',
    'AI Image Design': 'AI Image Design',
    '3D Design': '3D Graphic Design',
  };
  return map[category] || 'Custom Multi-Service Package';
}

function AppContent() {
  const initialRoute = readRouteFromLocation();
  const [activePage, setActivePage] = useState<PageId>(initialRoute.page);
  const [adminMode, setAdminMode] = useState<boolean>(initialRoute.isAdmin);
  const [routeNotFound, setRouteNotFound] = useState<boolean>(initialRoute.notFound);
  const [presetService, setPresetService] = useState<string | undefined>(undefined);
  const [portfolioCategory, setPortfolioCategory] = useState<string>('All');
  const [livePortfolioItems, setLivePortfolioItems] = useState<PortfolioItem[]>([]);
  const [lightboxList, setLightboxList] = useState<PortfolioItem[]>(PORTFOLIO_ITEMS);
  const [selectedItem, setSelectedItem] = useState<PortfolioItem | null>(null);
  const [fiverrModalOpen, setFiverrModalOpen] = useState(false);

  const loadLiveProjects = useCallback(async () => {
    try {
      const records = await fetchPublicPublishedProjects();
      setLivePortfolioItems(records.map(mapProjectToPortfolioItem));
    } catch {
      // Keep public site graceful if Firestore is offline or empty
    }
  }, []);

  useEffect(() => {
    void loadLiveProjects();
  }, [loadLiveProjects]);

  useEffect(() => {
    const syncRoute = () => {
      const next = readRouteFromLocation();
      setAdminMode(next.isAdmin);
      setActivePage(next.page);
      setRouteNotFound(next.notFound);
      window.scrollTo({ top: 0, behavior: 'auto' });
      if (!next.isAdmin) {
        void loadLiveProjects();
      }
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, [loadLiveProjects]);

  const handleNavigate = useCallback((page: PageId, nextService?: string) => {
    if (nextService) setPresetService(nextService);
    setAdminMode(false);
    setRouteNotFound(false);
    setActivePage(page);
    const targetHash = page === 'home' ? '#/' : `#/${page}`;
    const basePath = getAppBasePath();
    if (window.location.pathname !== basePath) {
      window.history.pushState(null, '', `${basePath}${targetHash}`);
    } else if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleBackHomeFromAdmin = useCallback(() => {
    setAdminMode(false);
    setRouteNotFound(false);
    setActivePage('home');
    const basePath = getAppBasePath();
    window.history.pushState(null, '', `${basePath}#/`);
    window.scrollTo({ top: 0, behavior: 'auto' });
    void loadLiveProjects();
  }, [loadLiveProjects]);

  const handleHireMe = useCallback((nextService?: string) => {
    setPresetService(nextService || 'Professional Logo Design');
    setAdminMode(false);
    setRouteNotFound(false);
    setActivePage('contact');
    const targetHash = '#/contact';
    const basePath = getAppBasePath();
    if (window.location.pathname !== basePath) {
      window.history.pushState(null, '', `${basePath}${targetHash}`);
    } else if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    window.setTimeout(() => {
      const el = document.getElementById('contact-form');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 280);
  }, []);

  const handleOpenLightbox = useCallback(
    (item: PortfolioItem, list: PortfolioItem[]) => {
      setLightboxList(list.length > 0 ? list : [...livePortfolioItems, ...PORTFOLIO_ITEMS]);
      setSelectedItem(item);
    },
    [livePortfolioItems]
  );

  const handlePrevLightbox = useCallback(() => {
    if (!selectedItem || lightboxList.length === 0) return;
    const idx = lightboxList.findIndex((i) => i.id === selectedItem.id);
    const prevIdx = (idx - 1 + lightboxList.length) % lightboxList.length;
    setSelectedItem(lightboxList[prevIdx]);
  }, [selectedItem, lightboxList]);

  const handleNextLightbox = useCallback(() => {
    if (!selectedItem || lightboxList.length === 0) return;
    const idx = lightboxList.findIndex((i) => i.id === selectedItem.id);
    const nextIdx = (idx + 1) % lightboxList.length;
    setSelectedItem(lightboxList[nextIdx]);
  }, [selectedItem, lightboxList]);

  const handleRequestSimilar = useCallback(
    (item: PortfolioItem) => {
      setSelectedItem(null);
      handleHireMe(mapCategoryToService(item.category));
    },
    [handleHireMe]
  );

  // Completely private /admin experience — zero public nav/footer or leaks
  if (adminMode) {
    return <AdminDashboardPage onBackHome={handleBackHomeFromAdmin} />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#050606] text-[#F2F5F3]">
      <SeoManager activePage={activePage} />
      <Navbar activePage={activePage} onNavigate={handleNavigate} onHireMe={handleHireMe} />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          {routeNotFound ? (
            <PageTransition key="not-found" pageKey="not-found">
              <section className="mx-auto flex max-w-2xl flex-col items-center justify-center px-6 py-28 text-center">
                <p className="font-mono text-xs text-[#2EFF66]">404 · Page Not Found</p>
                <h1 className="mt-3 font-display text-4xl font-bold text-[#F2F5F3]">
                  This page doesn&apos;t exist.
                </h1>
                <p className="mt-4 text-sm leading-relaxed text-[#98A49C]">
                  The link you followed isn&apos;t a valid route on GEN DESIGNS. Return home or
                  browse the portfolio gallery.
                </p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleNavigate('home')}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2EFF66] px-5 py-2.5 text-sm font-semibold text-[#050806] hover:bg-[#52FF83] cursor-pointer"
                  >
                    <Home className="h-4 w-4" />
                    <span>Back to Home</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavigate('portfolio')}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/15 px-5 py-2.5 text-sm font-medium text-[#F2F5F3] hover:border-[#2EFF66]/50 cursor-pointer"
                  >
                    <span>Explore My Work</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </section>
            </PageTransition>
          ) : (
            <PageTransition key={activePage} pageKey={activePage}>
              {activePage === 'home' && (
                <HomePage
                  onNavigate={handleNavigate}
                  onHireMe={handleHireMe}
                  onOpenFiverrNotice={() => setFiverrModalOpen(true)}
                  onSelectPortfolioItem={(item) =>
                    handleOpenLightbox(item, [...livePortfolioItems, ...PORTFOLIO_ITEMS])
                  }
                  liveItems={livePortfolioItems}
                />
              )}
              {activePage === 'about' && (
                <AboutPage onNavigate={handleNavigate} onHireMe={handleHireMe} />
              )}
              {activePage === 'services' && (
                <ServicesPage onNavigate={handleNavigate} onHireMe={handleHireMe} />
              )}
              {activePage === 'portfolio' && (
                <PortfolioPage
                  activeCategory={portfolioCategory}
                  onCategoryChange={setPortfolioCategory}
                  onSelectItem={handleOpenLightbox}
                  onNavigate={handleNavigate}
                  onHireMe={handleHireMe}
                  liveItems={livePortfolioItems}
                />
              )}
              {activePage === 'contact' && (
                <ContactPage
                  presetService={presetService}
                  onNavigate={handleNavigate}
                  onOpenFiverrNotice={() => setFiverrModalOpen(true)}
                />
              )}
            </PageTransition>
          )}
        </AnimatePresence>
      </main>

      <Footer
        onNavigate={handleNavigate}
        onHireMe={handleHireMe}
        onOpenFiverrNotice={() => setFiverrModalOpen(true)}
      />

      <PortfolioLightbox
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
        onPrev={handlePrevLightbox}
        onNext={handleNextLightbox}
        onRequestSimilar={handleRequestSimilar}
      />

      <FiverrModal open={fiverrModalOpen} onClose={() => setFiverrModalOpen(false)} />

      <ScrollToTopButton />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <FirebaseAuthProvider>
          <AppContent />
        </FirebaseAuthProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
