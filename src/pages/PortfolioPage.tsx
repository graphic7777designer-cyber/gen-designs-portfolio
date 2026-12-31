import { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Eye, Home, Info, Mail, MessageCircle } from 'lucide-react';
import {
  PORTFOLIO_ITEMS,
  buildEmailUrl,
  buildWhatsAppUrl,
  type PageId,
  type PortfolioItem,
} from '../data/siteData';
import { StudioArtwork } from '../components/StudioArtwork';

interface PortfolioPageProps {
  activeCategory: string;
  onCategoryChange: (category: string) => void;
  onSelectItem: (item: PortfolioItem, filteredList: PortfolioItem[]) => void;
  onNavigate: (page: PageId) => void;
  onHireMe: (presetService?: string) => void;
  liveItems?: PortfolioItem[];
}

export function PortfolioPage({
  activeCategory,
  onCategoryChange,
  onSelectItem,
  onNavigate,
  onHireMe,
  liveItems = [],
}: PortfolioPageProps) {
  const allItems = useMemo(() => {
    return [...liveItems, ...PORTFOLIO_ITEMS];
  }, [liveItems]);

  const categories = useMemo(() => {
    const seen = new Set<string>(['All']);
    allItems.forEach((item) => seen.add(item.category));
    return Array.from(seen);
  }, [allItems]);

  const safeCategory = categories.includes(activeCategory) ? activeCategory : 'All';

  const filteredItems = useMemo(() => {
    if (safeCategory === 'All') return allItems;
    return allItems.filter((item) => item.category === safeCategory);
  }, [allItems, safeCategory]);

  return (
    <div className="mx-auto max-w-7xl px-6 pb-16 pt-10 lg:px-8 lg:pt-14">
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className="mb-8 inline-flex items-center gap-1.5 text-xs font-medium text-[#98A49C] transition-colors hover:text-[#2EFF66] cursor-pointer"
      >
        <Home className="h-3.5 w-3.5" />
        <span>Back to Home</span>
      </button>

      {/* Editorial Header */}
      <section className="max-w-3xl">
        <p className="font-mono text-xs text-[#2EFF66]">Portfolio Gallery</p>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-[#F2F5F3] sm:text-5xl [text-wrap:balance]">
          Creative Portfolio Across Design Disciplines
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#98A49C]">
          Filter by category and click any card to explore full high-resolution images, process
          videos, tools used, and project details.
        </p>

        {/* Honest placeholder notice when sample slots are present */}
        {liveItems.length === 0 ? (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 text-xs leading-relaxed text-[#98A49C]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2EFF66]" />
            <p>
              <span className="font-medium text-[#F2F5F3]">Placeholder Gallery Notice:</span> Sample
              slots shown below demonstrate layout and presentation until live projects are
              published.
            </p>
          </div>
        ) : (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#2EFF66]/20 bg-[#2EFF66]/[0.05] p-4 text-xs leading-relaxed text-[#98A49C]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2EFF66]" />
            <p>
              Showing <span className="font-medium text-[#F2F5F3]">{liveItems.length} published</span>{' '}
              portfolio {liveItems.length === 1 ? 'project' : 'projects'} first, followed by
              replaceable sample layout slots.
            </p>
          </div>
        )}
      </section>

      {/* Interactive Category Filter Controls */}
      <div className="mt-10 flex flex-wrap items-center gap-2 rounded-2xl border border-white/[0.08] bg-[#0B0E0C]/90 p-2">
        {categories.map((category) => {
          const isActive = safeCategory === category;
          const count =
            category === 'All'
              ? allItems.length
              : allItems.filter((item) => item.category === category).length;

          return (
            <button
              key={category}
              type="button"
              onClick={() => onCategoryChange(category)}
              aria-pressed={isActive}
              className={`relative inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer sm:text-sm ${
                isActive ? 'text-[#050806]' : 'text-[#98A49C] hover:text-[#F2F5F3]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="portfolio-filter-bg"
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-0 rounded-xl bg-[#2EFF66]"
                />
              )}
              <span className="relative z-10">{category}</span>
              <span
                className={`relative z-10 font-mono text-[11px] tabular-nums ${
                  isActive ? 'text-[#050806]/75' : 'text-[#98A49C]/70'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Media-First Bento Gallery Grid */}
      <motion.div layout className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {filteredItems.map((item) => {
            const shouldSpan = safeCategory === 'All' && (item.spanWide || item.featured && item.isLive);
            return (
              <motion.button
                key={item.id}
                layout
                type="button"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => onSelectItem(item, filteredItems)}
                className={`group relative flex flex-col overflow-hidden rounded-2xl text-left glass-panel glass-panel-hover cursor-pointer ${
                  shouldSpan ? 'sm:col-span-2 lg:col-span-2' : ''
                }`}
              >
                <div
                  className={`relative w-full overflow-hidden bg-[#090C0A] ${
                    shouldSpan ? 'aspect-[16/10]' : 'aspect-[4/3]'
                  }`}
                >
                  <StudioArtwork item={item} />

                  {/* Measured contrast hover scrim */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050606]/90 via-[#050606]/25 to-transparent opacity-80 transition-opacity duration-200 group-hover:opacity-95" />

                  {/* Hover preview affordance */}
                  <div className="pointer-events-none absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#050606]/75 text-[#F2F5F3] opacity-0 backdrop-blur-md transition-all duration-200 group-hover:opacity-100 group-hover:border-[#2EFF66] group-hover:text-[#2EFF66]">
                    <Eye className="h-4 w-4" />
                  </div>
                </div>

                {/* Unboxed metadata footer */}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#98A49C]">
                      <span>{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.year}</span>
                      {item.mediaCount && item.mediaCount > 1 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{item.mediaCount} items</span>
                        </>
                      )}
                    </div>
                    <h2 className="mt-1.5 font-display text-lg font-semibold text-[#F2F5F3] transition-colors group-hover:text-[#2EFF66]">
                      {item.title}
                    </h2>
                  </div>
                  <p className="mt-2 text-xs text-[#98A49C]">{item.tools}</p>
                </div>
              </motion.button>
            );
          })}
        </AnimatePresence>
      </motion.div>

      {/* Bottom project inquiry strip */}
      <section className="mt-16 rounded-3xl border border-[#2EFF66]/20 bg-gradient-to-r from-[#0E1A11] to-[#080B09] p-8 sm:p-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#F2F5F3]">
              Ready to request a custom design?
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#98A49C]">
              Share your idea, reference style, or existing logo to receive a quote and timeline.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onHireMe('Professional Logo Design')}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#2EFF66] px-6 py-3 text-sm font-semibold text-[#050806] transition-colors hover:bg-[#52FF83] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Start a Project</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-white/15 px-5 py-3 text-sm font-medium text-[#F2F5F3] transition-colors hover:border-[#2EFF66]/50 hover:text-[#2EFF66] whitespace-nowrap shrink-0"
            >
              <MessageCircle className="h-4 w-4 text-[#2EFF66]" />
              <span>WhatsApp Me</span>
            </a>
            <a
              href={buildEmailUrl()}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-white/15 px-5 py-3 text-sm font-medium text-[#F2F5F3] transition-colors hover:border-[#2EFF66]/50 hover:text-[#2EFF66] whitespace-nowrap shrink-0"
            >
              <Mail className="h-4 w-4 text-[#2EFF66]" />
              <span>Email Me</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
