import React, { useEffect, useState } from 'react';
import type { ScriptItem } from '../types/haxscripts';

interface ScriptThumbnailProps {
  script: Pick<ScriptItem, 'thumbnailUrl' | 'thumbnailTheme' | 'gameName' | 'title'>;
  className?: string;
}

function HaxScriptsDefaultBanner({
  gameName,
  title,
  className = '',
}: {
  gameName: string;
  title: string;
  className?: string;
}) {
  return (
    <div
      className={`@container relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#0B1224] via-[#0F1A36] to-[#142144] ${className}`}
    >
      {/* Subtle Radial Cyber-Blue Glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(59, 130, 246, 0.24) 0%, rgba(37, 99, 235, 0.08) 48%, transparent 78%)',
        }}
        aria-hidden="true"
      />

      {/* Crisp Tech Grid Overlay */}
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(96, 165, 250, 0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(96, 165, 250, 0.14) 1px, transparent 1px)',
          backgroundSize: '22px 22px',
        }}
        aria-hidden="true"
      />

      {/* Faint Glowing HaxScripts Double-Chevron Watermark in Corner */}
<img
  src="/hs-logo.png"
  alt=""
  aria-hidden="true"
  className="pointer-events-none absolute -right-1 -bottom-1 h-16 w-16 object-contain opacity-20 @[180px]:right-2.5 @[180px]:bottom-2.5 @[180px]:h-11 @[180px]:w-11"
/>

      {/* Compact Emblem for Mini-Cards (<140px width) */}
<img
  src="/hs-logo.png"
  alt="HaxScripts"
  className="relative z-10 h-7 w-7 shrink-0 object-contain @[140px]:hidden"
/>

      {/* Centered Game Name Pill + Bold Script Title on Standard 16:9 Frames */}
      <div className="relative z-10 hidden max-w-[84%] flex-col items-center justify-center px-3 text-center @[140px]:flex">
        <span className="inline-flex max-w-full items-center truncate rounded-full bg-[#182952] px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-[#93C5FD] shadow-sm @[260px]:text-[11px]">
          {gameName || 'Roblox Experience'}
        </span>
        <p className="mt-1.5 line-clamp-2 text-xs font-extrabold leading-snug tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] @[240px]:text-sm @[340px]:text-base">
          {title || 'Untitled Roblox Script'}
        </p>
      </div>
    </div>
  );
}

export function ScriptThumbnail({ script, className = '' }: ScriptThumbnailProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [script.thumbnailUrl]);

  if (script.thumbnailUrl && !imgFailed) {
    return (
      <img
        src={script.thumbnailUrl}
        alt={`${script.title} — ${script.gameName}`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  return (
    <HaxScriptsDefaultBanner
      gameName={script.gameName}
      title={script.title}
      className={className}
    />
  );
}
