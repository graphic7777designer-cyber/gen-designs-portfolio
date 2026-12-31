import { ArrowUp, ArrowUpRight, Home, Mail, MessageCircle } from 'lucide-react';
import {
  BRAND_INFO,
  NAV_ITEMS,
  buildEmailUrl,
  buildWhatsAppUrl,
  type PageId,
} from '../data/siteData';

interface FooterProps {
  onNavigate: (page: PageId) => void;
  onHireMe: (presetService?: string) => void;
  onOpenFiverrNotice: () => void;
}

export function Footer({ onNavigate, onHireMe, onOpenFiverrNotice }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-20 border-t border-white/[0.08] bg-[#060807]">
      <div className="mx-auto max-w-7xl px-6 py-14 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand summary */}
          <div className="md:col-span-5">
            <a
              href="#/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('home');
              }}
              className="font-display text-2xl font-bold tracking-tight text-[#F2F5F3] hover:text-[#2EFF66] transition-colors"
            >
              {BRAND_INFO.name}
            </a>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#98A49C]">
              Graphic design studio based in {BRAND_INFO.location}, creating sharp logos, cohesive
              brand identities, vector artwork, apparel graphics, and 3D visuals for international
              clients.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onHireMe('Professional Logo Design')}
                className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-[#2EFF66] px-4 py-2 text-xs font-semibold text-[#050806] transition-colors hover:bg-[#52FF83] cursor-pointer"
              >
                Hire Me
              </button>
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-[#F2F5F3] transition-colors hover:border-[#2EFF66]/50 hover:text-[#2EFF66]"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#2EFF66]" />
                <span>WhatsApp Me</span>
              </a>
            </div>
          </div>

          {/* Site links */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-medium text-[#98A49C]">Navigation</h3>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm">
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.id === 'home' ? '#/' : `#/${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.id);
                    }}
                    className="text-[#F2F5F3]/80 transition-colors hover:text-[#2EFF66]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Real direct contact channels */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-medium text-[#98A49C]">Client Channels</h3>
            <ul className="mt-4 flex flex-col gap-3 text-sm">
              <li>
                <a
                  href={buildEmailUrl()}
                  className="inline-flex items-center gap-2 text-[#F2F5F3]/85 transition-colors hover:text-[#2EFF66] break-all"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#2EFF66]" />
                  <span>{BRAND_INFO.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[#F2F5F3]/85 transition-colors hover:text-[#2EFF66]"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-[#2EFF66]" />
                  <span>WhatsApp: {BRAND_INFO.whatsappDisplay}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </li>
              <li>
                {BRAND_INFO.fiverrProfileUrl ? (
                  <a
                    href={BRAND_INFO.fiverrProfileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#F2F5F3]/85 transition-colors hover:text-[#2EFF66]"
                  >
                    <span>Fiverr Profile</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenFiverrNotice}
                    className="inline-flex items-center gap-1.5 text-[#F2F5F3]/85 transition-colors hover:text-[#2EFF66] cursor-pointer"
                  >
                    <span>Fiverr Profile (Not Yet Linked)</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/[0.06] pt-6 text-xs text-[#98A49C] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {currentYear} {BRAND_INFO.name} · {BRAND_INFO.location} · Portfolio samples are
            replaceable placeholders.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="#/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('home');
              }}
              className="inline-flex items-center gap-1.5 text-[#F2F5F3]/80 transition-colors hover:text-[#2EFF66]"
            >
              <Home className="h-3.5 w-3.5" />
              <span>Back to Home</span>
            </a>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-1.5 text-[#F2F5F3]/80 transition-colors hover:text-[#2EFF66] cursor-pointer"
            >
              <ArrowUp className="h-3.5 w-3.5" />
              <span>Scroll to Top</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
