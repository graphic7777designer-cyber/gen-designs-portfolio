import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Mail, MessageCircle, User } from 'lucide-react';
import {
  BRAND_INFO,
  MARQUEE_PHRASES,
  PORTFOLIO_ITEMS,
  SERVICES,
  buildEmailUrl,
  buildWhatsAppUrl,
  type PageId,
  type PortfolioItem,
} from '../data/siteData';
import { HeroScene3D } from '../components/HeroScene3D';
import { StudioArtwork } from '../components/StudioArtwork';

interface HomePageProps {
  onNavigate: (page: PageId, presetService?: string) => void;
  onHireMe: (presetService?: string) => void;
  onOpenFiverrNotice: () => void;
  onSelectPortfolioItem: (item: PortfolioItem) => void;
  liveItems?: PortfolioItem[];
}

const HIGHLIGHTS = [
  { value: '2–3 Years', label: 'Hands-on Graphic Design Experience' },
  { value: '12 Services', label: 'Logos, Vectors, Print, Gaming & 3D' },
  { value: '13 Categories', label: 'Live & Filterable Portfolio System' },
  { value: 'Worldwide', label: 'Remote Delivery & Direct Inquiry' },
];

export function HomePage({
  onNavigate,
  onHireMe,
  onOpenFiverrNotice,
  onSelectPortfolioItem,
  liveItems = [],
}: HomePageProps) {
  const prefersReduced = useReducedMotion();
  const [profileImgError, setProfileImgError] = useState(false);

  const featuredLive = liveItems.filter((item) => item.featured);
  const featuredPortfolio = (
    featuredLive.length > 0
      ? [
          ...featuredLive,
          ...liveItems.filter((i) => !i.featured),
          ...PORTFOLIO_ITEMS.filter((i) => i.featured),
        ]
      : [...liveItems, ...PORTFOLIO_ITEMS.filter((item) => item.featured)]
  ).slice(0, 3);
  const featuredServices = SERVICES.slice(0, 3);

  return (
    <div className="relative overflow-x-clip">
      {/* Subtle hero radial neon glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 h-[520px] w-[720px] -translate-x-1/2 rounded-full opacity-25 blur-[130px]"
        style={{ background: 'radial-gradient(circle, #2EFF66 0%, transparent 70%)' }}
      />

      {/* 1. Split-Screen Hero */}
      <section className="mx-auto max-w-7xl px-6 pb-12 pt-10 lg:px-8 lg:pb-16 lg:pt-14">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left column: Headline, Intro, CTAs */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-center lg:col-span-6"
          >
            <p className="font-mono text-xs text-[#98A49C] tracking-wide">
              {BRAND_INFO.name} · {BRAND_INFO.location} · International Remote
            </p>

            <h1 className="mt-5 font-display text-[clamp(2.5rem,5vw,4.25rem)] font-bold leading-[1.04] tracking-[-0.03em] text-[#F2F5F3] [text-wrap:balance]">
              Creative Design.{' '}
              <span className="bg-gradient-to-r from-[#2EFF66] via-[#7DFF9E] to-[#E5FBE9] bg-clip-text text-transparent">
                Powerful Identity.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#98A49C] sm:text-lg">
              Welcome to <span className="font-medium text-[#F2F5F3]">{BRAND_INFO.name}</span> —
              the studio of a graphic designer with {BRAND_INFO.experience.toLowerCase()} of
              experience crafting precision logos, cohesive brand systems, vector art, apparel
              graphics, and 3D visuals for ambitious brands worldwide.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('portfolio')}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-[#2EFF66] px-6 py-3 text-sm font-semibold text-[#050806] transition-all duration-150 hover:bg-[#52FF83] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2EFF66] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050606] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Explore My Work</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.03] px-6 py-3 text-sm font-medium text-[#F2F5F3] backdrop-blur-md transition-colors duration-150 hover:border-[#2EFF66]/50 hover:text-[#2EFF66] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2EFF66] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050606] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Contact Me</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>

            {/* Direct WhatsApp & Email instant actions */}
            <div className="mt-5 flex flex-wrap items-center gap-5 text-xs font-medium text-[#98A49C]">
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#F2F5F3]/90 transition-colors hover:text-[#2EFF66] whitespace-nowrap shrink-0"
              >
                <MessageCircle className="h-4 w-4 text-[#2EFF66]" />
                <span>WhatsApp Me</span>
              </a>
              <a
                href={buildEmailUrl()}
                className="inline-flex items-center gap-1.5 text-[#F2F5F3]/90 transition-colors hover:text-[#2EFF66] whitespace-nowrap shrink-0"
              >
                <Mail className="h-4 w-4 text-[#2EFF66]" />
                <span>Email Me</span>
              </a>
              {BRAND_INFO.fiverrProfileUrl ? (
                <a
                  href={BRAND_INFO.fiverrProfileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#F2F5F3]/90 transition-colors hover:text-[#2EFF66] whitespace-nowrap shrink-0"
                >
                  <span>Fiverr Profile</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={onOpenFiverrNotice}
                  className="inline-flex items-center gap-1 text-[#F2F5F3]/90 transition-colors hover:text-[#2EFF66] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Fiverr Profile</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </motion.div>

          {/* Right column: Interactive 3D Sculpture */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <HeroScene3D className="h-full min-h-[360px] lg:min-h-[500px]" />
          </motion.div>
        </div>

        {/* Full-width Highlights Strip directly below Hero */}
        <div className="mt-10 grid grid-cols-2 gap-4 border-t border-white/[0.08] pt-8 sm:grid-cols-4 sm:gap-6 lg:mt-14">
          {HIGHLIGHTS.map((stat) => (
            <div key={stat.label} className="space-y-1">
              <p className="font-display text-2xl font-bold tracking-tight text-[#F2F5F3] tabular-nums sm:text-3xl">
                {stat.value}
              </p>
              <p className="text-xs leading-snug text-[#98A49C] sm:text-sm">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Subtle kinetic marquee section divider */}
      <div
        aria-hidden="true"
        className="overflow-hidden border-y border-white/[0.07] bg-[#080B09]/90 py-4"
      >
        <div className="animate-marquee flex items-center gap-8 text-sm font-medium text-[#98A49C]">
          {[...MARQUEE_PHRASES, ...MARQUEE_PHRASES].map((phrase, idx) => (
            <span key={`${phrase}-${idx}`} className="flex items-center gap-8 whitespace-nowrap">
              <span>{phrase}</span>
              <span className="h-1 w-1 rounded-full bg-[#2EFF66]/65" />
            </span>
          ))}
        </div>
      </div>

      {/* 2. Featured Disciplines Preview */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs text-[#2EFF66]">Core Specialties</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F2F5F3] sm:text-4xl [text-wrap:balance]">
              Built for Digital Screens &amp; Physical Print
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('services')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F2F5F3] transition-colors hover:text-[#2EFF66] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>See My Services</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {featuredServices.map((service) => (
            <article
              key={service.id}
              className="group flex flex-col justify-between rounded-2xl p-7 glass-panel glass-panel-hover gloss-sheen"
            >
              <div>
                <span className="font-mono text-xs text-[#2EFF66] tabular-nums">
                  {service.number}.
                </span>
                <h3 className="mt-4 font-display text-xl font-semibold tracking-tight text-[#F2F5F3]">
                  {service.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#98A49C]">{service.summary}</p>
              </div>
              <div className="mt-7 space-y-4 border-t border-white/[0.07] pt-4">
                <p className="text-xs text-[#98A49C]">{service.deliverables}</p>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onHireMe(service.title)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#2EFF66] transition-opacity hover:opacity-80 cursor-pointer"
                  >
                    <span>Get a Quote</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                  <a
                    href={buildWhatsAppUrl(
                      `Hello GEN DESIGNS! I am interested in your "${service.title}" service.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#F2F5F3]/80 transition-colors hover:text-[#2EFF66]"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-[#2EFF66]" />
                    <span>WhatsApp Me</span>
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 3. Selected Portfolio Sample Preview */}
      <section className="mx-auto max-w-7xl px-6 py-10 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs text-[#2EFF66]">Selected Sample Slots</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F2F5F3] sm:text-4xl [text-wrap:balance]">
              Replaceable Showcase Gallery
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#98A49C]">
              Preview items below are replaceable concept placeholders until final client artwork
              is added.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('portfolio')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F2F5F3] transition-colors hover:text-[#2EFF66] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>View All Projects</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-12">
          {featuredPortfolio.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectPortfolioItem(item)}
              className={`group relative overflow-hidden rounded-2xl text-left glass-panel glass-panel-hover cursor-pointer ${
                idx === 0 ? 'md:col-span-6' : 'md:col-span-3'
              }`}
            >
              <div
                className={`relative w-full overflow-hidden ${
                  idx === 0 ? 'aspect-[4/3]' : 'aspect-[4/3] md:aspect-[3/4]'
                }`}
              >
                <StudioArtwork item={item} />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050606]/90 via-[#050606]/30 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <p className="font-mono text-[11px] text-[#98A49C]">
                    {item.category} · {item.year}
                  </p>
                  <h3 className="mt-1 font-display text-lg font-semibold text-[#F2F5F3] group-hover:text-[#2EFF66] transition-colors">
                    {item.title}
                  </h3>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4. Studio Profile Preview Split (User's Real Portrait) */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 rounded-3xl p-6 sm:p-10 lg:grid-cols-12 lg:gap-12 glass-panel gloss-sheen">
          <div className="lg:col-span-5">
            <div className="relative mx-auto aspect-square w-full max-w-[420px] overflow-hidden rounded-2xl border border-[#2EFF66]/30 bg-[#060907] shadow-[0_24px_60px_-20px_rgba(46,255,102,0.22)]">
              {!profileImgError ? (
                <img
                  src={BRAND_INFO.profileImage}
                  alt="GEN DESIGNS founder and graphic designer portrait"
                  loading="lazy"
                  onError={() => setProfileImgError(true)}
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
                  <User className="h-12 w-12 text-[#2EFF66]/60" strokeWidth={1.3} />
                  <p className="text-sm font-medium text-[#F2F5F3]">{BRAND_INFO.name}</p>
                </div>
              )}
            </div>
            <p className="mt-3 text-center font-mono text-[11px] text-[#98A49C]">
              {BRAND_INFO.name} · Founder &amp; Graphic Designer · {BRAND_INFO.location}
            </p>
          </div>

          <div className="lg:col-span-7">
            <p className="font-mono text-xs text-[#2EFF66]">Behind GEN DESIGNS</p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F2F5F3] sm:text-4xl [text-wrap:balance]">
              Design Discipline Focused on Real Brand Growth
            </h2>
            <p className="mt-5 text-base leading-relaxed text-[#98A49C]">
              Based in {BRAND_INFO.location} and working with international clients, I combine
              strong vector fundamentals in Adobe Illustrator and CorelDRAW with high-impact
              Photoshop editing, Canva systems, and dimensional 3D staging.
            </p>
            <p className="mt-4 text-base leading-relaxed text-[#98A49C]">
              Every project is delivered cleanly—organized layers, scalable source vectors, accurate
              print separations, and clear communication from initial brief to final export.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/15 px-5 py-2.5 text-sm font-medium text-[#F2F5F3] transition-colors hover:border-[#2EFF66]/50 hover:text-[#2EFF66] cursor-pointer"
              >
                <span>About Me</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('portfolio')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-white/[0.06] px-5 py-2.5 text-sm font-medium text-[#F2F5F3] transition-colors hover:bg-white/[0.12] cursor-pointer"
              >
                <span>View Portfolio</span>
              </button>
              <button
                type="button"
                onClick={() => onHireMe('Brand Identity Design')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2EFF66] px-5 py-2.5 text-sm font-semibold text-[#050806] transition-colors hover:bg-[#52FF83] cursor-pointer"
              >
                <span>Start a Project</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Bottom Conversion Call-to-Action */}
      <section className="mx-auto max-w-7xl px-6 pb-8 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-[#2EFF66]/25 bg-gradient-to-br from-[#0F1B12] via-[#090D0A] to-[#060807] px-6 py-14 text-center sm:px-12 lg:py-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-[#2EFF66]/18 blur-[100px]"
          />
          <p className="relative font-mono text-xs text-[#2EFF66]">Start a Project</p>
          <h2 className="relative mx-auto mt-3 max-w-2xl font-display text-3xl font-bold tracking-tight text-[#F2F5F3] sm:text-5xl [text-wrap:balance]">
            Ready to Give Your Brand a Sharper Visual Identity?
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#98A49C] sm:text-base">
            Available for custom logo systems, vector tracing, apparel graphics, Photoshop
            retouching, and 3D design projects via direct WhatsApp, Email, or inquiry form.
          </p>
          <div className="relative mt-9 flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={() => onHireMe('Professional Logo Design')}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-[#2EFF66] px-7 py-3 text-sm font-semibold text-[#050806] transition-all hover:bg-[#52FF83] cursor-pointer"
            >
              <span>Let&apos;s Work Together</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/[0.04] px-6 py-3 text-sm font-medium text-[#F2F5F3] transition-colors hover:border-[#2EFF66]/60 hover:text-[#2EFF66]"
            >
              <MessageCircle className="h-4 w-4 text-[#2EFF66]" />
              <span>WhatsApp Me</span>
            </a>
            <a
              href={buildEmailUrl()}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/[0.04] px-6 py-3 text-sm font-medium text-[#F2F5F3] transition-colors hover:border-[#2EFF66]/60 hover:text-[#2EFF66]"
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
