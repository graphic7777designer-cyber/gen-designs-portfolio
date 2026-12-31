import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, Mail, MessageCircle, X } from 'lucide-react';
import { BRAND_INFO, buildEmailUrl, buildWhatsAppUrl } from '../data/siteData';

interface FiverrModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Displays an honest notice whenever the Fiverr profile URL has not yet been
 * configured in src/data/siteData.ts, preventing dead or fabricated links while
 * giving visitors immediate working WhatsApp and Email options.
 */
export function FiverrModal({ open, onClose }: FiverrModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="fiverr-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-[#040505]/85 p-4 backdrop-blur-xl"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-3xl p-6 sm:p-8 glass-panel gloss-sheen"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Fiverr notice"
              className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#080B09]/80 text-[#F2F5F3] transition-colors hover:border-[#2EFF66] hover:text-[#2EFF66] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#2EFF66]/35 bg-[#2EFF66]/12">
              <AlertCircle className="h-6 w-6 text-[#2EFF66]" />
            </div>

            <h2
              id="fiverr-modal-title"
              className="mt-5 font-display text-2xl font-bold tracking-tight text-[#F2F5F3]"
            >
              Fiverr Profile Link Coming Soon
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-[#98A49C]">
              The live Fiverr profile URL for <span className="font-medium text-[#F2F5F3]">{BRAND_INFO.name}</span> is
              currently an editable placeholder and is not yet connected. To avoid broken or fake
              links, please reach out directly via WhatsApp or Email for an instant quote.
            </p>

            <p className="mt-3 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2.5 font-mono text-[11px] text-[#98A49C]">
              Config: set <span className="text-[#F2F5F3]">fiverrProfileUrl</span> in{' '}
              <span className="text-[#2EFF66]">src/data/siteData.ts</span>
            </p>

            <div className="mt-6 flex flex-col gap-3">
              <a
                href={buildWhatsAppUrl(
                  'Hello GEN DESIGNS! I tried accessing your Fiverr profile on your website and would like to discuss a graphic design project.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#2EFF66] px-5 py-2.5 text-sm font-semibold text-[#050806] transition-colors hover:bg-[#52FF83]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp Me</span>
              </a>
              <a
                href={buildEmailUrl()}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-[#F2F5F3] transition-colors hover:border-[#2EFF66]/50 hover:text-[#2EFF66]"
              >
                <Mail className="h-4 w-4" />
                <span>Email Me</span>
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
