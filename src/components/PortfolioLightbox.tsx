import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Film, Loader2, Mail, MessageCircle, X } from 'lucide-react';
import { buildEmailUrl, buildWhatsAppUrl, type PortfolioItem } from '../data/siteData';
import { fetchProjectMedia } from '../lib/portfolioService';
import type { ProjectMediaRecord } from '../lib/portfolioTypes';
import { StudioArtwork } from './StudioArtwork';

interface PortfolioLightboxProps {
  item: PortfolioItem | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onRequestSimilar: (item: PortfolioItem) => void;
}

export function PortfolioLightbox({
  item,
  onClose,
  onPrev,
  onNext,
  onRequestSimilar,
}: PortfolioLightboxProps) {
  const [mediaList, setMediaList] = useState<ProjectMediaRecord[]>([]);
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [loadingMedia, setLoadingMedia] = useState(false);

  useEffect(() => {
    setActiveMediaIndex(0);
    setMediaList([]);
    if (!item?.isLive || !item.firestoreProjectId) return;

    let active = true;
    setLoadingMedia(true);
    fetchProjectMedia(item.firestoreProjectId)
      .then((records) => {
        if (!active) return;
        setMediaList(records);
      })
      .catch(() => {
        if (active) setMediaList([]);
      })
      .finally(() => {
        if (active) setLoadingMedia(false);
      });
    return () => {
      active = false;
    };
  }, [item]);

  useEffect(() => {
    if (!item) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [item, onClose, onPrev, onNext]);

  const activeMedia = mediaList[activeMediaIndex] || null;

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={item.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#040505]/92 p-4 backdrop-blur-xl sm:p-8"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-3xl glass-panel lg:grid-cols-12 max-h-[92vh]"
          >
            {/* Close button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="absolute right-4 top-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#080B09]/85 text-[#F2F5F3] transition-colors hover:border-[#2EFF66] hover:text-[#2EFF66] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Media preview (supports multi-image and video playback with controls) */}
            <div className="flex flex-col bg-[#090C0A] lg:col-span-7">
              <div className="relative aspect-[4/3] w-full flex-1 bg-[#050606] lg:min-h-[420px]">
                {loadingMedia ? (
                  <div className="flex h-full w-full items-center justify-center text-[#98A49C]">
                    <Loader2 className="h-6 w-6 animate-spin text-[#2EFF66]" />
                  </div>
                ) : activeMedia ? (
                  activeMedia.type === 'video' ? (
                    <video
                      key={activeMedia.url}
                      src={activeMedia.url}
                      controls
                      playsInline
                      preload="metadata"
                      className="h-full w-full object-contain bg-[#050606]"
                    />
                  ) : (
                    <img
                      src={activeMedia.url}
                      alt={activeMedia.altText || item.title}
                      className="h-full w-full object-contain bg-[#050606]"
                    />
                  )
                ) : item.primaryMediaType === 'video' && (item.videoUrl || item.imageUrl) ? (
                  <video
                    src={item.videoUrl || item.imageUrl}
                    controls
                    playsInline
                    preload="metadata"
                    className="h-full w-full object-contain bg-[#050606]"
                  />
                ) : (
                  <StudioArtwork item={item} priority />
                )}
              </div>

              {/* Multi-media thumbnail switcher */}
              {mediaList.length > 1 && (
                <div className="flex gap-2 overflow-x-auto border-t border-white/[0.08] bg-[#070A08] p-3">
                  {mediaList.map((m, idx) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setActiveMediaIndex(idx)}
                      className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border transition-colors cursor-pointer ${
                        idx === activeMediaIndex
                          ? 'border-[#2EFF66]'
                          : 'border-white/10 opacity-70 hover:opacity-100'
                      }`}
                    >
                      {m.type === 'video' ? (
                        <div className="flex h-full w-full items-center justify-center bg-[#0B0F0C] text-[#2EFF66]">
                          <Film className="h-4 w-4" />
                        </div>
                      ) : (
                        <img
                          src={m.url}
                          alt={m.altText || m.fileName}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </button>
                  ))}
                </div>
              )}
              {activeMedia?.caption && (
                <p className="border-t border-white/[0.06] px-5 py-2.5 text-xs text-[#98A49C]">
                  {activeMedia.caption}
                </p>
              )}
            </div>

            {/* Project details */}
            <div className="flex flex-col justify-between overflow-y-auto p-6 sm:p-8 lg:col-span-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#98A49C] font-mono">
                  <span>{item.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.year}</span>
                </div>

                <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#F2F5F3] sm:text-3xl">
                  {item.title}
                </h2>

                <p className="mt-4 text-sm leading-relaxed text-[#98A49C] whitespace-pre-wrap">
                  {item.description}
                </p>

                <div className="mt-6 space-y-4 border-t border-white/[0.08] pt-5 text-sm">
                  <div>
                    <p className="text-xs text-[#98A49C]">Tools / Software</p>
                    <p className="mt-1 text-[#F2F5F3]">{item.tools}</p>
                  </div>
                  {item.tags && item.tags.length > 0 && (
                    <div>
                      <p className="text-xs text-[#98A49C]">Tags</p>
                      <p className="mt-1 text-xs text-[#F2F5F3]/85">
                        {item.tags.join(' · ')}
                      </p>
                    </div>
                  )}
                  {!item.isLive && (
                    <div>
                      <p className="text-xs text-[#98A49C]">Typical Deliverables</p>
                      <p className="mt-1 text-[#F2F5F3]">{item.deliverables}</p>
                    </div>
                  )}
                </div>

                {!item.isLive && (
                  <p className="mt-5 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5 text-xs leading-relaxed text-[#98A49C]">
                    Replaceable concept placeholder demonstrating gallery presentation. Not claimed
                    as completed client work.
                  </p>
                )}
              </div>

              <div className="mt-7 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => onRequestSimilar(item)}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#2EFF66] px-5 py-2.5 text-sm font-semibold text-[#050806] transition-colors hover:bg-[#52FF83] cursor-pointer"
                >
                  <span>Start a Project Like This</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={buildWhatsAppUrl(
                      `Hello GEN DESIGNS! I viewed "${item.title}" (${item.category}) on your portfolio and would like to discuss a similar design.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-white/15 px-3 text-xs font-medium text-[#F2F5F3] transition-colors hover:border-[#2EFF66]/50 hover:text-[#2EFF66]"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-[#2EFF66]" />
                    <span>WhatsApp Me</span>
                  </a>
                  <a
                    href={buildEmailUrl(
                      `Project Inquiry: ${item.category} — GEN DESIGNS`,
                      `Hello GEN DESIGNS,\n\nI viewed "${item.title}" (${item.category}) on your portfolio and would like to discuss a similar project.`
                    )}
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-white/15 px-3 text-xs font-medium text-[#F2F5F3] transition-colors hover:border-[#2EFF66]/50 hover:text-[#2EFF66]"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#2EFF66]" />
                    <span>Email Me</span>
                  </a>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={onPrev}
                    className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-xs font-medium text-[#F2F5F3] transition-colors hover:border-[#2EFF66]/45 cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    onClick={onNext}
                    className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-xs font-medium text-[#F2F5F3] transition-colors hover:border-[#2EFF66]/45 cursor-pointer"
                  >
                    <span>Next</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="mt-1 inline-flex min-h-[36px] items-center justify-center text-xs font-medium text-[#98A49C] transition-colors hover:text-[#F2F5F3] cursor-pointer"
                >
                  Return to Portfolio Gallery
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
