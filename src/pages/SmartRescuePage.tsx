import React, { useEffect, useMemo, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Compass, Search, Sparkles } from 'lucide-react';
import { Button3D } from '../components/Button3D';
import { Layout } from '../components/Layout';
import { ScriptCard } from '../components/ScriptCard';
import { useAppState } from '../context/AppStateContext';
import {
  extractKeywordsFromLegacyPath,
  findRescuedScripts,
  mapLegacyStaticPath,
} from '../utils/filters';

export function SmartRescuePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { scripts } = useAppState();

  const legacyStaticRedirect = useMemo(
    () => mapLegacyStaticPath(location.pathname),
    [location.pathname]
  );

  const extracted = useMemo(
    () => extractKeywordsFromLegacyPath(location.pathname),
    [location.pathname]
  );

  const [quickQuery, setQuickQuery] = useState(
    extracted.keywords.length > 0 ? extracted.displayTitle : ''
  );

  useEffect(() => {
    setQuickQuery(extracted.keywords.length > 0 ? extracted.displayTitle : '');
  }, [extracted.displayTitle, extracted.keywords.length]);

  useEffect(() => {
    if (!legacyStaticRedirect) {
      document.title = `Script Rescue: ${extracted.displayTitle} | HaxScripts`;
    }
  }, [extracted.displayTitle, legacyStaticRedirect]);

  const activeKeywords = useMemo(() => {
    const typed = quickQuery
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length >= 2);
    return typed.length > 0 ? typed : extracted.keywords;
  }, [quickQuery, extracted.keywords]);

  const rescuedScripts = useMemo(
    () => findRescuedScripts(scripts, activeKeywords, 4),
    [scripts, activeKeywords]
  );

  if (legacyStaticRedirect) {
    return <Navigate to={legacyStaticRedirect} replace />;
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = quickQuery.trim();
    if (cleaned) {
      navigate(`/discover?q=${encodeURIComponent(cleaned)}`);
    } else {
      navigate('/discover');
    }
  };

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 pt-8 pb-20 sm:px-6 lg:px-8">
        {/* Borderless Solid Rescue Hero Card */}
        <section
          aria-labelledby="rescue-heading"
          className="rounded-2xl bg-[#141A29] p-6 shadow-[0_14px_34px_rgba(0,0,0,0.5)] sm:p-8 lg:p-10"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#1B2338] px-3.5 py-1.5 text-xs font-bold text-[#93C5FD]">
                <Compass className="h-3.5 w-3.5 text-[#3B82F6]" aria-hidden="true" />
                <span>Smart Script Rescue</span>
              </div>

              <h1
                id="rescue-heading"
                className="mt-4 text-2xl font-extrabold tracking-tight text-white sm:text-4xl"
              >
                This older script link has moved or been updated
              </h1>

              <p className="mt-2.5 text-sm leading-relaxed text-[#94A3B8] sm:text-base">
                We automatically analyzed your legacy link and matched the closest verified releases
                from the HaxScripts directory.
              </p>

              {extracted.keywords.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#CBD5E1]">
                    <Sparkles className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
                    <span>Detected topic:</span>
                  </span>
                  <span className="rounded-full bg-[#1B2338] px-3 py-1 text-xs font-bold text-white">
                    {extracted.displayTitle}
                  </span>
                </div>
              )}
            </div>

            <div className="w-full max-w-md shrink-0 space-y-3">
              <form onSubmit={handleSearchSubmit} className="flex flex-col gap-2.5 sm:flex-row">
                <div className="flex flex-1 items-center rounded-xl bg-[#1B2338] px-3.5 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                  <Search className="mr-2.5 h-4 w-4 shrink-0 text-[#60A5FA]" aria-hidden="true" />
                  <input
                    type="search"
                    value={quickQuery}
                    onChange={(e) => setQuickQuery(e.target.value)}
                    placeholder="Search scripts or game name..."
                    aria-label="Search rescued scripts"
                    className="w-full bg-transparent text-sm text-white placeholder-[#64748B] focus:outline-none"
                  />
                </div>
                <Button3D type="submit" variant="secondary" size="md" className="shrink-0">
                  <span>Search</span>
                </Button3D>
              </form>

              <Button3D variant="primary" size="lg" to="/discover" className="w-full">
                <span>Explore All Scripts</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button3D>
            </div>
          </div>
        </section>

        {/* Matched & Recommended Scripts */}
        <section aria-labelledby="rescued-scripts-heading" className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2
                id="rescued-scripts-heading"
                className="text-xl font-extrabold tracking-tight text-white sm:text-2xl"
              >
                {extracted.keywords.length > 0
                  ? `Closest Matches for "${extracted.displayTitle}"`
                  : 'Latest Verified Scripts'}
              </h2>
              <p className="mt-1 text-xs text-[#94A3B8] sm:text-sm">
                Updated working scripts ready to copy and execute safely.
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {rescuedScripts.map((script) => (
              <ScriptCard key={script.id} script={script} />
            ))}
          </div>
        </section>
      </div>
    </Layout>
  );
}
