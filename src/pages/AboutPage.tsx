import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Home, MessageCircle, User } from 'lucide-react';
import {
  BRAND_INFO,
  JOURNEY_STEPS,
  PHILOSOPHY_ITEMS,
  SOFTWARE_SKILLS,
  buildWhatsAppUrl,
  type PageId,
} from '../data/siteData';

interface AboutPageProps {
  onNavigate: (page: PageId) => void;
  onHireMe: (presetService?: string) => void;
}

export function AboutPage({ onNavigate, onHireMe }: AboutPageProps) {
  const [imgError, setImgError] = useState(false);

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

      {/* Intro split with real 1:1 portrait */}
      <section className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-5">
          <div className="relative mx-auto aspect-square w-full max-w-[440px] overflow-hidden rounded-3xl border border-[#2EFF66]/30 bg-[#060907] shadow-[0_24px_60px_-20px_rgba(46,255,102,0.2)]">
            {!imgError ? (
              <img
                src={BRAND_INFO.profileImage}
                alt="Portrait of the graphic designer behind GEN DESIGNS"
                onError={() => setImgError(true)}
                className="h-full w-full object-cover object-center"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
                <User className="h-12 w-12 text-[#2EFF66]/60" strokeWidth={1.3} />
                <p className="text-sm text-[#F2F5F3]">{BRAND_INFO.name}</p>
              </div>
            )}
          </div>
          <p className="mt-3 text-center font-mono text-xs text-[#98A49C]">
            {BRAND_INFO.name} · Graphic Designer · {BRAND_INFO.location}
          </p>
        </div>

        <div className="lg:col-span-7">
          <p className="font-mono text-xs text-[#2EFF66]">About the Designer</p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-[#F2F5F3] sm:text-5xl [text-wrap:balance]">
            Crafting Clean, Memorable Visuals With {BRAND_INFO.experience} of Experience
          </h1>
          <p className="mt-6 text-base leading-relaxed text-[#98A49C]">
            I am the independent graphic designer behind{' '}
            <span className="font-medium text-[#F2F5F3]">{BRAND_INFO.name}</span>, operating out of{' '}
            {BRAND_INFO.location} and collaborating with clients around the world. Over the past two
            to three years, I have focused on building sharp, versatile visual assets that work just
            as effectively on a mobile screen as they do on printed packaging or embroidered apparel.
          </p>
          <p className="mt-4 text-base leading-relaxed text-[#98A49C]">
            My workflow pairs classic graphic design rigor—proportion, contrast, negative space,
            and clean anchor paths—with modern tools including Adobe Illustrator, Adobe Photoshop,
            CorelDRAW, Canva, 3D visual presentation, and art-directed AI workflows.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-6 border-t border-white/[0.08] pt-6 sm:grid-cols-3">
            <div>
              <p className="font-display text-xl font-bold text-[#F2F5F3] tabular-nums">
                {BRAND_INFO.experience}
              </p>
              <p className="mt-1 text-xs text-[#98A49C]">Active Practice</p>
            </div>
            <div>
              <p className="font-display text-xl font-bold text-[#F2F5F3]">{BRAND_INFO.location}</p>
              <p className="mt-1 text-xs text-[#98A49C]">Studio Location</p>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="font-display text-xl font-bold text-[#F2F5F3]">Worldwide</p>
              <p className="mt-1 text-xs text-[#98A49C]">Remote Client Focus</p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onHireMe('Brand Identity Design')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2EFF66] px-5 py-2.5 text-sm font-semibold text-[#050806] transition-colors hover:bg-[#52FF83] cursor-pointer"
            >
              <span>Hire Me</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('portfolio')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/15 px-5 py-2.5 text-sm font-medium text-[#F2F5F3] transition-colors hover:border-[#2EFF66]/50 hover:text-[#2EFF66] cursor-pointer"
            >
              <span>View Portfolio</span>
            </button>
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/15 px-5 py-2.5 text-sm font-medium text-[#F2F5F3] transition-colors hover:border-[#2EFF66]/50 hover:text-[#2EFF66]"
            >
              <MessageCircle className="h-4 w-4 text-[#2EFF66]" />
              <span>WhatsApp Me</span>
            </a>
          </div>
        </div>
      </section>

      {/* Design Philosophy */}
      <section className="mt-24">
        <div className="max-w-2xl">
          <p className="font-mono text-xs text-[#2EFF66]">Creative Approach</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F2F5F3] sm:text-4xl">
            Three Principles Behind Every File
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {PHILOSOPHY_ITEMS.map((item) => (
            <div key={item.number} className="rounded-2xl p-7 glass-panel gloss-sheen">
              <span className="font-mono text-xs text-[#2EFF66] tabular-nums">{item.number}.</span>
              <h3 className="mt-4 font-display text-xl font-semibold text-[#F2F5F3]">
                {item.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#98A49C]">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Software Mastery */}
      <section className="mt-24 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="font-mono text-xs text-[#2EFF66]">Toolkit &amp; Craft</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F2F5F3]">
            Production-Grade Software Stack
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#98A49C]">
            Every project is delivered in the industry-standard file format suited for your printer,
            developer, or marketing team—no flattened low-resolution workarounds.
          </p>
        </div>

        <div className="space-y-5 lg:col-span-8">
          {SOFTWARE_SKILLS.map((skill) => (
            <div key={skill.name} className="rounded-2xl p-5 glass-panel">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-[#F2F5F3]">{skill.name}</h3>
                  <p className="text-xs text-[#98A49C]">{skill.focus}</p>
                </div>
                <span className="font-mono text-xs text-[#2EFF66] tabular-nums">{skill.level}%</span>
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                <motion.div
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: skill.level / 100 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  style={{ transformOrigin: 'left center' }}
                  className="h-full rounded-full bg-gradient-to-r from-[#2EFF66] to-[#9BFFB7]"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Professional Journey */}
      <section className="mt-24">
        <p className="font-mono text-xs text-[#2EFF66]">Professional Journey</p>
        <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F2F5F3] sm:text-4xl">
          Growth Through Craft &amp; Consistency
        </h2>

        <div className="mt-10 divide-y divide-white/[0.08] border-y border-white/[0.08]">
          {JOURNEY_STEPS.map((entry) => (
            <div
              key={entry.period}
              className="grid grid-cols-1 gap-4 py-8 md:grid-cols-12 md:items-start"
            >
              <p className="font-mono text-sm font-medium text-[#2EFF66] tabular-nums md:col-span-3">
                {entry.period}
              </p>
              <div className="md:col-span-9">
                <h3 className="font-display text-xl font-semibold text-[#F2F5F3]">{entry.title}</h3>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#98A49C]">
                  {entry.detail}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6 sm:p-8 glass-panel">
          <div>
            <h3 className="font-display text-xl font-semibold text-[#F2F5F3]">
              Have a project in mind?
            </h3>
            <p className="mt-1 text-sm text-[#98A49C]">
              Explore all 12 design services or send your brief directly.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('services')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/15 px-5 py-2.5 text-sm font-medium text-[#F2F5F3] transition-colors hover:border-[#2EFF66]/50 hover:text-[#2EFF66] cursor-pointer"
            >
              <span>See My Services</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2EFF66] px-5 py-2.5 text-sm font-semibold text-[#050806] transition-colors hover:bg-[#52FF83] cursor-pointer"
            >
              <span>Contact Me</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
