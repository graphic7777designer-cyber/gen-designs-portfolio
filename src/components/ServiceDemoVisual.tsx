import { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import type { ServiceItem } from '../data/siteData';

interface ServiceDemoVisualProps {
  service: Pick<ServiceItem, 'title' | 'demoImage' | 'demoVariant'>;
  className?: string;
  priority?: boolean;
}

/**
 * Renders the unique visual demonstration for each of the 12 GEN DESIGNS services.
 * Uses high-resolution generated studio images with zero-broken-image fallback,
 * plus a rich colorful multi-layered digital art composition for Custom Digital Artwork.
 */
export function ServiceDemoVisual({
  service,
  className = '',
  priority = false,
}: ServiceDemoVisualProps) {
  const [imgError, setImgError] = useState(false);

  if (service.demoImage && !imgError) {
    return (
      <img
        src={service.demoImage}
        alt={`${service.title} — concept demonstration artwork by GEN DESIGNS`}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        onError={() => setImgError(true)}
        className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06] ${className}`}
      />
    );
  }

  if (service.demoVariant === 'custom-digital-art') {
    return (
      <div
        className={`relative h-full w-full overflow-hidden bg-[#060612] transition-transform duration-500 ease-out group-hover:scale-[1.05] ${className}`}
      >
        <svg viewBox="0 0 800 600" className="h-full w-full" aria-label="Custom Digital Artwork concept composition">
          <defs>
            <radialGradient id="cdaBg1" cx="25%" cy="30%" r="55%">
              <stop offset="0%" stopColor="#FF2E93" stopOpacity="0.58" />
              <stop offset="55%" stopColor="#5B21B6" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#060612" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="cdaBg2" cx="78%" cy="68%" r="52%">
              <stop offset="0%" stopColor="#00E5FF" stopOpacity="0.52" />
              <stop offset="52%" stopColor="#059669" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#060612" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="cdaCore" cx="50%" cy="48%" r="36%">
              <stop offset="0%" stopColor="#FFE17D" stopOpacity="0.92" />
              <stop offset="35%" stopColor="#FF6B35" stopOpacity="0.65" />
              <stop offset="72%" stopColor="#A855F7" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#060612" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="prismTop" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#67E8F9" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#C084FC" stopOpacity="0.72" />
            </linearGradient>
            <linearGradient id="prismLeft" x1="0" y1="0" x2="0.8" y2="1">
              <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.85" />
              <stop offset="60%" stopColor="#7C3AED" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0.92" />
            </linearGradient>
            <linearGradient id="prismRight" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2EFF66" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#06B6D4" stopOpacity="0.78" />
              <stop offset="100%" stopColor="#1E1B4B" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="arcGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FF2E93" />
              <stop offset="50%" stopColor="#FFD166" />
              <stop offset="100%" stopColor="#00E5FF" />
            </linearGradient>
          </defs>

          {/* Deep cosmic canvas */}
          <rect width="800" height="600" fill="#060612" />
          <rect width="800" height="600" fill="url(#cdaBg1)" />
          <rect width="800" height="600" fill="url(#cdaBg2)" />
          <rect width="800" height="600" fill="url(#cdaCore)" />

          {/* Sweeping luminous energy ribbons */}
          <path
            d="M-40 430 C 160 220, 340 540, 560 240 C 670 110, 740 160, 850 90"
            fill="none"
            stroke="url(#arcGrad)"
            strokeWidth="3.5"
            opacity="0.72"
          />
          <path
            d="M-30 190 C 180 390, 420 90, 620 340 C 710 440, 760 400, 840 360"
            fill="none"
            stroke="#2EFF66"
            strokeWidth="1.8"
            opacity="0.55"
          />

          {/* Orbital precision halos */}
          <ellipse
            cx="400"
            cy="300"
            rx="245"
            ry="96"
            transform="rotate(-18 400 300)"
            fill="none"
            stroke="rgba(255,255,255,0.34)"
            strokeWidth="1.5"
          />
          <ellipse
            cx="400"
            cy="300"
            rx="288"
            ry="118"
            transform="rotate(24 400 300)"
            fill="none"
            stroke="#00E5FF"
            strokeOpacity="0.45"
            strokeDasharray="6 8"
            strokeWidth="1.4"
          />

          {/* Horizon mirror floor */}
          <path
            d="M0 445 L800 445 L800 600 L0 600 Z"
            fill="rgba(7,8,20,0.68)"
          />
          <g stroke="rgba(255,255,255,0.1)" strokeWidth="1">
            {[468, 496, 530, 568].map((y) => (
              <line key={`h-${y}`} x1="0" y1={y} x2="800" y2={y} />
            ))}
            {[160, 260, 340, 400, 460, 540, 640].map((x) => (
              <line key={`p-${x}`} x1="400" y1="445" x2={x + (x - 400) * 1.4} y2="600" />
            ))}
          </g>

          {/* Glowing central floating polyhedron prism */}
          <g>
            <polygon points="400,112 528,266 400,298 272,266" fill="url(#prismTop)" />
            <polygon points="272,266 400,298 400,432" fill="url(#prismLeft)" />
            <polygon points="528,266 400,298 400,432" fill="url(#prismRight)" />
            {/* Inner highlight edges */}
            <polyline
              points="272,266 400,112 528,266 400,432 272,266"
              fill="none"
              stroke="rgba(255,255,255,0.72)"
              strokeWidth="1.6"
            />
            <line x1="400" y1="112" x2="400" y2="432" stroke="rgba(255,255,255,0.5)" strokeWidth="1.2" />
          </g>

          {/* Secondary floating crystalline shards */}
          <polygon points="184,218 228,176 238,242" fill="#FF2E93" fillOpacity="0.82" stroke="#FFD166" strokeWidth="1" />
          <polygon points="602,164 646,204 590,236" fill="#00E5FF" fillOpacity="0.8" stroke="#E0F2FE" strokeWidth="1" />
          <polygon points="242,374 268,354 274,394" fill="#2EFF66" fillOpacity="0.85" />
          <polygon points="558,342 598,366 554,396" fill="#FBBF24" fillOpacity="0.86" />

          {/* Crisp starlight sparkles */}
          <g fill="#FFFFFF">
            <circle cx="142" cy="112" r="2.2" opacity="0.9" />
            <circle cx="290" cy="78" r="1.8" opacity="0.7" />
            <circle cx="520" cy="96" r="2.4" opacity="0.95" />
            <circle cx="668" cy="118" r="1.9" opacity="0.75" />
            <circle cx="118" cy="348" r="1.6" opacity="0.7" />
            <circle cx="688" cy="312" r="2.2" opacity="0.85" />
            <circle cx="332" cy="198" r="1.6" opacity="0.8" />
          </g>

          {/* Reflection shimmer below horizon */}
          <ellipse cx="400" cy="462" rx="132" ry="18" fill="#00E5FF" opacity="0.24" />
          <ellipse cx="400" cy="456" rx="74" ry="9" fill="#FF6B35" opacity="0.32" />
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#141A16] via-[#0B0E0C] to-[#060807] p-6 text-center ${className}`}
    >
      <ImageIcon className="h-9 w-9 text-[#2EFF66]/65" strokeWidth={1.5} />
      <p className="text-sm font-medium text-[#F2F5F3]">{service.title}</p>
      <p className="text-xs text-[#98A49C]">Concept Demo Preview</p>
    </div>
  );
}
