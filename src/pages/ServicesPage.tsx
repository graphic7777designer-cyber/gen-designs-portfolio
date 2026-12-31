import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Box,
  Compass,
  Eye,
  Gamepad2,
  Hexagon,
  Home,
  Image as ImageIcon,
  Info,
  Layers,
  Mail,
  MessageCircle,
  Palette,
  PenTool,
  Ruler,
  Share2,
  Shirt,
  Sparkles,
} from 'lucide-react';
import {
  PROCESS_STEPS,
  SERVICES,
  buildEmailUrl,
  buildWhatsAppUrl,
  type PageId,
  type ServiceItem,
} from '../data/siteData';
import { ServiceDemoVisual } from '../components/ServiceDemoVisual';
import { ServiceDemoModal } from '../components/ServiceDemoModal';

interface ServicesPageProps {
  onNavigate: (page: PageId, presetService?: string) => void;
  onHireMe: (presetService?: string) => void;
}

function ServiceIcon({ iconKey }: { iconKey: ServiceItem['iconKey'] }) {
  const cls = 'h-4 w-4 text-[#2EFF66]';
  switch (iconKey) {
    case 'hexagon':
      return <Hexagon className={cls} strokeWidth={1.8} />;
    case 'layers':
      return <Layers className={cls} strokeWidth={1.8} />;
    case 'pen':
      return <PenTool className={cls} strokeWidth={1.8} />;
    case 'shirt':
      return <Shirt className={cls} strokeWidth={1.8} />;
    case 'image':
      return <ImageIcon className={cls} strokeWidth={1.8} />;
    case 'bezier':
      return <Compass className={cls} strokeWidth={1.8} />;
    case 'ruler':
      return <Ruler className={cls} strokeWidth={1.8} />;
    case 'wand':
      return <Sparkles className={cls} strokeWidth={1.8} />;
    case 'box':
      return <Box className={cls} strokeWidth={1.8} />;
    case 'gamepad':
      return <Gamepad2 className={cls} strokeWidth={1.8} />;
    case 'share':
      return <Share2 className={cls} strokeWidth={1.8} />;
    case 'palette':
      return <Palette className={cls} strokeWidth={1.8} />;
  }
}

export function ServicesPage({ onNavigate, onHireMe }: ServicesPageProps) {
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);

  const handlePrev = () => {
    if (!selectedService) return;
    const idx = SERVICES.findIndex((s) => s.id === selectedService.id);
    const prevIdx = (idx - 1 + SERVICES.length) % SERVICES.length;
    setSelectedService(SERVICES[prevIdx]);
  };

  const handleNext = () => {
    if (!selectedService) return;
    const idx = SERVICES.findIndex((s) => s.id === selectedService.id);
    const nextIdx = (idx + 1) % SERVICES.length;
    setSelectedService(SERVICES[nextIdx]);
  };

  const handleHireFromModal = (serviceTitle: string) => {
    setSelectedService(null);
    onHireMe(serviceTitle);
  };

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

      {/* Header */}
      <section className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <p className="font-mono text-xs text-[#2EFF66]">Visual Creative Showcase · 12 Services</p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-[#F2F5F3] sm:text-5xl [text-wrap:balance]">
            Design Services Shown Through Real Visual Craft
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#98A49C]">
            Explore 12 specialized graphic design disciplines—each paired with its own vibrant
            concept demonstration so you can immediately judge quality, color direction, and style.
          </p>
        </div>

        <a
          href={buildWhatsAppUrl(
            'Hello GEN DESIGNS! I viewed your Services visual showcase and would like to discuss a custom project.'
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex min-h-[44px] w-fit items-center gap-2 rounded-lg border border-[#2EFF66]/35 bg-[#2EFF66]/[0.08] px-5 py-2.5 text-sm font-medium text-[#F2F5F3] transition-colors hover:bg-[#2EFF66] hover:text-[#050806] whitespace-nowrap shrink-0"
        >
          <MessageCircle className="h-4 w-4 text-[#2EFF66] group-hover:text-[#050806]" />
          <span>WhatsApp Me</span>
        </a>
      </section>

      {/* Honest demo work notice */}
      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 text-xs leading-relaxed text-[#98A49C]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2EFF66]" />
        <p>
          <span className="font-medium text-[#F2F5F3]">Concept Demonstration Notice:</span> Visuals
          below are original concept/demo pieces created to illustrate each service&apos;s style
          and presentation quality—not claimed as past client commissions. Click any image or{' '}
          <span className="text-[#F2F5F3]">View Demo</span> to inspect larger previews.
        </p>
      </div>

      {/* All 12 Visual Service Showcase Cards */}
      <section className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
        {SERVICES.map((service, index) => (
          <motion.article
            key={service.id}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: 0.36,
              delay: Math.min((index % 3) * 0.05, 0.15),
              ease: [0.16, 1, 0.3, 1],
            }}
            className="group flex flex-col overflow-hidden rounded-3xl glass-panel glass-panel-hover gloss-sheen"
          >
            {/* Large Unique Visual Demonstration */}
            <button
              type="button"
              onClick={() => setSelectedService(service)}
              aria-label={`View demo for ${service.title}`}
              className="relative block aspect-[4/3] w-full overflow-hidden bg-[#080B09] text-left cursor-pointer"
            >
              <ServiceDemoVisual service={service} priority={index < 3} />

              {/* Subtle bottom gradient for crisp contrast without washing out colors */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#050606]/85 via-[#050606]/25 to-transparent" />

              {/* Quiet top-left index & hover preview button */}
              <span className="pointer-events-none absolute left-4 top-4 rounded-lg bg-[#050606]/72 px-2.5 py-1 font-mono text-[11px] font-medium text-[#F2F5F3] backdrop-blur-md tabular-nums">
                {service.number}
              </span>

              <span className="pointer-events-none absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#050606]/70 text-[#F2F5F3] opacity-0 backdrop-blur-md transition-all duration-200 group-hover:opacity-100 group-hover:border-[#2EFF66] group-hover:text-[#2EFF66]">
                <Eye className="h-4 w-4" />
              </span>

              <span className="pointer-events-none absolute bottom-3 left-4 font-mono text-[11px] text-[#F2F5F3]/85">
                Concept Demo
              </span>
            </button>

            {/* Card Copy & Actions */}
            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#2EFF66]/25 bg-[#2EFF66]/[0.08]">
                    <ServiceIcon iconKey={service.iconKey} />
                  </div>
                  <h2 className="font-display text-xl font-semibold tracking-tight text-[#F2F5F3] transition-colors group-hover:text-[#2EFF66]">
                    {service.title}
                  </h2>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[#98A49C]">{service.summary}</p>
              </div>

              <div className="mt-6 border-t border-white/[0.08] pt-4">
                <p className="text-[11px] font-mono text-[#98A49C]">{service.deliverables}</p>

                <div className="mt-4 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSelectedService(service)}
                    className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-medium text-[#F2F5F3] transition-colors hover:border-[#2EFF66]/55 hover:text-[#2EFF66] whitespace-nowrap cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>View Demo</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onHireMe(service.title)}
                    className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#2EFF66] px-3 py-2 text-xs font-semibold text-[#050806] transition-colors hover:bg-[#52FF83] whitespace-nowrap cursor-pointer"
                  >
                    <span>Hire Me</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <a
                  href={buildWhatsAppUrl(
                    `Hello GEN DESIGNS! I viewed the "${service.title}" demo on your Services page and would like to get a quote.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex w-full items-center justify-center gap-1.5 text-xs font-medium text-[#98A49C] transition-colors hover:text-[#2EFF66]"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#2EFF66]" />
                  <span>Ask via WhatsApp</span>
                </a>
              </div>
            </div>
          </motion.article>
        ))}
      </section>

      {/* 4-Step Client Workflow */}
      <section className="mt-24">
        <div className="max-w-2xl">
          <p className="font-mono text-xs text-[#2EFF66]">How We Work</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F2F5F3] sm:text-4xl">
            Clear Workflow From Brief to Final Files
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS_STEPS.map((item) => (
            <div key={item.step} className="rounded-2xl p-6 glass-panel">
              <span className="font-mono text-xs text-[#2EFF66] tabular-nums">{item.step}.</span>
              <h3 className="mt-3 font-display text-lg font-semibold text-[#F2F5F3]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#98A49C]">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mt-16 rounded-3xl border border-[#2EFF66]/20 bg-gradient-to-r from-[#0E1A11] to-[#080B09] p-8 sm:p-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#F2F5F3]">
              Need a custom design package?
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#98A49C]">
              Send your scope and deadline for a clear turnaround quote covering source vectors,
              print files, and commercial licensing.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onHireMe('Custom Multi-Service Package')}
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

      {/* Interactive Large Service Demo Modal */}
      <ServiceDemoModal
        service={selectedService}
        onClose={() => setSelectedService(null)}
        onPrev={handlePrev}
        onNext={handleNext}
        onHireMe={handleHireFromModal}
      />
    </div>
  );
}
