import React from 'react';

interface ExecutorPreviewArtProps {
  slug: string;
  name: string;
  accentColor: string;
  children?: React.ReactNode;
}

interface BannerTheme {
  bgClass: string;
  glowStyle: string;
  tagline: string;
  badgeColor: string;
}

const BANNER_THEMES: Record<string, BannerTheme> = {
  solara: {
    bgClass: 'bg-[#081224]',
    glowStyle:
      'radial-gradient(circle at 50% 42%, rgba(56, 189, 248, 0.36) 0%, rgba(59, 130, 246, 0.16) 45%, transparent 75%)',
    tagline: 'EXTERNAL ENGINE',
    badgeColor: '#38BDF8',
  },
  delta: {
    bgClass: 'bg-[#0C1026]',
    glowStyle:
      'radial-gradient(circle at 50% 42%, rgba(129, 140, 248, 0.38) 0%, rgba(79, 70, 229, 0.18) 45%, transparent 75%)',
    tagline: 'CROSS-PLATFORM',
    badgeColor: '#818CF8',
  },
  wave: {
    bgClass: 'bg-[#071521]',
    glowStyle:
      'radial-gradient(circle at 50% 42%, rgba(34, 211, 238, 0.34) 0%, rgba(14, 165, 233, 0.16) 45%, transparent 75%)',
    tagline: 'MULTI-THREADED',
    badgeColor: '#22D3EE',
  },
  'synapse-z': {
    bgClass: 'bg-[#130C20]',
    glowStyle:
      'radial-gradient(circle at 50% 42%, rgba(244, 63, 94, 0.34) 0%, rgba(99, 102, 241, 0.2) 48%, transparent 78%)',
    tagline: 'LUAU COMPILER',
    badgeColor: '#FB7185',
  },
  codex: {
    bgClass: 'bg-[#07161B]',
    glowStyle:
      'radial-gradient(circle at 50% 42%, rgba(16, 185, 129, 0.34) 0%, rgba(20, 184, 166, 0.16) 46%, transparent 76%)',
    tagline: 'MOBILE SUITE',
    badgeColor: '#34D399',
  },
  'arceus-x': {
    bgClass: 'bg-[#120D22]',
    glowStyle:
      'radial-gradient(circle at 50% 42%, rgba(192, 132, 252, 0.34) 0%, rgba(245, 158, 11, 0.16) 48%, transparent 76%)',
    tagline: 'TOUCH HUB',
    badgeColor: '#C084FC',
  },
};

function ExecutorEmblem({ slug, color }: { slug: string; color: string }) {
  switch (slug) {
    case 'solara':
      return (
        <svg viewBox="0 0 48 48" className="h-10 w-10" fill="none" aria-hidden="true">
          <circle cx="24" cy="24" r="17" stroke={color} strokeWidth="2" strokeOpacity="0.45" />
          <circle cx="24" cy="24" r="10" stroke={color} strokeWidth="2.2" />
          <path d="M24 3v6M24 39v6M3 24h6M39 24h6" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="24" cy="24" r="3.5" fill="#E0F2FE" />
        </svg>
      );
    case 'delta':
      return (
        <svg viewBox="0 0 48 48" className="h-10 w-10" fill="none" aria-hidden="true">
          <path d="M24 6L42 38H6L24 6Z" stroke={color} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M24 16L33 33H15L24 16Z" fill={color} fillOpacity="0.28" stroke="#E0E7FF" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      );
    case 'wave':
      return (
        <svg viewBox="0 0 48 48" className="h-10 w-10" fill="none" aria-hidden="true">
          <path
            d="M5 24c4-9 9-9 13 0s9 9 13 0 8-9 12 0"
            stroke={color}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M5 32c4-7 9-7 13 0s9 7 13 0 8-7 12 0"
            stroke="#BAE6FD"
            strokeWidth="2"
            strokeOpacity="0.65"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'synapse-z':
      return (
        <svg viewBox="0 0 48 48" className="h-10 w-10" fill="none" aria-hidden="true">
          <polygon points="24,4 42,14 42,34 24,44 6,34 6,14" stroke={color} strokeWidth="2" strokeOpacity="0.5" />
          <path
            d="M15 16h18L16 32h17"
            stroke="#FDA4AF"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'codex':
      return (
        <svg viewBox="0 0 48 48" className="h-10 w-10" fill="none" aria-hidden="true">
          <path d="M24 6l15 8.5v19L24 42 9 33.5v-19L24 6z" stroke={color} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M24 24l15-9.5M24 24v18M24 24L9 14.5" stroke={color} strokeWidth="1.8" strokeOpacity="0.7" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 48 48" className="h-10 w-10" fill="none" aria-hidden="true">
          <path d="M11 11l26 26M37 11L11 37" stroke={color} strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="24" cy="24" r="18" stroke="#FBBF24" strokeWidth="1.6" strokeOpacity="0.45" />
        </svg>
      );
  }
}

export function ExecutorPreviewArt({
  slug,
  name,
  accentColor,
  children,
}: ExecutorPreviewArtProps) {
  const theme = BANNER_THEMES[slug] ?? {
    bgClass: 'bg-[#0B101D]',
    glowStyle: `radial-gradient(circle at 50% 42%, ${accentColor}55 0%, transparent 72%)`,
    tagline: 'VERIFIED BUILD',
    badgeColor: accentColor,
  };

  return (
    <div
      className={`relative aspect-video w-full overflow-hidden rounded-xl ${theme.bgClass}`}
    >
      {/* Unique Gradient Glow Accent */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: theme.glowStyle }}
        aria-hidden="true"
      />

      {/* Subtle Cyber Geometric Grid & Wave Backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
        aria-hidden="true"
      />

      <svg
        viewBox="0 0 400 225"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {slug === 'wave' ? (
          <path
            d="M0 165 Q 100 115, 200 155 T 400 140 L 400 225 L 0 225 Z"
            fill={theme.badgeColor}
            fillOpacity="0.18"
          />
        ) : slug === 'delta' ? (
          <polygon
            points="200,25 360,210 40,210"
            fill="none"
            stroke={theme.badgeColor}
            strokeWidth="1"
            strokeOpacity="0.35"
          />
        ) : slug === 'synapse-z' ? (
          <path
            d="M0 40 H110 L145 75 H260 L295 40 H400 M0 185 H95 L130 150 H270 L305 185 H400"
            fill="none"
            stroke={theme.badgeColor}
            strokeWidth="1.2"
            strokeOpacity="0.35"
          />
        ) : (
          <circle
            cx="200"
            cy="112"
            r="84"
            fill="none"
            stroke={theme.badgeColor}
            strokeWidth="1"
            strokeDasharray="6 6"
            strokeOpacity="0.4"
          />
        )}
      </svg>

      {/* Centered Stylized Emblem & Wordmark */}
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-4 text-center transition-transform duration-300 ease-out group-hover:scale-105">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#090C14] shadow-[0_8px_24px_rgba(0,0,0,0.45)]">
          <ExecutorEmblem slug={slug} color={theme.badgeColor} />
        </div>
        <span className="mt-2.5 text-base font-extrabold tracking-widest text-white uppercase">
          {name}
        </span>
        <span
          className="mt-0.5 font-mono text-[10px] font-semibold tracking-[0.22em] uppercase"
          style={{ color: theme.badgeColor }}
        >
          {theme.tagline}
        </span>
      </div>

      {children}
    </div>
  );
}
