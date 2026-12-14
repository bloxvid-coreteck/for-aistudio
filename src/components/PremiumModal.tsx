import React, { useState } from 'react';
import { Check, Crown, ShieldCheck, Sparkles, X, Zap } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { Button3D } from './Button3D';

export function PremiumModal() {
  const { premiumModalOpen, setPremiumModalOpen } = useAppState();
  const [notified, setNotified] = useState(false);

  if (!premiumModalOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#05070D]/85 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="premium-modal-title"
    >
      <div className="relative w-full max-w-lg rounded-2xl border border-[#2F3B5C] bg-[#131826] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.75)] sm:p-8">
        <button
          type="button"
          onClick={() => setPremiumModalOpen(false)}
          aria-label="Close Premium preview modal"
          className="absolute top-4 right-4 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#25304D] bg-[#1A2136] text-[#94A3B8] transition-colors hover:border-[#4361EE] hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="inline-flex items-center gap-2 rounded-lg border border-[#3B82F6]/40 bg-[#1A2444] px-3 py-1 text-xs font-semibold text-[#60A5FA]">
          <Crown className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Premium Coming Soon</span>
        </div>

        <h2
          id="premium-modal-title"
          className="mt-4 text-2xl font-extrabold tracking-tight text-white"
        >
          HaxScripts Pro Access
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
          Phase 2 introduces optional HaxScripts Premium membership for instant keyless mirror
          access, cloud script sync, and private partner builds.
        </p>

        <ul className="mt-5 space-y-3 rounded-xl border border-[#25304D] bg-[#0F1422] p-4">
          <li className="flex items-start gap-3 text-sm text-[#E2E8F0]">
            <Zap className="mt-0.5 h-4 w-4 shrink-0 text-[#60A5FA]" aria-hidden="true" />
            <span>Zero key-system bypass for all partner hubs and releases</span>
          </li>
          <li className="flex items-start gap-3 text-sm text-[#E2E8F0]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" aria-hidden="true" />
            <span>Priority Wednesday patch alerts and verified executor builds</span>
          </li>
          <li className="flex items-start gap-3 text-sm text-[#E2E8F0]">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
            <span>Personal saved script vault synced across desktop and mobile</span>
          </li>
        </ul>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
          <Button3D
            variant="secondary"
            size="md"
            onClick={() => setPremiumModalOpen(false)}
          >
            Close Preview
          </Button3D>
          <Button3D
            variant={notified ? 'emerald' : 'primary'}
            size="md"
            onClick={() => setNotified(true)}
          >
            {notified ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Added to Launch List</span>
              </>
            ) : (
              <>
                <Crown className="h-4 w-4" aria-hidden="true" />
                <span>Notify Me at Launch</span>
              </>
            )}
          </Button3D>
        </div>
      </div>
    </div>
  );
}
