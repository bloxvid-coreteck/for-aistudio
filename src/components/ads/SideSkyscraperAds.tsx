import React, { useState } from 'react';
import { X } from 'lucide-react';
import { PROMO_CONFIG, shouldRenderPromoSlot } from '../../config/promoConfig';
import { AdPlaceholderBox } from './AdPlaceholderBox';

interface SkyscraperFrameProps {
  side: 'left' | 'right';
  onDismiss: () => void;
}

function SkyscraperFrame({ side, onDismiss }: SkyscraperFrameProps) {
  const testId = side === 'left' ? 'skyscraper-left' : 'skyscraper-right';
  const label = side === 'left' ? 'Left Skyscraper' : 'Right Skyscraper';
  const show600 = shouldRenderPromoSlot(PROMO_CONFIG.skyscraper600);
  const show300 = shouldRenderPromoSlot(PROMO_CONFIG.skyscraper300);

  return (
    <div
      data-testid={testId}
      className={`pointer-events-auto fixed top-1/2 z-20 hidden -translate-y-1/2 2xl:flex flex-col items-center ${
        side === 'left' ? 'left-2 min-[1680px]:left-4' : 'right-2 min-[1680px]:right-4'
      }`}
    >
      <div className="relative">
        <button
          type="button"
          onClick={onDismiss}
          aria-label={`Close ${side} ad banner`}
          data-testid={`${testId}-close`}
          className="absolute top-1.5 right-1.5 z-20 inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#1B2338] text-[#94A3B8] shadow-sm transition-colors hover:bg-[#273254] hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        {/* Tall screens: 160x600 */}
        {show600 && (
          <div className="hidden [@media(min-height:800px)]:flex">
            <AdPlaceholderBox
              width={PROMO_CONFIG.skyscraper600.width}
              height={PROMO_CONFIG.skyscraper600.height}
              snippet={PROMO_CONFIG.skyscraper600.snippet}
              adsterraKey={PROMO_CONFIG.skyscraper600.adsterraKey}
              scriptSrc={PROMO_CONFIG.skyscraper600.scriptSrc}
              slotName={label}
              vertical
            />
          </div>
        )}

        {/* Shorter screens fallback: 160x300 */}
        {show300 && (
          <div className="flex [@media(min-height:800px)]:hidden">
            <AdPlaceholderBox
              width={PROMO_CONFIG.skyscraper300.width}
              height={PROMO_CONFIG.skyscraper300.height}
              snippet={PROMO_CONFIG.skyscraper300.snippet}
              adsterraKey={PROMO_CONFIG.skyscraper300.adsterraKey}
              scriptSrc={PROMO_CONFIG.skyscraper300.scriptSrc}
              slotName={label}
              vertical
            />
          </div>
        )}
      </div>
    </div>
  );
}

export function SideSkyscraperAds() {
  const [leftDismissed, setLeftDismissed] = useState(false);
  const [rightDismissed, setRightDismissed] = useState(false);

  const showAny =
    shouldRenderPromoSlot(PROMO_CONFIG.skyscraper600) ||
    shouldRenderPromoSlot(PROMO_CONFIG.skyscraper300);

  if (!showAny) {
    return null;
  }

  return (
    <>
      {!leftDismissed && (
        <SkyscraperFrame side="left" onDismiss={() => setLeftDismissed(true)} />
      )}
      {!rightDismissed && (
        <SkyscraperFrame side="right" onDismiss={() => setRightDismissed(true)} />
      )}
    </>
  );
}
