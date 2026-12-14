import React, { useEffect, useRef } from 'react';
import { ENABLE_LIVE_PROMO, resolveAdsterraSlot } from '../../config/promoConfig';

interface AdPlaceholderBoxProps {
  width: number;
  height: number;
  slotName: string;
  snippet?: string;
  adsterraKey?: string;
  scriptSrc?: string;
  compact?: boolean;
  vertical?: boolean;
  className?: string;
}

export function AdPlaceholderBox({
  width,
  height,
  slotName,
  snippet = '',
  adsterraKey = '',
  scriptSrc = '',
  compact = false,
  vertical = false,
  className = '',
}: AdPlaceholderBoxProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const resolved = resolveAdsterraSlot({ snippet, adsterraKey, scriptSrc });
  const shouldRenderLive = ENABLE_LIVE_PROMO && resolved.isConfigured;

  useEffect(() => {
    if (!shouldRenderLive) return;
    const iframe = iframeRef.current;
    if (!iframe) return;
    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!doc) return;

    const optionsScript = resolved.key
      ? `<script type="text/javascript">atOptions = ${JSON.stringify({
          key: resolved.key,
          format: 'iframe',
          height,
          width,
          params: {},
        })};</script>`
      : '';

    doc.open();
    doc.write(
      `<!doctype html><html><body style="margin:0;padding:0;overflow:hidden;background:transparent;">${optionsScript}<script type="text/javascript" data-cfasync="false" src=${JSON.stringify(
        resolved.scriptSrc
      )}></script></body></html>`
    );
    doc.close();
  }, [shouldRenderLive, resolved.key, resolved.scriptSrc, width, height]);

  if (shouldRenderLive) {
    return (
      <div
        style={{ width: `${width}px`, height: `${height}px` }}
        aria-label={`${slotName} live banner (${width} by ${height})`}
        className={`relative flex max-w-full shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#111625] ${className}`}
      >
        <iframe
          ref={iframeRef}
          title={slotName}
          width={width}
          height={height}
          scrolling="no"
          sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
          className="h-full w-full border-0"
        />
      </div>
    );
  }

  return (
    <div
      style={{ width: `${width}px`, height: `${height}px` }}
      aria-label={`${slotName} ad placement (${width} by ${height})`}
      className={`relative flex max-w-full shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#1E263D] bg-[#111625] text-center shadow-[0_8px_24px_rgba(0,0,0,0.45)] select-none ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(96, 165, 250, 0.22) 1px, transparent 0)',
          backgroundSize: '16px 16px',
        }}
      />

      {vertical ? (
        <div className="relative z-10 flex flex-col items-center justify-center gap-2 px-3">
          <span className="rounded bg-[#1B2338] px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#64748B]">
            AD SPACE
          </span>
          <span className="font-mono text-xs font-bold text-[#CBD5E1] tabular-nums">
            {width}×{height}
          </span>
          <span className="text-[11px] font-medium leading-snug text-[#64748B]">
            {slotName}
          </span>
        </div>
      ) : compact ? (
        <div className="relative z-10 flex items-center gap-2.5 px-3">
          <span className="rounded bg-[#1B2338] px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-[#64748B]">
            AD
          </span>
          <span className="font-mono text-[11px] font-bold text-[#CBD5E1] tabular-nums">
            {width}×{height}
          </span>
          <span className="truncate text-[11px] font-medium text-[#64748B]">
            {slotName}
          </span>
        </div>
      ) : (
        <div className="relative z-10 flex items-center gap-3 px-4">
          <span className="rounded bg-[#1B2338] px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#64748B]">
            AD SPACE
          </span>
          <span className="font-mono text-xs font-bold text-[#CBD5E1] tabular-nums">
            {width}×{height}
          </span>
          <span className="text-xs font-medium text-[#64748B]">{slotName}</span>
        </div>
      )}
    </div>
  );
}
