import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import {
  CREATORS,
  INITIAL_ANALYTICS_LOGS,
  INITIAL_EXECUTORS,
  INITIAL_SCRIPTS,
  INITIAL_WITHDRAWALS,
  WEAO_ROBLOX_CLIENT_INFO,
} from '../data/mockData';
import {
  deleteScriptInSupabase,
  fetchSupabaseWorkspace,
  insertScriptInSupabase,
  isSupabaseConfigured,
  rpcAdminLog3DayStats,
  rpcAdminProcessWithdrawal,
  rpcIncrementGetScriptClick,
  rpcIncrementInstall,
  rpcRequestWithdrawal,
  rpcSubmitScriptVote,
  rpcToggleCreatorFollow,
  supabase,
  updateCreatorProfileInSupabase,
  updateScriptInSupabase,
  updateScriptWorkingStatusInSupabase,
  updateSiteSettingsInSupabase,
} from '../lib/supabase';
import type {
  AnalyticsLogEntry,
  CreatorProfile,
  ExecutorItem,
  NewScriptInput,
  PayoutMethod,
  ScriptItem,
  ScriptVoteType,
  SiteSettings,
  WithdrawalRequest,
} from '../types/haxscripts';
import {
  CLICK_DEDUP_STORAGE_KEY,
  DEFAULT_DISCORD_INVITE_URL,
  INSTALL_DEDUP_STORAGE_KEY,
  SCRIPT_VOTES_STORAGE_KEY,
  UNLOCKED_SCRIPTS_STORAGE_KEY,
  canRequestWithdrawal,
  computeVoteTransition,
  createScriptFromDraft,
  formatCompactCount,
  normalizeTestedExecutors,
  parseSeoTagsInput,
  recordTrackedAction,
  resolveScriptBadge,
  shouldTrackActionWithinWindow,
  slugifyText,
} from '../utils/filters';

const envDiscordUrl =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_DISCORD_URL) || '';

const INITIAL_SITE_SETTINGS: SiteSettings = {
  tutorialYoutubeEmbedUrl: 'https://www.youtube.com/embed/M7lc1UVf-VE?rel=0',
  defaultLockerScriptUrl: 'https://task.haxscripts.com/cp/js/1qzx4',
  defaultYoutubeUrl: 'https://www.youtube.com/@HaxScripts',
  defaultDiscordUrl: envDiscordUrl || DEFAULT_DISCORD_INVITE_URL,
  premiumDiscordUrl: envDiscordUrl || DEFAULT_DISCORD_INVITE_URL,
  siteYoutubeUrl: 'https://www.youtube.com/@HaxScripts',
  siteDiscordUrl: envDiscordUrl || DEFAULT_DISCORD_INVITE_URL,
  siteXUrl: 'https://x.com/haxscripts',
};

function buildInitialCreators(): Record<string, CreatorProfile> {
  const result: Record<string, CreatorProfile> = {};
  for (const [slug, profile] of Object.entries(CREATORS)) {
    result[slug] = {
      ...profile,
      rank: 'Trusted Creator',
      avatarFrame: slug === 'vyntrix' ? 'Cyber Blue Glow' : 'Partner Gold',
      lockerScriptUrl:
        slug === 'vyntrix' ? 'https://task.haxscripts.com/cp/js/vyn9x' : '',
      availableBalance: slug === 'vyntrix' ? 184.5 : 96.25,
      totalPaid: slug === 'vyntrix' ? 640.0 : 410.0,
      followersCount: slug === 'vyntrix' ? 99 : 64,
      payoutMethod: slug === 'vyntrix' ? 'PayPal' : 'USDT',
      payoutAddress:
        slug === 'vyntrix' ? 'vyntrix.dev@gmail.com' : 'TRC20-TX9m8K7vR2nQ4pQv',
    };
  }

  result.novalua = {
    slug: 'novalua',
    name: 'NovaLua',
    roleLabel: 'Standard Creator',
    joinedDate: 'Joined Oct 2026',
    bio: 'Community Luau developer publishing farming utilities and clean toggleable GUIs while building toward Trusted Creator status.',
    badgeTag: 'Standard Creator',
    totalInstalls: '18.4k Installs',
    initials: 'NL',
    rank: 'Standard',
    avatarFrame: 'Emerald',
    lockerScriptUrl: '',
    availableBalance: 42.5,
    totalPaid: 25.0,
    followersCount: 38,
    payoutMethod: 'GCash',
    payoutAddress: '0917-555-0194',
    youtubeUrl: 'https://youtube.com',
    discordUrl: DEFAULT_DISCORD_INVITE_URL,
    xUrl: 'https://x.com',
    specialties: ['Utility GUIs', 'Simulator Auto-Farm'],
  };

  return result;
}

export interface RobloxClientInfo {
  version: string;
  updatedAt: string;
}

export interface LogStatsInput {
  creatorSlug: string;
  date: string;
  views: number;
  clicks: number;
  payout: number;
}

export interface RequestWithdrawalInput {
  creatorSlug: string;
  method: PayoutMethod;
  address: string;
  amount: number;
}

export interface CreatorApplicationInput {
  name: string;
  email: string;
  password?: string;
  specialty: string;
  sampleUrl: string;
  bio: string;
}

export interface AuthActionResult {
  ok: boolean;
  error?: string;
  requiresEmailConfirmation?: boolean;
}

interface AppStateContextValue {
  scripts: ScriptItem[];
  executors: ExecutorItem[];
  robloxClientInfo: RobloxClientInfo;
  creators: Record<string, CreatorProfile>;
  analyticsLogs: AnalyticsLogEntry[];
  withdrawals: WithdrawalRequest[];
  siteSettings: SiteSettings;
  followedCreators: string[];
  unlockedSlugs: string[];
  userVotes: Record<string, ScriptVoteType>;
  premiumModalOpen: boolean;
  setPremiumModalOpen: (open: boolean) => void;
  authSession: Session | null;
  authUser: User | null;
  authAccessToken: string | null;
  authProfile: CreatorProfile | null;
  authLoading: boolean;
  signInWithSupabase: (email: string, password: string) => Promise<AuthActionResult>;
  signUpCreatorWithSupabase: (input: CreatorApplicationInput) => Promise<AuthActionResult>;
  signOutSupabase: () => Promise<void>;
  refreshWorkspace: () => Promise<void>;
  publishScript: (draft: NewScriptInput) => ScriptItem;
  updateScript: (id: string, draft: NewScriptInput) => ScriptItem | null;
  toggleScriptPatched: (id: string) => void;
  deleteScript: (id: string) => void;
  upsertCreator: (creator: CreatorProfile) => void;
  updateCreatorProfile: (slug: string, patch: Partial<CreatorProfile>) => void;
  submitCreatorApplication: (input: CreatorApplicationInput) => CreatorProfile;
  logCreatorStats: (input: LogStatsInput) => AnalyticsLogEntry;
  requestWithdrawal: (input: RequestWithdrawalInput) => {
    ok: boolean;
    error?: string;
    request?: WithdrawalRequest;
  };
  approveWithdrawal: (id: string) => void;
  rejectWithdrawal: (id: string) => void;
  updateSiteSettings: (patch: Partial<SiteSettings>) => void;
  toggleFollowCreator: (slug: string) => void;
  trackGetScriptClick: (scriptId: string, scriptSlug: string) => void;
  markScriptUnlocked: (slug: string) => void;
  voteScript: (scriptId: string, scriptSlug: string, vote: ScriptVoteType) => void;
}

function readUnlockedSlugs(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(UNLOCKED_SCRIPTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

function readUserVotes(): Record<string, ScriptVoteType> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(SCRIPT_VOTES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const clean: Record<string, ScriptVoteType> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (v === 'like' || v === 'dislike') {
        clean[k] = v;
      }
    }
    return clean;
  } catch {
    return {};
  }
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [scripts, setScripts] = useState<ScriptItem[]>(
    isSupabaseConfigured ? [] : INITIAL_SCRIPTS
  );
  const [executors, setExecutors] = useState<ExecutorItem[]>(INITIAL_EXECUTORS);
  const [robloxClientInfo, setRobloxClientInfo] = useState<RobloxClientInfo>(
    WEAO_ROBLOX_CLIENT_INFO
  );
  const [creators, setCreators] = useState<Record<string, CreatorProfile>>(() =>
    isSupabaseConfigured ? {} : buildInitialCreators()
  );
  const [analyticsLogs, setAnalyticsLogs] = useState<AnalyticsLogEntry[]>(
    isSupabaseConfigured ? [] : INITIAL_ANALYTICS_LOGS
  );
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>(
    isSupabaseConfigured ? [] : INITIAL_WITHDRAWALS
  );
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(INITIAL_SITE_SETTINGS);
  const [followedCreators, setFollowedCreators] = useState<string[]>([]);
  const [unlockedSlugs, setUnlockedSlugs] = useState<string[]>(readUnlockedSlugs);
  const [userVotes, setUserVotes] = useState<Record<string, ScriptVoteType>>(readUserVotes);
  const [premiumModalOpen, setPremiumModalOpen] = useState(false);

  const [authSession, setAuthSession] = useState<Session | null>(null);
  const [authProfile, setAuthProfile] = useState<CreatorProfile | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);

  const loadLiveWorkspace = useCallback(async (userId?: string | null) => {
    if (!isSupabaseConfigured) return;
    const bundle = await fetchSupabaseWorkspace(userId);
    if (!bundle) return;
    setCreators(bundle.creators);
    setScripts(bundle.scripts);
    setAnalyticsLogs(bundle.analyticsLogs);
    setWithdrawals(bundle.withdrawals);
    if (bundle.siteSettings) {
      setSiteSettings(bundle.siteSettings);
    }
    setAuthProfile(bundle.ownProfile);
  }, []);

  const refreshWorkspace = useCallback(async () => {
    await loadLiveWorkspace(authSession?.user?.id ?? null);
  }, [loadLiveWorkspace, authSession?.user?.id]);

  // Live WEAO Executors + Roblox Client version fetch (falls back cleanly to INITIAL_EXECUTORS in Vite dev preview)
  useEffect(() => {
    let active = true;
    const fetchLiveExecutors = async () => {
      try {
        const res = await fetch('/api/executors');
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) return;
        const payload = (await res.json()) as {
          executors?: ExecutorItem[];
          robloxClient?: RobloxClientInfo;
        };
        if (!active) return;
        if (Array.isArray(payload.executors) && payload.executors.length > 0) {
          setExecutors(payload.executors);
        }
        if (payload.robloxClient?.version) {
          setRobloxClientInfo(payload.robloxClient);
        }
      } catch {
        // Keep bundled mock executors cleanly when offline / Vite preview
      }
    };
    void fetchLiveExecutors();
    return () => {
      active = false;
    };
  }, []);

  // Dual-mode Supabase Auth & Workspace hydration
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      return;
    }

    let mounted = true;
    supabase.auth
      .getSession()
      .then(async ({ data }) => {
        if (!mounted) return;
        const session = data.session ?? null;
        setAuthSession(session);
        await loadLiveWorkspace(session?.user?.id ?? null);
        if (mounted) setAuthLoading(false);
      })
      .catch(() => {
        if (mounted) setAuthLoading(false);
      });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthSession(session ?? null);
      void loadLiveWorkspace(session?.user?.id ?? null);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [loadLiveWorkspace]);

  const signInWithSupabase = async (
    email: string,
    password: string
  ): Promise<AuthActionResult> => {
    if (!supabase) {
      return { ok: false, error: 'Supabase is not configured.' };
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      return { ok: false, error: error.message };
    }
    await loadLiveWorkspace(data.user?.id ?? null);
    return { ok: true };
  };

  const signUpCreatorWithSupabase = async (
    input: CreatorApplicationInput
  ): Promise<AuthActionResult> => {
    if (!supabase) {
      return { ok: false, error: 'Supabase is not configured.' };
    }
    const password = input.password || '';
    if (password.length < 8) {
      return {
        ok: false,
        error: 'Create a password with at least 8 characters.',
      };
    }
    const { data, error } = await supabase.auth.signUp({
      email: input.email.trim(),
      password,
      options: {
        data: {
          display_name: input.name.trim(),
          slug: slugifyText(input.name),
          specialty: input.specialty.trim(),
          sample_url: input.sampleUrl.trim(),
          bio: input.bio.trim(),
        },
      },
    });
    if (error) {
      return { ok: false, error: error.message };
    }
    if (!data.session) {
      return { ok: true, requiresEmailConfirmation: true };
    }
    await loadLiveWorkspace(data.user?.id ?? null);
    return { ok: true };
  };

  const signOutSupabase = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setAuthSession(null);
    setAuthProfile(null);
    await loadLiveWorkspace(null);
  };

  const publishScript = (draft: NewScriptInput): ScriptItem => {
    const created = createScriptFromDraft(
      draft,
      scripts.map((s) => s.slug)
    );
    setScripts((prev) => [created, ...prev]);

    if (isSupabaseConfigured) {
      const targetCreatorId =
        (draft.authorSlug && creators[draft.authorSlug.toLowerCase()]?.id) ||
        authSession?.user?.id ||
        null;
      void insertScriptInSupabase(draft, created.slug, targetCreatorId).then(
        (dbRow) => {
          if (dbRow) {
            setScripts((prev) =>
              prev.map((item) =>
                item.id === created.id ? { ...item, id: dbRow.id } : item
              )
            );
          }
        }
      );
    }

    return created;
  };

  const updateScript = (id: string, draft: NewScriptInput): ScriptItem | null => {
    let updatedItem: ScriptItem | null = null;
    const parsedFeatures = (draft.featuresText || '')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const resolvedBadge = resolveScriptBadge(draft.badge, draft.keyless);
    const resolvedSeoTags =
      draft.seoTags && draft.seoTags.length > 0
        ? draft.seoTags
        : parseSeoTagsInput(draft.seoTagsText, draft.gameName, draft.keyless);

    setScripts((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const next: ScriptItem = {
          ...item,
          title: draft.title.trim(),
          gameName: draft.gameName.trim(),
          keyless: draft.keyless,
          badge: resolvedBadge,
          statusBadge:
            draft.badge === 'NEW' ||
            draft.badge === 'TRENDING' ||
            draft.badge === 'TOP' ||
            draft.badge === 'UPDATED'
              ? draft.badge
              : null,
          patched: draft.patched !== undefined ? draft.patched : item.patched,
          verified: draft.verified !== undefined ? draft.verified : item.verified,
          trending: resolvedBadge === 'TRENDING' || resolvedBadge === 'TOP',
          thumbnailUrl: draft.thumbnailUrl.trim() || undefined,
          luaCode: draft.luaCode.trim(),
          authorSlug: draft.authorSlug?.trim() || item.authorSlug,
          authorName: draft.authorName?.trim() || item.authorName,
          authorRole: draft.authorRole || item.authorRole,
          unlockFlow: draft.unlockFlow || item.unlockFlow,
          unlockTasks: draft.unlockTasks ?? item.unlockTasks,
          sub2UnlockLinks: draft.sub2UnlockLinks ?? item.sub2UnlockLinks,
          testedExecutors:
            draft.testedExecutors !== undefined
              ? normalizeTestedExecutors(draft.testedExecutors)
              : item.testedExecutors,
          features: parsedFeatures.length > 0 ? parsedFeatures : item.features,
          description: draft.description?.trim() || item.description,
          seoTags:
            draft.seoTags !== undefined || draft.seoTagsText !== undefined
              ? resolvedSeoTags
              : item.seoTags,
          timeAgo: 'Updated now',
        };
        updatedItem = next;
        return next;
      })
    );

    if (isSupabaseConfigured) {
      const targetCreatorId =
        (draft.authorSlug && creators[draft.authorSlug.toLowerCase()]?.id) ||
        null;
      void updateScriptInSupabase(id, draft, targetCreatorId);
    }

    return updatedItem;
  };

  const toggleScriptPatched = (id: string) => {
    let nextStatus: 'active' | 'patched' | 'pending_review' = 'active';
    setScripts((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextPatched = !item.patched;
        nextStatus = nextPatched
          ? 'patched'
          : item.verified
          ? 'active'
          : 'pending_review';
        return { ...item, patched: nextPatched };
      })
    );
    if (isSupabaseConfigured) {
      void updateScriptWorkingStatusInSupabase(id, nextStatus);
    }
  };

  const deleteScript = (id: string) => {
    setScripts((prev) => prev.filter((item) => item.id !== id));
    if (isSupabaseConfigured) {
      void deleteScriptInSupabase(id);
    }
  };

  const upsertCreator = (creator: CreatorProfile) => {
    const key = creator.slug.toLowerCase();
    setCreators((prev) => ({
      ...prev,
      [key]: { ...creator, slug: key },
    }));
    if (isSupabaseConfigured && creator.id) {
      void updateCreatorProfileInSupabase(creator.id, creator, true);
    }
  };

  const updateCreatorProfile = (slug: string, patch: Partial<CreatorProfile>) => {
    const key = slug.toLowerCase();
    const targetId = creators[key]?.id;
    setCreators((prev) => {
      const existing = prev[key];
      if (!existing) return prev;
      return {
        ...prev,
        [key]: {
          ...existing,
          ...patch,
          slug: key,
        },
      };
    });
    if (isSupabaseConfigured && targetId) {
      void updateCreatorProfileInSupabase(targetId, patch, false);
    }
  };

  const submitCreatorApplication = (input: CreatorApplicationInput): CreatorProfile => {
    const baseSlug = slugifyText(input.name) || `creator-${Date.now()}`;
    let uniqueSlug = baseSlug;
    let counter = 2;
    while (creators[uniqueSlug]) {
      uniqueSlug = `${baseSlug}-${counter}`;
      counter += 1;
    }

    const initials =
      input.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() || '')
        .join('') || 'NC';

    const profile: CreatorProfile = {
      slug: uniqueSlug,
      name: input.name.trim(),
      email: input.email.trim(),
      roleLabel: 'Applicant Creator',
      joinedDate: 'Applied Today',
      bio:
        input.bio.trim() ||
        'Roblox LuaU creator applying to join the verified HaxScripts Studio directory.',
      badgeTag: 'Pending Approval',
      totalInstalls: '0 Installs',
      rank: 'Pending Approval',
      avatarFrame: 'Cyber Blue Glow',
      lockerScriptUrl: '',
      availableBalance: 0,
      totalPaid: 0,
      followersCount: 1,
      initials,
      youtubeUrl: input.sampleUrl.trim() || siteSettings.defaultYoutubeUrl,
      discordUrl: siteSettings.defaultDiscordUrl,
      xUrl: siteSettings.siteXUrl,
      specialties: input.specialty
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    if (profile.specialties.length === 0) {
      profile.specialties = ['Roblox Luau Scripts'];
    }

    setCreators((prev) => ({
      ...prev,
      [uniqueSlug]: profile,
    }));

    return profile;
  };

  const logCreatorStats = (input: LogStatsInput): AnalyticsLogEntry => {
    const safeViews = Math.max(0, Math.round(input.views));
    const safeClicks = Math.max(0, Math.round(input.clicks));
    const safePayout = Number(Math.max(0, input.payout).toFixed(2));
    const entry: AnalyticsLogEntry = {
      id: `alog-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      creatorSlug: input.creatorSlug.toLowerCase(),
      date: input.date,
      views: safeViews,
      clicks: safeClicks,
      payout: safePayout,
    };

    setAnalyticsLogs((prev) => [...prev, entry]);

    const key = input.creatorSlug.toLowerCase();
    if (safePayout > 0) {
      setCreators((prev) => {
        const target = prev[key];
        if (!target) return prev;
        const nextBalance = Number(((target.availableBalance || 0) + safePayout).toFixed(2));
        return {
          ...prev,
          [key]: {
            ...target,
            availableBalance: nextBalance,
          },
        };
      });
    }

    const creatorId = creators[key]?.id;
    if (isSupabaseConfigured && creatorId) {
      void rpcAdminLog3DayStats(
        creatorId,
        input.date,
        safeViews,
        safeClicks,
        safePayout
      );
    }

    return entry;
  };

  const requestWithdrawal = (
    input: RequestWithdrawalInput
  ): { ok: boolean; error?: string; request?: WithdrawalRequest } => {
    const key = input.creatorSlug.toLowerCase();
    const creator = creators[key];
    if (!creator) {
      return { ok: false, error: 'Creator account not found.' };
    }

    const available = creator.availableBalance || 0;
    const validation = canRequestWithdrawal(available, input.amount, input.address);
    if (!validation.valid) {
      return { ok: false, error: validation.error };
    }

    const roundedAmount = Number(input.amount.toFixed(2));
    const today = new Date();
    const isoDate = `${today.getUTCFullYear()}-${String(today.getUTCMonth() + 1).padStart(
      2,
      '0'
    )}-${String(today.getUTCDate()).padStart(2, '0')}`;

    const request: WithdrawalRequest = {
      id: `wd-${Date.now()}`,
      creatorSlug: key,
      creatorName: creator.name,
      method: input.method,
      address: input.address.trim(),
      amount: roundedAmount,
      date: isoDate,
      status: 'Pending',
    };

    setCreators((prev) => {
      const target = prev[key];
      if (!target) return prev;
      return {
        ...prev,
        [key]: {
          ...target,
          payoutMethod: input.method,
          payoutAddress: input.address.trim(),
          availableBalance: Number(
            Math.max(0, (target.availableBalance || 0) - roundedAmount).toFixed(2)
          ),
        },
      };
    });

    setWithdrawals((prev) => [request, ...prev]);

    if (isSupabaseConfigured) {
      void rpcRequestWithdrawal(
        roundedAmount,
        input.method,
        input.address.trim()
      ).then((res) => {
        if (res.ok && res.id) {
          setWithdrawals((prev) =>
            prev.map((w) => (w.id === request.id ? { ...w, id: res.id! } : w))
          );
        }
      });
    }

    return { ok: true, request };
  };

  const approveWithdrawal = (id: string) => {
    const targetRequest = withdrawals.find((w) => w.id === id);
    if (!targetRequest || targetRequest.status !== 'Pending') return;

    setWithdrawals((prev) =>
      prev.map((w) => (w.id === id ? { ...w, status: 'Paid' } : w))
    );

    const key = targetRequest.creatorSlug.toLowerCase();
    setCreators((prev) => {
      const targetCreator = prev[key];
      if (!targetCreator) return prev;
      return {
        ...prev,
        [key]: {
          ...targetCreator,
          totalPaid: Number(
            ((targetCreator.totalPaid || 0) + targetRequest.amount).toFixed(2)
          ),
        },
      };
    });

    if (isSupabaseConfigured) {
      void rpcAdminProcessWithdrawal(id, 'paid');
    }
  };

  const rejectWithdrawal = (id: string) => {
    const targetRequest = withdrawals.find((w) => w.id === id);
    if (!targetRequest || targetRequest.status !== 'Pending') return;

    setWithdrawals((prev) =>
      prev.map((w) => (w.id === id ? { ...w, status: 'Rejected' } : w))
    );

    const key = targetRequest.creatorSlug.toLowerCase();
    setCreators((prev) => {
      const targetCreator = prev[key];
      if (!targetCreator) return prev;
      return {
        ...prev,
        [key]: {
          ...targetCreator,
          availableBalance: Number(
            ((targetCreator.availableBalance || 0) + targetRequest.amount).toFixed(2)
          ),
        },
      };
    });

    if (isSupabaseConfigured) {
      void rpcAdminProcessWithdrawal(id, 'rejected');
    }
  };

  const updateSiteSettings = (patch: Partial<SiteSettings>) => {
    setSiteSettings((prev) => ({ ...prev, ...patch }));
    if (isSupabaseConfigured) {
      void updateSiteSettingsInSupabase(patch);
    }
  };

  const toggleFollowCreator = (slug: string) => {
    const key = slug.toLowerCase();
    const isCurrentlyFollowed = followedCreators.includes(slug);
    const delta: 1 | -1 = isCurrentlyFollowed ? -1 : 1;

    setFollowedCreators((prev) =>
      isCurrentlyFollowed ? prev.filter((s) => s !== slug) : [...prev, slug]
    );

    setCreators((prev) => {
      const target = prev[key];
      if (!target) return prev;
      return {
        ...prev,
        [key]: {
          ...target,
          followersCount: Math.max(0, (target.followersCount ?? 0) + delta),
        },
      };
    });

    const creatorId = creators[key]?.id;
    if (isSupabaseConfigured && creatorId) {
      void rpcToggleCreatorFollow(creatorId, delta);
    }
  };

  const trackGetScriptClick = (scriptId: string, scriptSlug: string) => {
    if (!shouldTrackActionWithinWindow(CLICK_DEDUP_STORAGE_KEY, scriptSlug)) {
      return;
    }
    recordTrackedAction(CLICK_DEDUP_STORAGE_KEY, scriptSlug);

    setScripts((prev) =>
      prev.map((item) =>
        item.id === scriptId
          ? { ...item, getScriptClicks: (item.getScriptClicks ?? 0) + 1 }
          : item
      )
    );

    if (isSupabaseConfigured) {
      void rpcIncrementGetScriptClick(scriptId);
    }
  };

  const markScriptUnlocked = (slug: string) => {
    setUnlockedSlugs((prev) => {
      if (prev.includes(slug)) return prev;
      const next = [...prev, slug];
      try {
        window.localStorage.setItem(UNLOCKED_SCRIPTS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });

    const matched = scripts.find((s) => s.slug === slug);
    if (
      matched &&
      shouldTrackActionWithinWindow(INSTALL_DEDUP_STORAGE_KEY, slug)
    ) {
      recordTrackedAction(INSTALL_DEDUP_STORAGE_KEY, slug);
      setScripts((prev) =>
        prev.map((item) => {
          if (item.slug !== slug) return item;
          const nextInstalls = item.downloadsCount + 1;
          return {
            ...item,
            downloadsCount: nextInstalls,
            downloadsLabel: formatCompactCount(nextInstalls),
            sevenDayInstalls: (item.sevenDayInstalls ?? item.downloadsCount) + 1,
            thirtyDayInstalls: (item.thirtyDayInstalls ?? item.downloadsCount) + 1,
          };
        })
      );
      if (isSupabaseConfigured) {
        void rpcIncrementInstall(matched.id);
      }
    }
  };

  const voteScript = (scriptId: string, scriptSlug: string, nextVote: ScriptVoteType) => {
    const currentVote = userVotes[scriptSlug] ?? null;

    setScripts((prev) =>
      prev.map((item) => {
        if (item.id !== scriptId) return item;
        const transition = computeVoteTransition(
          item.likes,
          item.dislikes,
          currentVote,
          nextVote
        );
        return {
          ...item,
          likes: transition.likes,
          dislikes: transition.dislikes,
        };
      })
    );

    setUserVotes((prev) => {
      const updated = { ...prev };
      if (prev[scriptSlug] === nextVote) {
        delete updated[scriptSlug];
      } else {
        updated[scriptSlug] = nextVote;
      }
      try {
        window.localStorage.setItem(SCRIPT_VOTES_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });

    if (isSupabaseConfigured) {
      void rpcSubmitScriptVote(scriptId, nextVote, currentVote).then((res) => {
        if (!res) return;
        setScripts((prev) =>
          prev.map((item) =>
            item.id === scriptId
              ? {
                  ...item,
                  likes: res.likes_count,
                  dislikes: res.dislikes_count,
                }
              : item
          )
        );
      });
    }
  };

  return (
    <AppStateContext.Provider
      value={{
        scripts,
        executors,
        robloxClientInfo,
        creators,
        analyticsLogs,
        withdrawals,
        siteSettings,
        followedCreators,
        unlockedSlugs,
        userVotes,
        premiumModalOpen,
        setPremiumModalOpen,
        authSession,
        authUser: authSession?.user ?? null,
        authAccessToken: authSession?.access_token ?? null,
        authProfile,
        authLoading,
        signInWithSupabase,
        signUpCreatorWithSupabase,
        signOutSupabase,
        refreshWorkspace,
        publishScript,
        updateScript,
        toggleScriptPatched,
        deleteScript,
        upsertCreator,
        updateCreatorProfile,
        submitCreatorApplication,
        logCreatorStats,
        requestWithdrawal,
        approveWithdrawal,
        rejectWithdrawal,
        updateSiteSettings,
        toggleFollowCreator,
        trackGetScriptClick,
        markScriptUnlocked,
        voteScript,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used inside AppStateProvider');
  }
  return ctx;
}
