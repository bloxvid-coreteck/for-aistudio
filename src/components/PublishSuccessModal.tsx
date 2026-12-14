import React, { useEffect, useRef, useState } from 'react';
import { Check, CheckCircle2, Copy, ExternalLink, Plus, Sparkles, X } from 'lucide-react';
import { Button3D } from './Button3D';

interface PublishSuccessModalProps {
  open: boolean;
  slug: string | null;
  title: string;
  isEditing?: boolean;
  pendingReview?: boolean;
  onClose: () => void;
  onCreateAnother: () => void;
}

export function PublishSuccessModal({
  open,
  slug,
  title,
  isEditing = false,
  pendingReview = false,
  onClose,
  onCreateAnother,
}: PublishSuccessModalProps) {
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setCopied(false);
  }, [open, slug]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, [open, onClose]);

  if (!open || !slug) return null;

  const headline = pendingReview
    ? 'Submitted for Admin Review!'
    : isEditing
    ? 'Script Updated!'
    : 'Script Published!';

  const subcopy = pendingReview
    ? 'Your Standard Creator post is queued for approval and now appears in Pending Approvals.'
    : isEditing
    ? 'Your updated release is live in the HaxScripts directory.'
    : 'Your script is live in the directory and ready to share.';

  const handleCopyLink = () => {
    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);

    try {
      const shareUrl = `${window.location.origin}/script/${slug}`;
      void navigator.clipboard?.writeText(shareUrl)?.catch(() => {});
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="publish-success-modal-title"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl bg-[#141A29] p-6 text-center shadow-[0_28px_72px_rgba(0,0,0,0.85)] sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close publish confirmation"
          className="absolute top-4 right-4 rounded-lg bg-[#1B2338] p-1.5 text-[#94A3B8] transition-colors hover:bg-[#253152] hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Glowing Emerald Checkmark */}
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#0F3128] shadow-[0_0_32px_rgba(16,185,129,0.5)]">
          <CheckCircle2 className="h-9 w-9 text-[#10B981]" aria-hidden="true" />
        </div>

        <h2
          id="publish-success-modal-title"
          className="mt-5 text-2xl font-extrabold tracking-tight text-white"
        >
          {headline}
        </h2>

        <p className="mt-2 text-sm font-bold text-[#93C5FD]">{title || 'Untitled Script'}</p>
        <p className="mt-1.5 text-xs leading-relaxed text-[#94A3B8]">{subcopy}</p>

        {/* Quick Share + Public Links */}
        <div className="mt-6 flex flex-col gap-2.5">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <button
              type="button"
              onClick={handleCopyLink}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                copied
                  ? 'bg-[#0F3128] text-[#34D399]'
                  : 'bg-[#1B2338] text-white hover:bg-[#24304D]'
              }`}
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#34D399]" aria-hidden="true" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
                  <span>Copy Link</span>
                </>
              )}
            </button>

            <Button3D
              variant="secondary"
              size="sm"
              to={`/script/${slug}`}
              className="w-full"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
              <span>Open Script Page</span>
            </Button3D>

            <Button3D variant="secondary" size="sm" to="/discover" className="w-full">
              <Sparkles className="h-3.5 w-3.5 text-[#34D399]" aria-hidden="true" />
              <span>View in Discover</span>
            </Button3D>
          </div>

          <div className="pt-2">
            <Button3D
              type="button"
              variant="primary"
              size="lg"
              onClick={onCreateAnother}
              className="w-full"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Create Another Script</span>
            </Button3D>
          </div>
        </div>
      </div>
    </div>
  );
}
