import React from 'react';

interface LogoProps {
  showAdminTag?: boolean;
}

export function Logo({ showAdminTag = false }: LogoProps) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 select-none">
<img src="/hs-logo.png" alt="HaxScripts" className="h-7 w-7 shrink-0 object-contain" />
      <span className="text-[19px] font-bold tracking-tight text-white">
        Hax<span className="text-[#3B82F6]">Scripts</span>
      </span>
      {showAdminTag && (
        <span className="rounded bg-[#1D2B4F] border border-[#3B82F6]/40 px-2 py-0.5 text-[10px] font-mono font-semibold tracking-wider text-[#60A5FA]">
          ADMIN CMS
        </span>
      )}
    </span>
  );
}
