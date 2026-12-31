import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, MessageCircle, X } from 'lucide-react';
import { buildWhatsAppUrl, type ServiceItem } from '../data/siteData';
import { ServiceDemoVisual } from './ServiceDemoVisual';

interface ServiceDemoModalProps {
  service: ServiceItem | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onHireMe: (serviceTitle: string) => void;
}

export function ServiceDemoModal({
  service,
  onClose,
  onPrev,
  onNext,
  onHireMe,
}: ServiceDemoModalProps) {
  useEffect(() => {
    if (!service) return;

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
  }, [service, onClose, onPrev, onNext]);

  return (
    <AnimatePresence>
      {service && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-demo-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[105] flex items-center justify-center bg-[#040505]/92 p-4 backdrop-blur-xl sm:p-8"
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
              aria-label="Close service preview"
              className="absolute right-4 top-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#080B09]/85 text-[#F2F5F3] transition-colors hover:border-[#2EFF66] hover:text-[#2EFF66] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Large Visual Demo Area */}
            <div className="group relative aspect-[4/3] w-full overflow-hidden bg-[#090C0A] lg:col-span-7 lg:aspect-auto lg:min-h-[500px]">
              <ServiceDemoVisual service={service} priority />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#050606]/85 via-[#050606]/25 to-transparent p-5">
                <p className="font-mono text-[11px] text-[#F2F5F3]/90">
                  {service.demoCaption}
                </p>
              </div>
            </div>

            {/* Service Details & Direct CTAs */}
            <div className="flex flex-col justify-between overflow-y-auto p-6 sm:p-8 lg:col-span-5">
              <div>
                <div className="flex items-center gap-2 font-mono text-xs text-[#2EFF66] tabular-nums">
                  <span>Service {service.number}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#98A49C]">Concept Demo</span>
                </div>

                <h2
                  id="service-demo-title"
                  className="mt-3 font-display text-2xl font-bold tracking-tight text-[#F2F5F3] sm:text-3xl"
                >
                  {service.title}
                </h2>

                <p className="mt-4 text-sm leading-relaxed text-[#98A49C]">{service.summary}</p>

                <div className="mt-6 border-t border-white/[0.08] pt-5">
                  <p className="text-xs font-medium text-[#F2F5F3]">What You Can Expect</p>
                  <ul className="mt-3 space-y-2">
                    {service.highlights.map((point) => (
                      <li key={point} className="flex items-start gap-2.5 text-sm text-[#98A49C]">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2EFF66]" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 border-t border-white/[0.08] pt-4 text-xs text-[#98A49C]">
                  <span className="text-[#F2F5F3]">Deliverables:</span> {service.deliverables}
                </div>

                <p className="mt-5 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5 text-xs leading-relaxed text-[#98A49C]">
                  Concept demonstration artwork showcasing visual style and craft capabilities—not
                  presented as a verified past client commission.
                </p>
              </div>

              <div className="mt-7 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => onHireMe(service.title)}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#2EFF66] px-5 py-2.5 text-sm font-semibold text-[#050806] transition-colors hover:bg-[#52FF83] cursor-pointer"
                >
                  <span>Hire Me for This Service</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>

                <a
                  href={buildWhatsAppUrl(
                    `Hello GEN DESIGNS! I viewed the "${service.title}" demo on your Services page and would like to discuss a project.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-4 py-2 text-sm font-medium text-[#F2F5F3] transition-colors hover:border-[#2EFF66]/60 hover:text-[#2EFF66]"
                >
                  <MessageCircle className="h-4 w-4 text-[#2EFF66]" />
                  <span>WhatsApp Inquiry</span>
                </a>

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
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
