import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Gamepad2,
  Gift,
  Loader2,
  ShieldCheck,
  Smartphone,
  Terminal,
  ThumbsUp,
  X,
} from 'lucide-react';
import { ENABLE_LIVE_LOCKER } from '../config/promoConfig';
import { useAppState } from '../context/AppStateContext';
import type { ScriptItem, UnlockTaskItem } from '../types/haxscripts';
import {
  getEffectiveUnlockTasks,
  getUnlockStepsForFlow,
  getUnlockTaskButtonLabel,
  isValidHttpUrl,
  type UnlockModalStepId,
} from '../utils/filters';
import { Button3D } from './Button3D';

declare global {
  interface Window {
    og_converted?: () => void;
  }
}

const DEFAULT_LOCKER_SCRIPT_URL = 'https://task.haxscripts.com/cp/js/1qzx4';

interface LockerOffer {
  id: string;
  iconUrl?: string;
  iconType: 'smartphone' | 'shield' | 'gamepad' | 'gift';
  title: string;
  description: string;
  url: string;
}

const PLACEHOLDER_LOCKER_OFFERS: LockerOffer[] = [
  {
    id: 'offer-opera-gx',
    iconType: 'gamepad',
    title: 'Try Opera GX Gaming Browser',
    description:
      'Install and launch Opera GX on desktop or mobile for 30 seconds to verify your session.',
    url: '#offer-opera-gx',
  },
  {
    id: 'offer-app-check',
    iconType: 'smartphone',
    title: 'Download & Open Free Utility App',
    description:
      'Install the featured sponsor app from your official store and keep it open for 30 seconds.',
    url: '#offer-app-check',
  },
  {
    id: 'offer-rewards-survey',
    iconType: 'gift',
    title: 'Complete Quick 60-Second Survey',
    description:
      'Answer 4 short questions with valid info to automatically confirm your human check.',
    url: '#offer-rewards-survey',
  },
  {
    id: 'offer-vpn-trial',
    iconType: 'shield',
    title: 'Activate Free Security Scan',
    description:
      'Run the quick browser check on the sponsor landing page and return here to unlock.',
    url: '#offer-vpn-trial',
  },
];

interface UnlockScriptModalProps {
  isOpen: boolean;
  script: ScriptItem;
  onClose: () => void;
  onMarkUnlocked: (slug: string) => void;
}

const STEP_LABELS: Record<UnlockModalStepId, string> = {
  sub2unlock: 'Tasks',
  ogads: 'Verify',
  unlocked: 'Script',
};

function YouTubeIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

function DiscordIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}

function RobloxIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M5.164 0L0 18.836L18.836 24L24 5.164L5.164 0ZM14.212 15.106L8.894 13.635L10.365 8.317L15.683 9.788L14.212 15.106Z" />
    </svg>
  );
}

function TikTokIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.34 0 .66.06.96.16V9.02a6.35 6.35 0 0 0-.96-.08A6.33 6.33 0 0 0 3 15.27 6.33 6.33 0 0 0 9.33 21.6a6.33 6.33 0 0 0 6.34-6.33V8.69a8.24 8.24 0 0 0 4.78 1.52V6.76c-.3 0-.58-.02-.86-.07z" />
    </svg>
  );
}

function TaskPlatformIcon({ task }: { task: UnlockTaskItem }) {
  if (task.platform === 'YouTube') {
    return task.action === 'Like Video' ? (
      <ThumbsUp className="h-4 w-4 text-white" aria-hidden="true" />
    ) : (
      <YouTubeIcon className="h-4 w-4 text-white" />
    );
  }
  if (task.platform === 'Discord') {
    return <DiscordIcon className="h-4 w-4 text-white" />;
  }
  if (task.platform === 'Roblox') {
    return <RobloxIcon className="h-4 w-4 text-white" />;
  }
  return <TikTokIcon className="h-4 w-4 text-white" />;
}

function getTaskSatinClass(task: UnlockTaskItem): string {
  if (task.platform === 'YouTube') {
    if (task.action === 'Like Video') {
      return 'bg-[#C88A18] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_4px_0_#8A5E0B] shadow-md hover:bg-[#D3941F] hover:-translate-y-0.5 active:translate-y-0.5';
    }
    return 'bg-[#CC3336] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_4px_0_#8F1F21] shadow-md hover:bg-[#D63B3E] hover:-translate-y-0.5 active:translate-y-0.5';
  }
  if (task.platform === 'Discord') {
    return 'bg-[#4E5BD5] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_4px_0_#333C99] shadow-md hover:bg-[#5865DE] hover:-translate-y-0.5 active:translate-y-0.5';
  }
  if (task.platform === 'Roblox') {
    return 'bg-[#2563EB] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_4px_0_#163F9E] shadow-md hover:bg-[#2F6EF4] hover:-translate-y-0.5 active:translate-y-0.5';
  }
  return 'bg-[#C2275A] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_4px_0_#83163A] shadow-md hover:bg-[#CE2F64] hover:-translate-y-0.5 active:translate-y-0.5';
}

function OfferIcon({ offer }: { offer: LockerOffer }) {
  if (offer.iconUrl) {
    return (
      <img
        src={offer.iconUrl}
        alt={offer.title}
        className="h-6 w-6 rounded-md object-cover"
      />
    );
  }
  switch (offer.iconType) {
    case 'smartphone':
      return <Smartphone className="h-5 w-5 text-[#60A5FA]" aria-hidden="true" />;
    case 'shield':
      return <ShieldCheck className="h-5 w-5 text-emerald-400" aria-hidden="true" />;
    case 'gift':
      return <Gift className="h-5 w-5 text-amber-400" aria-hidden="true" />;
    case 'gamepad':
    default:
      return <Gamepad2 className="h-5 w-5 text-[#60A5FA]" aria-hidden="true" />;
  }
}

async function copyToClipboardSafe(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function UnlockScriptModal({
  isOpen,
  script,
  onClose,
  onMarkUnlocked,
}: UnlockScriptModalProps) {
  const { creators, siteSettings } = useAppState();
  const steps = useMemo(
    () => getUnlockStepsForFlow(script.unlockFlow ?? 'sub2unlock-ogads'),
    [script.unlockFlow]
  );

  const tasks = useMemo(() => getEffectiveUnlockTasks(script), [script]);

  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [completedTaskIds, setCompletedTaskIds] = useState<string[]>([]);
  const [loadingTaskId, setLoadingTaskId] = useState<string | null>(null);

  // Step 2 states: Captcha Trigger -> 1-Offer Locker Carousel + Tutorial Embed
  const [showLocker, setShowLocker] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const [offerIdx, setOfferIdx] = useState(0);
  const [startedOfferIds, setStartedOfferIds] = useState<string[]>([]);
  const [liveOffers, setLiveOffers] = useState<LockerOffer[]>([]);

  // Step 3 states
  const [copied, setCopied] = useState(false);

  const timersRef = useRef<number[]>([]);
  const lockerMountRef = useRef<HTMLDivElement | null>(null);
  const livePopupRef = useRef<HTMLElement | null>(null);
  const liveOfferNodesRef = useRef<Record<string, HTMLElement>>({});

  const clearAllTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    if (!isOpen) {
      clearAllTimers();
      return;
    }
    setCurrentStepIdx(0);
    setCompletedTaskIds([]);
    setLoadingTaskId(null);
    setShowLocker(false);
    setShowTutorial(false);
    setOfferIdx(0);
    setStartedOfferIds([]);
    setLiveOffers([]);
    setCopied(false);
    liveOfferNodesRef.current = {};
    livePopupRef.current = null;
    return () => {
      clearAllTimers();
    };
  }, [isOpen, script.id]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const activeStep = steps[currentStepIdx] ?? 'unlocked';

  useEffect(() => {
    if (isOpen && activeStep === 'unlocked') {
      onMarkUnlocked(script.slug);
    }
  }, [isOpen, activeStep, script.slug, onMarkUnlocked]);

  // Live Locker DOM Bridge when VITE_ENABLE_LIVE_LOCKER=true
  useEffect(() => {
    if (!isOpen || activeStep !== 'ogads' || !showLocker || !ENABLE_LIVE_LOCKER) {
      return;
    }

    const creatorLocker = creators[script.authorSlug]?.lockerScriptUrl?.trim();
    const defaultLocker = siteSettings.defaultLockerScriptUrl?.trim();
    const candidateUrl = creatorLocker || defaultLocker || DEFAULT_LOCKER_SCRIPT_URL;
    if (!isValidHttpUrl(candidateUrl)) {
      return;
    }

    const prevConverted = window.og_converted;
    window.og_converted = () => {
      onMarkUnlocked(script.slug);
      setCurrentStepIdx(() => {
        const unlockedIdx = steps.indexOf('unlocked');
        return unlockedIdx >= 0 ? unlockedIdx : steps.length - 1;
      });
    };

    const parseLivePopupOffers = () => {
      const popup = document.querySelector<HTMLElement>('[id^="google-captcha-popup-"]');
      if (!popup) return;
      livePopupRef.current = popup;
      popup.style.position = 'fixed';
      popup.style.left = '-9999px';
      popup.style.top = '-9999px';
      popup.style.opacity = '0';
      popup.style.pointerEvents = 'none';

      const offerElements = Array.from(popup.querySelectorAll<HTMLElement>('li.offer'));
      if (offerElements.length === 0) return;

      const nextNodeMap: Record<string, HTMLElement> = {};
      const parsedOffers: LockerOffer[] = offerElements.map((li, index) => {
        const id = li.getAttribute('data-offer-id') || `live-offer-${index}`;
        const link = li.querySelector<HTMLAnchorElement>('a');
        const img = li.querySelector<HTMLImageElement>('img');
        const titleEl = li.querySelector<HTMLElement>('.offer-title, h3, h4, strong, a');
        const descEl = li.querySelector<HTMLElement>('.offer-desc, .description, p, small');
        const rawHref = link?.getAttribute('href') || '#';
        const rawIcon = img?.getAttribute('src') || '';

        nextNodeMap[id] = link || li;

        return {
          id,
          iconUrl: isValidHttpUrl(rawIcon) ? rawIcon : undefined,
          iconType: index % 2 === 0 ? 'smartphone' : 'gamepad',
          title: titleEl?.textContent?.trim() || `Verification Offer #${index + 1}`,
          description:
            descEl?.textContent?.trim() ||
            'Complete this quick sponsor verification step and return here to unlock.',
          url: isValidHttpUrl(rawHref) ? rawHref : '#',
        };
      });

      liveOfferNodesRef.current = nextNodeMap;
      setLiveOffers(parsedOffers);
      setOfferIdx(0);
    };

    const observer = new MutationObserver(() => {
      parseLivePopupOffers();
    });
    observer.observe(document.body, { childList: true, subtree: true });

    let injectedScript: HTMLScriptElement | null = null;
    if (lockerMountRef.current) {
      injectedScript = document.createElement('script');
      injectedScript.src = candidateUrl;
      injectedScript.async = true;
      injectedScript.dataset.hxLocker = 'true';
      lockerMountRef.current.appendChild(injectedScript);
    }

    parseLivePopupOffers();

    return () => {
      observer.disconnect();
      if (injectedScript && injectedScript.parentNode) {
        injectedScript.parentNode.removeChild(injectedScript);
      }
      if (prevConverted) {
        window.og_converted = prevConverted;
      } else {
        delete window.og_converted;
      }
    };
  }, [
    isOpen,
    activeStep,
    showLocker,
    script.authorSlug,
    script.slug,
    creators,
    siteSettings.defaultLockerScriptUrl,
    steps,
    onMarkUnlocked,
  ]);

  if (!isOpen) {
    return null;
  }

  const totalTasks = tasks.length;
  const allTasksComplete = totalTasks === 0 || completedTaskIds.length >= totalTasks;
  const progressPercent =
    totalTasks === 0 ? 100 : Math.round((completedTaskIds.length / totalTasks) * 100);

  const handleTaskClick = (taskId: string) => {
    if (completedTaskIds.includes(taskId) || loadingTaskId === taskId) {
      return;
    }
    setLoadingTaskId(taskId);
    const timerId = window.setTimeout(() => {
      setCompletedTaskIds((prev) => (prev.includes(taskId) ? prev : [...prev, taskId]));
      setLoadingTaskId((current) => (current === taskId ? null : current));
    }, 1250);
    timersRef.current.push(timerId);
  };

  const handleCopy = async () => {
    await copyToClipboardSafe(script.luaCode);
    onMarkUnlocked(script.slug);
    setCopied(true);
    const timerId = window.setTimeout(() => setCopied(false), 2400);
    timersRef.current.push(timerId);
  };

  const offersList =
    ENABLE_LIVE_LOCKER && liveOffers.length > 0 ? liveOffers : PLACEHOLDER_LOCKER_OFFERS;
  const currentOffer = offersList[offerIdx] ?? offersList[0];
  const currentOfferStarted = startedOfferIds.includes(currentOffer.id);

  const handleStartOffer = () => {
    setStartedOfferIds((prev) =>
      prev.includes(currentOffer.id) ? prev : [...prev, currentOffer.id]
    );

    if (ENABLE_LIVE_LOCKER) {
      const targetNode = liveOfferNodesRef.current[currentOffer.id];
      if (targetNode) {
        targetNode.click();
      }
      document.dispatchEvent(
        new CustomEvent('offer-click', { detail: { offerId: currentOffer.id } })
      );
    }
  };

  const handlePrevOffer = () => {
    setOfferIdx((prev) => (prev === 0 ? offersList.length - 1 : prev - 1));
  };

  const handleNextOffer = () => {
    setOfferIdx((prev) => (prev === offersList.length - 1 ? 0 : prev + 1));
  };

  const handleVerifyLockerCompletion = () => {
    if (ENABLE_LIVE_LOCKER && livePopupRef.current) {
      const verifyBtn = livePopupRef.current.querySelector<HTMLElement>('[id^="verify-btn-"]');
      if (verifyBtn) {
        verifyBtn.click();
        return;
      }
    }
    setCurrentStepIdx((prev) => Math.min(prev + 1, steps.length - 1));
  };

  const handleAdvanceStep = () => {
    setCurrentStepIdx((prev) => Math.min(prev + 1, steps.length - 1));
  };

  const luaLines = script.luaCode.split('\n');

  const taskCompletedBtnClass =
    'bg-[#10B981] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_0_#04684A] shadow-md hover:bg-[#12C488] hover:-translate-y-0.5 active:translate-y-0.5';

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#05070D]/85 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="unlock-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-[#141A29] p-4 shadow-[0_24px_64px_rgba(0,0,0,0.85)] sm:p-6">
        {/* Top Row: Compact Stepper + Close */}
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex flex-1 items-center gap-1.5 sm:gap-2">
            {steps.map((stepId, idx) => {
              const isDone =
                idx < currentStepIdx || (idx === currentStepIdx && stepId === 'unlocked');
              const isActive = idx === currentStepIdx && stepId !== 'unlocked';
              return (
                <React.Fragment key={stepId}>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-extrabold tabular-nums transition-colors ${
                        isDone
                          ? 'bg-[#10B981] text-[#042318]'
                          : isActive
                          ? 'bg-[#4361EE] text-white'
                          : 'bg-[#1C243B] text-[#64748B]'
                      }`}
                    >
                      {isDone ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : idx + 1}
                    </span>
                    <span
                      className={`whitespace-nowrap text-xs font-bold ${
                        isDone
                          ? 'text-[#34D399]'
                          : isActive
                          ? 'text-white'
                          : 'text-[#64748B]'
                      }`}
                    >
                      {STEP_LABELS[stepId]}
                    </span>
                  </div>
                  {idx < steps.length - 1 && (
                    <div
                      className={`h-0.5 flex-1 min-w-[12px] rounded-full transition-colors ${
                        idx < currentStepIdx ? 'bg-[#10B981]' : 'bg-[#1C243B]'
                      }`}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close unlock modal"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1C243B] text-[#94A3B8] transition-colors hover:bg-[#26314F] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* STEP 1: Dynamic Sub2Unlock Tasks */}
        {activeStep === 'sub2unlock' && (
          <div className="mt-4 sm:mt-5">
            <h2
              id="unlock-modal-title"
              className="text-lg font-extrabold tracking-tight text-white sm:text-xl"
            >
              Unlock Script Access
            </h2>
            <p className="mt-1 text-xs text-[#94A3B8] sm:text-sm">
              Complete the {totalTasks} quick {totalTasks === 1 ? 'task' : 'tasks'} below to unlock{' '}
              <span className="font-semibold text-white">{script.title}</span>.
            </p>

            <div className="mt-4 space-y-3">
              {tasks.map((task) => {
                const done = completedTaskIds.includes(task.id);
                const loading = loadingTaskId === task.id;
                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => handleTaskClick(task.id)}
                    disabled={done || loading}
                    className={`btn-3d w-full justify-between px-4 py-2.5 text-sm text-white ${
                      done ? taskCompletedBtnClass : getTaskSatinClass(task)
                    }`}
                  >
                    <span className="flex items-center gap-2.5 text-white">
                      {loading ? (
                        <Loader2 className="h-4 w-4 animate-spin text-white" aria-hidden="true" />
                      ) : done ? (
                        <Check className="h-4 w-4 text-white" aria-hidden="true" />
                      ) : (
                        <TaskPlatformIcon task={task} />
                      )}
                      <span>{getUnlockTaskButtonLabel(task, loading)}</span>
                    </span>
                    {done ? (
                      <Check className="h-4 w-4 shrink-0 text-white" aria-hidden="true" />
                    ) : (
                      <ArrowRight className="h-4 w-4 shrink-0 text-white/90" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Progress Bar */}
            <div className="mt-4 rounded-xl bg-[#0B0F19] p-3">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[#94A3B8]">
                  Unlock Progress:{' '}
                  <span className="text-white tabular-nums">
                    {completedTaskIds.length} / {totalTasks}
                  </span>
                </span>
                <span className={allTasksComplete ? 'text-[#34D399]' : 'text-[#60A5FA]'}>
                  {allTasksComplete ? 'Ready!' : `${progressPercent}%`}
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#1C243B]">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    allTasksComplete
                      ? 'bg-[#10B981]'
                      : 'bg-gradient-to-r from-[#4361EE] to-[#60A5FA]'
                  }`}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <div className="mt-4">
              <Button3D
                variant="primary"
                size="md"
                disabled={!allTasksComplete}
                onClick={handleAdvanceStep}
                className={`w-full ${!allTasksComplete ? 'cursor-not-allowed opacity-45 hover:translate-y-0' : ''}`}
              >
                <span>Continue</span>
              </Button3D>
            </div>
          </div>
        )}

        {/* STEP 2: Initial "I am human" Trigger -> 1-Offer-at-a-Time Locker + Tutorial Embed */}
        {activeStep === 'ogads' && !showLocker && (
          <div className="mt-5 text-center">
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1C2847] text-[#60A5FA]">
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2
              id="unlock-modal-title"
              className="mt-3 text-lg font-extrabold tracking-tight text-white sm:text-xl"
            >
              Quick Verification
            </h2>
            <p className="mt-1 text-xs text-[#94A3B8] sm:text-sm">
              Confirm you are human to load the quick verification check.
            </p>

            <button
              type="button"
              onClick={() => setShowLocker(true)}
              className="mt-5 flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl bg-[#0B0F19] p-4 text-left transition-colors hover:bg-[#0E1422] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
            >
              <span className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#1C243B]"
                />
                <span className="text-sm font-bold text-white">I am human</span>
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#1C243B] px-3 py-1 text-[11px] font-semibold text-[#60A5FA]">
                <span>Verify</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </span>
            </button>
          </div>
        )}

        {activeStep === 'ogads' && showLocker && (
          <div className="mt-4">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h2
                  id="unlock-modal-title"
                  className="text-base font-extrabold tracking-tight text-white sm:text-lg"
                >
                  Quick Verification
                </h2>
                <p className="text-xs text-[#94A3B8]">
                  Complete 1 offer below to unlock your script.
                </p>
              </div>

              {!showTutorial && (
                <Button3D
                  variant="secondary"
                  size="sm"
                  onClick={() => setShowTutorial(true)}
                  className="px-3 py-1.5 text-xs"
                >
                  <YouTubeIcon className="h-3.5 w-3.5 text-[#EF4444]" />
                  <span>Watch Tutorial</span>
                </Button3D>
              )}
            </div>

            {showTutorial ? (
              <div className="mt-4 space-y-3">
                <div className="aspect-video w-full overflow-hidden rounded-xl bg-[#090C14]">
                  <iframe
                    src={siteSettings.tutorialYoutubeEmbedUrl}
                    title="Verification Tutorial Video"
                    className="h-full w-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
                <Button3D
                  variant="secondary"
                  size="md"
                  onClick={() => setShowTutorial(false)}
                  className="w-full"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Back to Offer</span>
                </Button3D>
              </div>
            ) : (
              <div className="mt-4">
                <div className="rounded-xl bg-[#1C243B] p-4">
                  <div className="flex items-start gap-3">
                    <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#141A29]">
                      <OfferIcon offer={currentOffer} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-extrabold text-white sm:text-base">
                        {currentOffer.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#CBD5E1]">
                        {currentOffer.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <Button3D
                      variant="primary"
                      size="md"
                      onClick={handleStartOffer}
                      className="w-full"
                    >
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      <span>Start Offer</span>
                    </Button3D>
                  </div>

                  {currentOfferStarted && (
                    <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#34D399]">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Offer opened — click Verify Completion below once done.</span>
                    </p>
                  )}
                </div>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={handlePrevOffer}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#1C243B] px-3 py-1.5 text-xs font-bold text-[#E2E8F0] transition-colors hover:bg-[#263150] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Back</span>
                  </button>

                  <span className="text-xs font-bold text-[#94A3B8] tabular-nums">
                    Offer {offerIdx + 1} / {offersList.length}
                  </span>

                  <button
                    type="button"
                    onClick={handleNextOffer}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#1C243B] px-3 py-1.5 text-xs font-bold text-[#E2E8F0] transition-colors hover:bg-[#263150] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-4">
                  <Button3D
                    variant="emerald"
                    size="md"
                    onClick={handleVerifyLockerCompletion}
                    className="w-full"
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Verify Completion</span>
                  </Button3D>
                </div>

                {ENABLE_LIVE_LOCKER && (
                  <div ref={lockerMountRef} className="sr-only" aria-hidden="true">
                    <div data-captcha-enable="true" />
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* STEP 3: Compact Script Unlocked */}
        {activeStep === 'unlocked' && (
          <div className="mt-4">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#10B981]/15 text-[#10B981]">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2
                  id="unlock-modal-title"
                  className="text-base font-extrabold tracking-tight text-white sm:text-lg"
                >
                  Script Unlocked
                </h2>
                <p className="truncate text-xs text-[#94A3B8]">{script.title}</p>
              </div>
            </div>

            <div className="mt-3 overflow-hidden rounded-xl bg-[#090C14]">
              <div className="flex items-center justify-between bg-[#0E1320] px-3 py-1.5">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#93C5FD]">
                  <Terminal className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
                  <span>lua-loader.lua</span>
                </span>
                <span className="rounded-full bg-[#1C243B] px-2 py-0.5 text-[10px] font-semibold text-[#34D399]">
                  Verified Clean
                </span>
              </div>
              <div className="max-h-[150px] overflow-y-auto p-3 font-mono text-xs leading-5 sm:max-h-[200px]">
                <pre className="text-[#E2E8F0]">
                  {luaLines.map((line, i) => (
                    <div key={i} className="flex">
                      <span className="mr-2.5 inline-block w-4 shrink-0 select-none text-right text-[#475569] tabular-nums">
                        {i + 1}
                      </span>
                      <span className={line.trim().startsWith('--') ? 'text-[#64748B]' : 'text-[#93C5FD]'}>
                        {line || ' '}
                      </span>
                    </div>
                  ))}
                </pre>
              </div>
            </div>

            <div className="mt-3">
              <Button3D
                variant={copied ? 'emerald' : 'primary'}
                size="md"
                onClick={handleCopy}
                className="w-full"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copy Script</span>
                  </>
                )}
              </Button3D>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
