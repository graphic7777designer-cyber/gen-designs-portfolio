import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Menu, MessageCircle, X } from 'lucide-react';
import {
  BRAND_INFO,
  NAV_ITEMS,
  buildEmailUrl,
  buildWhatsAppUrl,
  type PageId,
} from '../data/siteData';

interface NavbarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  onHireMe: (presetService?: string) => void;
}

export function Navbar({ activePage, onNavigate, onHireMe }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (page: PageId) => {
    setMobileOpen(false);
    onNavigate(page);
  };

  const handleHireClick = () => {
    setMobileOpen(false);
    onHireMe('Professional Logo Design');
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-colors duration-200 ${
        scrolled
          ? 'bg-[#050606]/90 backdrop-blur-xl border-b border-white/[0.08]'
          : 'bg-[#050606]/65 backdrop-blur-md border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('home');
          }}
          className="font-display text-lg font-bold tracking-tight text-[#F2F5F3] transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2EFF66] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050606] rounded whitespace-nowrap shrink-0"
        >
          {BRAND_INFO.name}
        </a>

        {/* Zone 2: 5 single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            const href = item.id === 'home' ? '#/' : `#/${item.id}`;
            return (
              <a
                key={item.id}
                href={href}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.id);
                }}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2EFF66] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050606] rounded ${
                  isActive ? 'text-[#F2F5F3]' : 'text-[#98A49C] hover:text-[#F2F5F3]'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute -bottom-0.5 left-0 right-0 h-[2px] bg-[#2EFF66] rounded-full"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Direct WhatsApp + High-visibility Hire Me CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <a
            href={buildWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp Me on +92 323 9282921"
            title="WhatsApp Me"
            className="hidden lg:inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 px-3 text-xs font-medium text-[#F2F5F3] transition-colors hover:border-[#2EFF66]/60 hover:text-[#2EFF66] whitespace-nowrap shrink-0"
          >
            <MessageCircle className="h-3.5 w-3.5 text-[#2EFF66]" />
            <span>WhatsApp Me</span>
          </a>

          <button
            type="button"
            onClick={handleHireClick}
            className="inline-flex h-9 items-center justify-center rounded-lg bg-[#2EFF66] px-4 text-xs font-semibold text-[#050806] shadow-[0_0_24px_-6px_rgba(46,255,102,0.55)] transition-all duration-150 hover:bg-[#52FF83] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2EFF66] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050606] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Hire Me
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-[#F2F5F3] transition-colors hover:border-[#2EFF66]/40 cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Responsive mobile dropdown menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden border-b border-white/[0.08] bg-[#080B09]/98 backdrop-blur-xl px-6 pb-6 pt-3"
          >
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive = activePage === item.id;
                const href = item.id === 'home' ? '#/' : `#/${item.id}`;
                return (
                  <a
                    key={item.id}
                    href={href}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      handleLinkClick(item.id);
                    }}
                    className={`flex min-h-[44px] items-center justify-between rounded-lg px-3 text-base font-medium transition-colors ${
                      isActive
                        ? 'bg-[#2EFF66]/12 text-[#2EFF66]'
                        : 'text-[#F2F5F3]/85 hover:bg-white/[0.04]'
                    }`}
                  >
                    <span>{item.label}</span>
                  </a>
                );
              })}

              <div className="mt-3 grid grid-cols-1 gap-2 border-t border-white/[0.08] pt-3">
                <button
                  type="button"
                  onClick={handleHireClick}
                  className="flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#2EFF66] px-4 py-2.5 text-sm font-semibold text-[#050806] cursor-pointer"
                >
                  Hire Me
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={buildWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.03] px-3 text-xs font-medium text-[#F2F5F3]"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-[#2EFF66]" />
                    <span>WhatsApp Me</span>
                  </a>
                  <a
                    href={buildEmailUrl()}
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.03] px-3 text-xs font-medium text-[#F2F5F3]"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#2EFF66]" />
                    <span>Email Me</span>
                  </a>
                </div>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
