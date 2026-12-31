import { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import type { PortfolioItem } from '../data/siteData';

interface StudioArtworkProps {
  item: PortfolioItem;
  className?: string;
  priority?: boolean;
}

/**
 * Renders either a high-resolution generated studio image (with zero-broken-image fallback)
 * or a bespoke dark-glossy SVG/CSS design artboard for secondary portfolio showcase slots.
 */
export function StudioArtwork({ item, className = '', priority = false }: StudioArtworkProps) {
  const [imgError, setImgError] = useState(false);

  if (item.primaryMediaType === 'video' && (item.videoUrl || item.imageUrl)) {
    const src = item.videoUrl || item.imageUrl;
    return (
      <div className={`relative h-full w-full overflow-hidden bg-[#070A08] ${className}`}>
        <video
          src={src}
          muted
          playsInline
          preload="metadata"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1 rounded-md border border-white/20 bg-[#050606]/75 px-2 py-1 font-mono text-[10px] text-[#2EFF66] backdrop-blur-md">
          <span>▶ Video</span>
        </div>
      </div>
    );
  }

  if (item.imageUrl && !imgError) {
    return (
      <img
        src={item.imageUrl}
        alt={item.isLive ? `${item.title} — ${item.category} by GEN DESIGNS` : `${item.title} — ${item.category} sample placeholder by GEN DESIGNS`}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        onError={() => setImgError(true)}
        className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] ${className}`}
      />
    );
  }

  if (item.imageUrl && imgError) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#141A16] via-[#0B0E0C] to-[#060807] p-6 text-center ${className}`}
      >
        <ImageIcon className="h-8 w-8 text-[#2EFF66]/60" strokeWidth={1.5} />
        <p className="text-sm font-medium text-[#F2F5F3]">{item.title}</p>
        <p className="text-xs text-[#98A49C]">{item.category} · Replaceable Slot</p>
      </div>
    );
  }

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-[#090C0A] transition-transform duration-500 ease-out group-hover:scale-[1.03] ${className}`}
    >
      <ArtworkBoard variant={item.artworkVariant ?? 'logo-grid'} />
    </div>
  );
}

function ArtworkBoard({ variant }: { variant: NonNullable<PortfolioItem['artworkVariant']> }) {
  switch (variant) {
    case 'logo-grid':
      return (
        <svg viewBox="0 0 600 450" className="h-full w-full" aria-hidden="true">
          <defs>
            <radialGradient id="lgGlow" cx="50%" cy="50%" r="45%">
              <stop offset="0%" stopColor="#2EFF66" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#090C0A" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="600" height="450" fill="#090C0A" />
          <rect width="600" height="450" fill="url(#lgGlow)" />
          {/* Construction grid lines */}
          <g stroke="rgba(255,255,255,0.06)" strokeWidth="1">
            {[100, 200, 300, 400, 500].map((x) => (
              <line key={`v-${x}`} x1={x} y1="30" x2={x} y2="420" />
            ))}
            {[75, 150, 225, 300, 375].map((y) => (
              <line key={`h-${y}`} x1="40" y1={y} x2="560" y2={y} />
            ))}
          </g>
          {/* Ratio guide circles */}
          <g fill="none" stroke="rgba(46,255,102,0.3)" strokeDasharray="4 4" strokeWidth="1.2">
            <circle cx="300" cy="225" r="128" />
            <circle cx="300" cy="225" r="84" />
            <circle cx="242" cy="190" r="46" />
            <circle cx="358" cy="260" r="46" />
          </g>
          {/* Clean geometric monogram mark */}
          <path
            d="M225 225 L268 150 L375 150 L332 225 L375 300 L268 300 Z"
            fill="rgba(242,245,243,0.06)"
            stroke="#F2F5F3"
            strokeWidth="2.5"
          />
          <path d="M278 195 L322 195 L300 255 Z" fill="#2EFF66" fillOpacity="0.88" />
          <text x="48" y="54" fill="#98A49C" fontSize="12" fontFamily="JetBrains Mono, monospace">
            OPTICAL GRID 1 : 1.618
          </text>
          <text x="48" y="408" fill="#98A49C" fontSize="12" fontFamily="JetBrains Mono, monospace">
            CLEARSPACE = 1.5X
          </text>
        </svg>
      );

    case 'vector-wave':
      return (
        <svg viewBox="0 0 600 450" className="h-full w-full" aria-hidden="true">
          <rect width="600" height="450" fill="#080B09" />
          <g fill="none" strokeWidth="1.6">
            {Array.from({ length: 12 }).map((_, i) => (
              <path
                key={i}
                d={`M-20 ${90 + i * 24} C 150 ${40 + i * 18}, 320 ${260 - i * 8}, 620 ${120 + i * 22}`}
                stroke={i === 5 || i === 6 ? '#2EFF66' : `rgba(242,245,243,${0.12 + (i % 4) * 0.08})`}
              />
            ))}
          </g>
          {/* Bezier handles */}
          <g stroke="#2EFF66" strokeWidth="1">
            <line x1="150" y1="150" x2="275" y2="210" strokeDasharray="3 3" />
            <circle cx="150" cy="150" r="4" fill="#080B09" />
            <circle cx="275" cy="210" r="4" fill="#2EFF66" />
          </g>
          <g stroke="#F2F5F3" strokeWidth="1">
            <line x1="340" y1="220" x2="455" y2="170" strokeDasharray="3 3" />
            <rect x="336" y="216" width="8" height="8" fill="#080B09" />
            <circle cx="455" cy="170" r="4" fill="#F2F5F3" />
          </g>
          <text x="44" y="405" fill="#98A49C" fontSize="12" fontFamily="JetBrains Mono, monospace">
            BEZIER PATH TRACE · INFINITE SCALE
          </text>
        </svg>
      );

    case 'apparel-spec':
      return (
        <svg viewBox="0 0 600 450" className="h-full w-full" aria-hidden="true">
          <rect width="600" height="450" fill="#0A0D0B" />
          {/* T-shirt flat technical silhouette */}
          <path
            d="M210 95 L260 80 C282 104 318 104 340 80 L390 95 L462 156 L422 206 L386 178 L386 356 L214 356 L214 178 L178 206 L138 156 Z"
            fill="#121714"
            stroke="rgba(242,245,243,0.4)"
            strokeWidth="2"
          />
          {/* Back graphic placement box */}
          <rect
            x="248"
            y="148"
            width="104"
            height="128"
            fill="rgba(46,255,102,0.08)"
            stroke="#2EFF66"
            strokeDasharray="5 4"
            strokeWidth="1.5"
          />
          {/* Graphic mark preview inside placement */}
          <polygon points="300,174 332,226 268,226" fill="none" stroke="#F2F5F3" strokeWidth="2" />
          <line x1="278" y1="242" x2="322" y2="242" stroke="#2EFF66" strokeWidth="3" />
          {/* Dimension arrows */}
          <g stroke="#98A49C" strokeWidth="1" fontSize="11" fontFamily="JetBrains Mono, monospace" fill="#98A49C">
            <line x1="248" y1="296" x2="352" y2="296" />
            <text x="275" y="314">11.5 IN</text>
            <text x="44" y="54">TECH PACK · 300 DPI</text>
            <text x="44" y="406">SPOT INK: OBSIDIAN / #2EFF66 / WHITE</text>
          </g>
          {/* Ink swatch chips */}
          <rect x="478" y="388" width="22" height="22" rx="4" fill="#181F1A" stroke="rgba(255,255,255,0.2)" />
          <rect x="506" y="388" width="22" height="22" rx="4" fill="#2EFF66" />
          <rect x="534" y="388" width="22" height="22" rx="4" fill="#F2F5F3" />
        </svg>
      );

    case 'brand-type':
      return (
        <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#0F1411] via-[#090C0A] to-[#060807] p-8">
          <div className="flex items-center justify-between text-[11px] font-mono text-[#98A49C]">
            <span>TYPE &amp; COLOR SPECIMEN</span>
            <span>AA+ CONTRAST</span>
          </div>
          <div className="my-auto py-4">
            <p className="font-display text-6xl font-bold tracking-tight text-[#F2F5F3] leading-none">
              Aa<span className="text-[#2EFF66]">.</span>
            </p>
            <p className="mt-3 text-sm text-[#98A49C] max-w-xs">
              Bricolage Grotesque paired with DM Sans for confident digital and print legibility.
            </p>
          </div>
          <div className="grid grid-cols-4 gap-3">
            <div className="h-12 rounded-lg bg-[#050606] border border-white/10" />
            <div className="h-12 rounded-lg bg-[#161C18] border border-white/10" />
            <div className="h-12 rounded-lg bg-[#2EFF66]" />
            <div className="h-12 rounded-lg bg-[#F2F5F3]" />
          </div>
        </div>
      );

    case 'photoshop-split':
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#080B09]">
          {/* Left raw / desaturated half */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#232725] via-[#171A18] to-[#0E1110]">
            <div className="absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-tr from-[#3B403D] to-[#6B736E] opacity-70 blur-[2px]" />
          </div>
          {/* Right graded / glossy neon-lit half */}
          <div
            className="absolute inset-0"
            style={{
              clipPath: 'polygon(50% 0, 100% 0, 100% 100%, 50% 100%)',
              background:
                'radial-gradient(circle at 65% 42%, rgba(46,255,102,0.34), rgba(10,16,12,0.95) 60%)',
            }}
          >
            <div className="absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#2EFF66]/60 bg-gradient-to-tr from-[#0B150E] via-[#1F4A2B] to-[#68FF92] shadow-[0_0_60px_rgba(46,255,102,0.38)]" />
          </div>
          {/* Center split handle */}
          <div className="absolute bottom-0 left-1/2 top-0 w-px -translate-x-1/2 bg-[#2EFF66]/80" />
          <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#2EFF66] bg-[#080B09] text-[10px] font-mono text-[#2EFF66]">
            ⇄
          </div>
          <div className="absolute bottom-5 left-6 right-6 flex items-center justify-between text-[11px] font-mono text-[#F2F5F3]/80">
            <span>RAW COMPOSITE</span>
            <span>GRADED MASTER</span>
          </div>
        </div>
      );

    case 'photoshop-grade':
      return (
        <svg viewBox="0 0 600 450" className="h-full w-full" aria-hidden="true">
          <defs>
            <radialGradient id="pgSpot" cx="55%" cy="38%" r="48%">
              <stop offset="0%" stopColor="#2EFF66" stopOpacity="0.32" />
              <stop offset="60%" stopColor="#122117" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#070908" stopOpacity="1" />
            </radialGradient>
          </defs>
          <rect width="600" height="450" fill="url(#pgSpot)" />
          {/* Layered tone curve UI motif */}
          <rect x="70" y="75" width="460" height="270" rx="16" fill="rgba(16,22,18,0.75)" stroke="rgba(255,255,255,0.12)" />
          <g stroke="rgba(255,255,255,0.06)" strokeWidth="1">
            {[185, 300, 415].map((x) => (
              <line key={x} x1={x} y1="75" x2={x} y2="345" />
            ))}
            {[165, 255].map((y) => (
              <line key={y} x1="70" y1={y} x2="530" y2={y} />
            ))}
          </g>
          {/* S-Curve */}
          <path d="M70 345 C 210 330, 320 120, 530 75" fill="none" stroke="#2EFF66" strokeWidth="3" />
          <path d="M70 345 L 530 75" fill="none" stroke="rgba(255,255,255,0.22)" strokeDasharray="4 4" strokeWidth="1.2" />
          <circle cx="240" cy="260" r="5" fill="#070908" stroke="#2EFF66" strokeWidth="2" />
          <circle cx="385" cy="145" r="5" fill="#070908" stroke="#2EFF66" strokeWidth="2" />
          <text x="70" y="395" fill="#98A49C" fontSize="12" fontFamily="JetBrains Mono, monospace">
            NON-DESTRUCTIVE COLOR &amp; LIGHT STUDY
          </text>
        </svg>
      );

    case '3d-prism':
      return (
        <svg viewBox="0 0 600 450" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="pLeft" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1E2821" />
              <stop offset="100%" stopColor="#0B0F0C" />
            </linearGradient>
            <linearGradient id="pRight" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2EFF66" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#0E1711" />
            </linearGradient>
          </defs>
          <rect width="600" height="450" fill="#070908" />
          {/* Isometric stacked prism */}
          <polygon points="300,72 440,152 300,232 160,152" fill="rgba(242,245,243,0.1)" stroke="#F2F5F3" strokeWidth="1.5" />
          <polygon points="160,152 300,232 300,368 160,288" fill="url(#pLeft)" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
          <polygon points="440,152 300,232 300,368 440,288" fill="url(#pRight)" stroke="#2EFF66" strokeWidth="1.5" />
          {/* Inner suspended wireframe core */}
          <polygon points="300,126 378,170 300,214 222,170" fill="none" stroke="#2EFF66" strokeWidth="1.2" />
          <polygon points="300,192 360,226 300,260 240,226" fill="none" stroke="rgba(255,255,255,0.35)" strokeDasharray="3 3" />
          <text x="48" y="408" fill="#98A49C" fontSize="12" fontFamily="JetBrains Mono, monospace">
            ISOMETRIC 3D WIREFRAME &amp; SHADER
          </text>
        </svg>
      );
  }
}
