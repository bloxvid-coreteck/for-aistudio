import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BadgeCheck,
  BarChart3,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  DollarSign,
  Download,
  ExternalLink,
  Eye,
  FileCode2,
  Image as ImageIcon,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  MoreHorizontal,
  MousePointerClick,
  Pencil,
  Plus,
  PlusCircle,
  Rocket,
  Save,
  Search,
  Settings as SettingsIcon,
  Shield,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  Upload,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { AnalyticsMixChart } from '../components/AnalyticsMixChart';
import { Button3D } from '../components/Button3D';
import { Logo } from '../components/Logo';
import { PublishSuccessModal } from '../components/PublishSuccessModal';
import { ScriptCard } from '../components/ScriptCard';
import { useAppState } from '../context/AppStateContext';
import { KNOWN_ROBLOX_GAMES } from '../data/mockData';
import { isSupabaseConfigured } from '../lib/supabase';
import { uploadImageAsset } from '../lib/upload';
import type {
  AdminTimeframe,
  AvatarFrameStyle,
  CreatorProfile,
  CreatorRank,
  NewScriptInput,
  ScriptBadgeType,
  ScriptItem,
  ScriptStatusBadgeOption,
  ScriptUnlockFlow,
  UnlockTaskAction,
  UnlockTaskItem,
  UnlockTaskPlatform,
  WithdrawalStatus,
} from '../types/haxscripts';
import {
  PLATFORM_ACTIONS_MAP,
  aggregateAnalyticsChartSeries,
  computeAnalyticsKpis,
  filterAnalyticsLogs,
  formatCompactCount,
  formatCurrencyUsd,
  getDefaultUnlockTasks,
  getScriptInstallMetric,
  getTimeframeTotalInstalls,
  isValidHttpUrl,
  normalizeSeoTag,
  normalizeTestedExecutors,
  paginateItems,
  resolveScriptBadge,
  validateScriptStep1,
  validateScriptStep2,
  validateScriptStep3,
} from '../utils/filters';

type AdminTab =
  | 'overview'
  | 'scripts'
  | 'new-script'
  | 'analytics'
  | 'creators'
  | 'payouts'
  | 'settings';
type FormStep = 1 | 2 | 3;
type AuthorFilter = 'All' | 'HaxScripts' | 'Vyntrix' | 'Morynno';

const STATUS_BADGE_OPTIONS: { id: ScriptStatusBadgeOption; label: string }[] = [
  { id: 'NONE', label: 'None' },
  { id: 'NEW', label: 'NEW' },
  { id: 'TRENDING', label: 'TRENDING' },
  { id: 'TOP', label: 'TOP' },
  { id: 'UPDATED', label: 'UPDATED' },
];

const EXECUTOR_CHOICES = ['Solara', 'Delta', 'Wave', 'Synapse Z', 'Codex'];
const AUTHOR_FILTER_OPTIONS: AuthorFilter[] = ['All', 'HaxScripts', 'Vyntrix', 'Morynno'];
const TASK_PLATFORMS: UnlockTaskPlatform[] = ['YouTube', 'Discord', 'Roblox', 'TikTok'];

const UNLOCK_FLOW_OPTIONS: { id: ScriptUnlockFlow; label: string; shortTag: string }[] = [
  { id: 'sub2unlock-ogads', label: 'Sub2Unlock + Monetization', shortTag: 'Sub2Unlock + Monetization' },
  { id: 'sub2unlock', label: 'Sub2Unlock Only', shortTag: 'Sub2Unlock Only' },
  { id: 'ogads', label: 'Monetization Only', shortTag: 'Monetization Only' },
  { id: 'direct', label: 'Direct (No Locker)', shortTag: 'Direct' },
];

const UNLOCK_FLOW_TAG_MAP: Record<ScriptUnlockFlow, string> = {
  'sub2unlock-ogads': 'Sub2Unlock + Monetization',
  sub2unlock: 'Sub2Unlock Only',
  ogads: 'Monetization Only',
  direct: 'Direct',
};

const TIMEFRAME_OPTIONS: { id: AdminTimeframe; label: string }[] = [
  { id: '7d', label: 'Last 7d' },
  { id: '30d', label: 'Last 30d' },
  { id: 'all', label: 'All Time' },
];

const ANALYTICS_TIMEFRAME_OPTIONS: { id: AdminTimeframe; label: string }[] = [
  { id: '7d', label: 'Last 7 days' },
  { id: '30d', label: 'Last 30 days' },
  { id: 'all', label: 'All Time' },
];

const RANK_LABELS: Record<CreatorRank, { label: string; detail: string; pillClass: string }> = {
  Admin: {
    label: 'Admin',
    detail: 'Full CMS & Auto-Publish',
    pillClass: 'bg-[#213364] text-[#93C5FD]',
  },
  'Trusted Creator': {
    label: 'Trusted Creator',
    detail: 'Auto-Publish',
    pillClass: 'bg-[#0F3128] text-[#34D399]',
  },
  Standard: {
    label: 'Standard Creator',
    detail: 'Needs Review',
    pillClass: 'bg-[#292314] text-[#FACC15]',
  },
  'Pending Approval': {
    label: 'Pending Approval',
    detail: 'Awaiting Admin',
    pillClass: 'bg-[#262038] text-[#C4B5FD]',
  },
  Suspended: {
    label: 'Suspended',
    detail: 'Publishing Locked',
    pillClass: 'bg-[#3A1620] text-[#FDA4AF]',
  },
};

const AVATAR_FRAME_RING_CLASS: Record<AvatarFrameStyle, string> = {
  'Cyber Blue Glow': 'ring-2 ring-[#3B82F6] shadow-[0_0_16px_rgba(59,130,246,0.5)]',
  'Partner Gold': 'ring-2 ring-[#FACC15] shadow-[0_0_16px_rgba(250,204,21,0.42)]',
  Emerald: 'ring-2 ring-[#10B981] shadow-[0_0_16px_rgba(16,185,129,0.45)]',
};

function getTodayIsoDate(): string {
  const now = new Date();
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}-${String(
    now.getUTCDate()
  ).padStart(2, '0')}`;
}

export function AdminPage() {
  const {
    scripts,
    creators,
    analyticsLogs,
    withdrawals,
    siteSettings,
    publishScript,
    updateScript,
    toggleScriptPatched,
    deleteScript,
    upsertCreator,
    logCreatorStats,
    approveWithdrawal,
    rejectWithdrawal,
    updateSiteSettings,
    authAccessToken,
    authProfile,
    authLoading,
    signInWithSupabase,
    signOutSupabase,
  } = useAppState();

  const [demoAuthenticated, setDemoAuthenticated] = useState(false);
  const [loginEmail, setLoginEmail] = useState(
    isSupabaseConfigured ? '' : 'admin@haxscripts.dev'
  );
  const [loginPassword, setLoginPassword] = useState(
    isSupabaseConfigured ? '' : '••••••••••••'
  );
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [thumbUploadStatus, setThumbUploadStatus] = useState<string | null>(null);
  const [thumbUploadError, setThumbUploadError] = useState<string | null>(null);

  const isAdminSession = isSupabaseConfigured
    ? authProfile?.rank === 'Admin'
    : demoAuthenticated;

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [overviewTimeframe, setOverviewTimeframe] = useState<AdminTimeframe>('all');
  const [tableSearch, setTableSearch] = useState('');
  const [authorFilter, setAuthorFilter] = useState<AuthorFilter>('All');

  // Analytics & Payouts State
  const [analyticsCreatorFilter, setAnalyticsCreatorFilter] = useState<string>('all');
  const [analyticsTimeframe, setAnalyticsTimeframe] = useState<AdminTimeframe>('30d');
  const [logStatsModalOpen, setLogStatsModalOpen] = useState(false);
  const [logStatsCreatorSlug, setLogStatsCreatorSlug] = useState<string>('vyntrix');
  const [logStatsDate, setLogStatsDate] = useState<string>(getTodayIsoDate);
  const [logStatsViews, setLogStatsViews] = useState<string>('4200');
  const [logStatsClicks, setLogStatsClicks] = useState<string>('1100');
  const [logStatsPayout, setLogStatsPayout] = useState<string>('18.50');
  const [logStatsToast, setLogStatsToast] = useState<string | null>(null);
  const [payoutStatusFilter, setPayoutStatusFilter] = useState<'All' | WithdrawalStatus>('All');
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

  // 3-Tab New / Edit Script State (Required fields start empty for new scripts)
  const [formStep, setFormStep] = useState<FormStep>(1);
  const [editingScriptId, setEditingScriptId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [gameName, setGameName] = useState('');
  const [gameDropdownOpen, setGameDropdownOpen] = useState(false);
  const [assignedAuthorKey, setAssignedAuthorKey] = useState<string>('haxscripts');
  const [keyless, setKeyless] = useState(true);
  const [statusBadge, setStatusBadge] = useState<ScriptStatusBadgeOption>('NONE');
  const [patched, setPatched] = useState(false);
  const [testedExecutors, setTestedExecutors] = useState<string[]>([]);
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [isDraggingThumb, setIsDraggingThumb] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [luaCode, setLuaCode] = useState('');
  const [description, setDescription] = useState('');
  const [featuresText, setFeaturesText] = useState('');
  const [seoTags, setSeoTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [unlockFlow, setUnlockFlow] = useState<ScriptUnlockFlow>('sub2unlock-ogads');
  const [unlockTasks, setUnlockTasks] = useState<UnlockTaskItem[]>([]);

  const [stepAttempted, setStepAttempted] = useState<{ 1: boolean; 2: boolean; 3: boolean }>({
    1: false,
    2: false,
    3: false,
  });
  const [publishModalState, setPublishModalState] = useState<{
    open: boolean;
    slug: string | null;
    title: string;
    isEditing: boolean;
  }>({ open: false, slug: null, title: '', isEditing: false });
  const [draftSavedMsg, setDraftSavedMsg] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);
  const [openMoreMenuId, setOpenMoreMenuId] = useState<string | null>(null);
  const [copiedLinkId, setCopiedLinkId] = useState<string | null>(null);
  const [tablePage, setTablePage] = useState<number>(1);
  const [tablePageSize, setTablePageSize] = useState<5 | 10 | 20>(5);

  const objectUrlRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const copyLinkTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.title = 'Admin CMS | HaxScripts';
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
      if (copyLinkTimerRef.current !== null) {
        window.clearTimeout(copyLinkTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!mobilePreviewOpen && !mobileMoreOpen && !logStatsModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobilePreviewOpen(false);
        setMobileMoreOpen(false);
        setLogStatsModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobilePreviewOpen, mobileMoreOpen, logStatsModalOpen]);

  useEffect(() => {
    if (!openMoreMenuId) return;
    const handleMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-more-menu-root]')) return;
      setOpenMoreMenuId(null);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMoreMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMoreMenuId]);

  useEffect(() => {
    setTablePage(1);
  }, [tableSearch, authorFilter, tablePageSize]);

  // Creator Editor State (Admin Controls Only)
  const [editingCreator, setEditingCreator] = useState<CreatorProfile | null>(null);

  // Settings Draft State
  const [settingsDraft, setSettingsDraft] = useState(siteSettings);
  const [settingsSaved, setSettingsSaved] = useState(false);

  useEffect(() => {
    setSettingsDraft(siteSettings);
  }, [siteSettings]);

  const allKnownGames = useMemo(() => {
    const set = new Set<string>(KNOWN_ROBLOX_GAMES);
    for (const s of scripts) {
      if (s.gameName.trim()) set.add(s.gameName.trim());
    }
    return Array.from(set);
  }, [scripts]);

  const matchingGames = useMemo(() => {
    const q = gameName.trim().toLowerCase();
    if (!q) return allKnownGames.slice(0, 8);
    return allKnownGames.filter((g) => g.toLowerCase().includes(q)).slice(0, 8);
  }, [allKnownGames, gameName]);

  const hasExactGameMatch = useMemo(() => {
    const q = gameName.trim().toLowerCase();
    if (!q) return true;
    return allKnownGames.some((g) => g.toLowerCase() === q);
  }, [allKnownGames, gameName]);

  const creatorAssignmentChoices = useMemo(() => {
    const list: {
      key: string;
      label: string;
      authorSlug: string;
      authorName: string;
      authorRole: 'ADMIN' | 'Partner';
    }[] = [
      {
        key: 'haxscripts',
        label: 'HaxScripts (ADMIN)',
        authorSlug: 'vyntrix',
        authorName: 'HaxScripts - ADMIN',
        authorRole: 'ADMIN',
      },
    ];
    for (const c of Object.values(creators)) {
      list.push({
        key: c.slug,
        label: `${c.name} (${c.rank === 'Admin' ? 'ADMIN' : 'Partner'})`,
        authorSlug: c.slug,
        authorName: `${c.name} - ${c.rank === 'Admin' ? 'ADMIN' : 'Partner'}`,
        authorRole: c.rank === 'Admin' ? 'ADMIN' : 'Partner',
      });
    }
    return list;
  }, [creators]);

  const selectedAuthorMeta = useMemo(
    () =>
      creatorAssignmentChoices.find((c) => c.key === assignedAuthorKey) ??
      creatorAssignmentChoices[0],
    [creatorAssignmentChoices, assignedAuthorKey]
  );

  const effectiveTestedExecutors = useMemo(
    () => normalizeTestedExecutors(testedExecutors),
    [testedExecutors]
  );

  const previewBadge: ScriptBadgeType = useMemo(
    () => resolveScriptBadge(statusBadge, keyless),
    [statusBadge, keyless]
  );

  const livePreviewScript: ScriptItem = useMemo(
    () => ({
      id: editingScriptId || 'preview-card',
      slug: 'preview-card',
      title: title.trim() || 'Untitled Roblox Script',
      gameName: gameName.trim() || 'Roblox Experience',
      timeAgo: 'Just now',
      createdAtEpoch: Date.now(),
      badge: previewBadge,
      patched,
      keyless,
      verified: true,
      trending: previewBadge === 'TRENDING' || previewBadge === 'TOP',
      likes: 498,
      dislikes: 21,
      downloadsCount: 14800,
      downloadsLabel: '14.8k',
      authorName: selectedAuthorMeta.authorName,
      authorSlug: selectedAuthorMeta.authorSlug,
      authorRole: selectedAuthorMeta.authorRole,
      unlockFlow,
      unlockTasks,
      seoTags,
      thumbnailUrl: thumbnailUrl.trim() || undefined,
      thumbnailTheme: 'blox-fruits',
      testedExecutors: effectiveTestedExecutors,
      features: featuresText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean),
      description: description.trim() || 'Live admin preview card.',
      luaCode,
    }),
    [
      editingScriptId,
      title,
      gameName,
      previewBadge,
      patched,
      keyless,
      selectedAuthorMeta,
      unlockFlow,
      unlockTasks,
      seoTags,
      thumbnailUrl,
      effectiveTestedExecutors,
      featuresText,
      description,
      luaCode,
    ]
  );

  const step1Check = useMemo(() => validateScriptStep1(title, gameName), [title, gameName]);
  const step2Check = useMemo(() => validateScriptStep2(luaCode, description), [luaCode, description]);
  const step3Check = useMemo(
    () => validateScriptStep3(unlockFlow, unlockTasks),
    [unlockFlow, unlockTasks]
  );

  const isStep2Unlocked = Boolean(editingScriptId) || step1Check.valid;
  const isStep3Unlocked = Boolean(editingScriptId) || (step1Check.valid && step2Check.valid);
  const isFormReadyToPublish = step1Check.valid && step2Check.valid && step3Check.valid;
  const monetizationEnabled = unlockFlow === 'sub2unlock-ogads' || unlockFlow === 'ogads';

  const totalInstalls = useMemo(
    () => getTimeframeTotalInstalls(scripts, overviewTimeframe),
    [scripts, overviewTimeframe]
  );

  const pendingApprovalsCount = useMemo(
    () => scripts.filter((s) => !s.verified).length,
    [scripts]
  );

  const pendingWithdrawalsCount = useMemo(
    () => withdrawals.filter((w) => w.status === 'Pending').length,
    [withdrawals]
  );

  const pendingApplicationsCount = useMemo(
    () =>
      Object.values(creators).filter((c) => c.rank === 'Pending Approval').length,
    [creators]
  );

  const filteredAnalyticsLogs = useMemo(
    () => filterAnalyticsLogs(analyticsLogs, analyticsCreatorFilter, analyticsTimeframe),
    [analyticsLogs, analyticsCreatorFilter, analyticsTimeframe]
  );

  const analyticsChartSeries = useMemo(
    () => aggregateAnalyticsChartSeries(filteredAnalyticsLogs),
    [filteredAnalyticsLogs]
  );

  const analyticsKpis = useMemo(
    () => computeAnalyticsKpis(filteredAnalyticsLogs, creators, analyticsCreatorFilter),
    [filteredAnalyticsLogs, creators, analyticsCreatorFilter]
  );

  const filteredWithdrawals = useMemo(() => {
    if (payoutStatusFilter === 'All') return withdrawals;
    return withdrawals.filter((w) => w.status === payoutStatusFilter);
  }, [withdrawals, payoutStatusFilter]);

  const filteredTableScripts = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    return scripts.filter((s) => {
      if (authorFilter === 'HaxScripts') {
        if (!s.authorName.toLowerCase().includes('haxscripts') && s.authorRole !== 'ADMIN') {
          return false;
        }
      } else if (authorFilter === 'Vyntrix') {
        if (s.authorSlug !== 'vyntrix') return false;
      } else if (authorFilter === 'Morynno') {
        if (s.authorSlug !== 'morynno') return false;
      }

      if (!q) return true;
      return `${s.title} ${s.gameName} ${s.authorName} ${s.badge}`.toLowerCase().includes(q);
    });
  }, [scripts, tableSearch, authorFilter]);

  const paginatedScripts = useMemo(
    () => paginateItems(filteredTableScripts, tablePage, tablePageSize),
    [filteredTableScripts, tablePage, tablePageSize]
  );

  const handleCopyScriptLink = (script: ScriptItem) => {
    setCopiedLinkId(script.id);
    if (copyLinkTimerRef.current !== null) {
      window.clearTimeout(copyLinkTimerRef.current);
    }
    copyLinkTimerRef.current = window.setTimeout(() => {
      setCopiedLinkId(null);
    }, 2000);

    try {
      const shareUrl = `${window.location.origin}/script/${script.slug}`;
      void navigator.clipboard?.writeText(shareUrl)?.catch(() => {});
    } catch {
      // Ignore clipboard permission errors in restricted contexts
    }
  };

  const resetScriptDraft = () => {
    setFormStep(1);
    setEditingScriptId(null);
    setTitle('');
    setGameName('');
    setAssignedAuthorKey('haxscripts');
    setKeyless(true);
    setStatusBadge('NONE');
    setPatched(false);
    setTestedExecutors([]);
    setThumbnailUrl('');
    setUploadedFileName(null);
    setUnlockFlow('sub2unlock-ogads');
    setUnlockTasks([]);
    setDescription('');
    setFeaturesText('');
    setSeoTags([]);
    setTagInput('');
    setLuaCode('');
    setStepAttempted({ 1: false, 2: false, 3: false });
    setDraftSavedMsg(false);
  };

  const openScriptInEditor = (script: ScriptItem) => {
    setFormStep(1);
    setEditingScriptId(script.id);
    setTitle(script.title);
    setGameName(script.gameName);
    setAssignedAuthorKey(
      script.authorName.toLowerCase().includes('haxscripts') ? 'haxscripts' : script.authorSlug
    );
    setKeyless(script.keyless);
    setStatusBadge(script.badge === 'NO KEY' ? 'NONE' : script.badge);
    setPatched(Boolean(script.patched));
    setTestedExecutors(
      script.testedExecutors.filter((exec) => exec !== 'Untested')
    );
    setThumbnailUrl(script.thumbnailUrl || '');
    setUploadedFileName(script.thumbnailUrl ? 'Current Thumbnail' : null);
    setUnlockFlow(script.unlockFlow || 'sub2unlock-ogads');
    setUnlockTasks(
      script.unlockTasks && script.unlockTasks.length > 0
        ? script.unlockTasks
        : getDefaultUnlockTasks(script)
    );
    setDescription(script.description);
    setFeaturesText(script.features.join('\n'));
    setSeoTags(script.seoTags || []);
    setTagInput('');
    setLuaCode(script.luaCode);
    setStepAttempted({ 1: false, 2: false, 3: false });
    setDraftSavedMsg(false);
    setActiveTab('new-script');
  };

  const handleToggleTestedExecutor = (name: string) => {
    setTestedExecutors((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const handleApplyImageFile = async (file: File | undefined) => {
    if (!file) return;
    setThumbUploadError(null);
    setThumbUploadStatus('Uploading image...');

    const result = await uploadImageAsset(file, 'thumbnails', authAccessToken);
    setThumbUploadStatus(null);

    if (!result.ok || !result.url) {
      setThumbUploadError(result.error || 'Could not upload image.');
      return;
    }

    if (objectUrlRef.current && objectUrlRef.current !== result.url) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    if (result.isLocalPreview) {
      objectUrlRef.current = result.url;
    }
    setThumbnailUrl(result.url);
    setUploadedFileName(file.name);
  };

  const handleRemoveThumbnail = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setThumbnailUrl('');
    setUploadedFileName(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // YouTube-style SEO Tag Chip Helpers
  const commitTagChip = (raw: string) => {
    const normalized = normalizeSeoTag(raw);
    if (!normalized) return;
    setSeoTags((prev) => (prev.includes(normalized) ? prev : [...prev, normalized]));
  };

  const handleTagInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      if (tagInput.trim()) {
        commitTagChip(tagInput);
        setTagInput('');
      }
    } else if (e.key === 'Backspace' && tagInput === '' && seoTags.length > 0) {
      e.preventDefault();
      setSeoTags((prev) => prev.slice(0, -1));
    }
  };

  // Dynamic Sub2Unlock Task Builder Helpers
  const handleAddUnlockTask = () => {
    setUnlockTasks((prev) => [
      ...prev,
      {
        id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        platform: 'YouTube',
        action: 'Subscribe',
        url: siteSettings.defaultYoutubeUrl,
      },
    ]);
  };

  const handleChangeTaskPlatform = (id: string, platform: UnlockTaskPlatform) => {
    const validActions = PLATFORM_ACTIONS_MAP[platform];
    setUnlockTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              platform,
              action: validActions.includes(task.action) ? task.action : validActions[0],
            }
          : task
      )
    );
  };

  const handleUpdateTaskField = (
    id: string,
    patch: Partial<Pick<UnlockTaskItem, 'action' | 'url'>>
  ) => {
    setUnlockTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, ...patch } : task))
    );
  };

  const handleMoveTask = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= unlockTasks.length) return;
    setUnlockTasks((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  const handleDeleteTask = (id: string) => {
    setUnlockTasks((prev) => prev.filter((task) => task.id !== id));
  };

  const handleToggleMonetization = () => {
    setUnlockFlow((prev) => {
      if (prev === 'sub2unlock-ogads') return 'sub2unlock';
      if (prev === 'ogads') return 'direct';
      if (prev === 'sub2unlock') return 'sub2unlock-ogads';
      return 'ogads';
    });
  };

  const handleNextStep = () => {
    if (formStep === 1) {
      if (!step1Check.valid) {
        setStepAttempted((prev) => ({ ...prev, 1: true }));
        return;
      }
      setStepAttempted((prev) => ({ ...prev, 1: false }));
      setFormStep(2);
      return;
    }

    if (formStep === 2) {
      if (!step2Check.valid) {
        setStepAttempted((prev) => ({ ...prev, 2: true }));
        return;
      }
      setStepAttempted((prev) => ({ ...prev, 2: false }));
      setFormStep(3);
    }
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();

    if (!step1Check.valid) {
      setStepAttempted((prev) => ({ ...prev, 1: true }));
      setFormStep(1);
      return;
    }
    if (!step2Check.valid) {
      setStepAttempted((prev) => ({ ...prev, 2: true }));
      setFormStep(2);
      return;
    }
    if (!step3Check.valid) {
      setStepAttempted((prev) => ({ ...prev, 3: true }));
      setFormStep(3);
      return;
    }

    let finalTags = [...seoTags];
    if (tagInput.trim()) {
      const extra = normalizeSeoTag(tagInput);
      if (extra && !finalTags.includes(extra)) {
        finalTags = [...finalTags, extra];
        setSeoTags(finalTags);
      }
      setTagInput('');
    }

    const draft: NewScriptInput = {
      title,
      gameName,
      keyless,
      badge: statusBadge,
      patched,
      thumbnailUrl,
      luaCode,
      featuresText,
      description,
      seoTags: finalTags,
      authorSlug: selectedAuthorMeta.authorSlug,
      authorName: selectedAuthorMeta.authorName,
      authorRole: selectedAuthorMeta.authorRole,
      testedExecutors: effectiveTestedExecutors,
      unlockFlow,
      unlockTasks,
    };

    setStepAttempted({ 1: false, 2: false, 3: false });
    setDraftSavedMsg(false);

    if (editingScriptId) {
      const updated = updateScript(editingScriptId, { ...draft, verified: true });
      if (updated) {
        setPublishModalState({
          open: true,
          slug: updated.slug,
          title: updated.title,
          isEditing: true,
        });
      }
    } else {
      const created = publishScript({ ...draft, verified: true });
      setPublishModalState({
        open: true,
        slug: created.slug,
        title: created.title,
        isEditing: false,
      });
    }
  };

  const handleSaveDraft = () => {
    setDraftSavedMsg(true);
    window.setTimeout(() => setDraftSavedMsg(false), 2600);
  };

  const handleCopyEditorCode = async () => {
    try {
      await navigator.clipboard?.writeText(luaCode);
    } catch {
      // Ignore if clipboard blocked
    }
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  const openLogStatsModal = (creatorSlug = 'vyntrix') => {
    setLogStatsCreatorSlug(creatorSlug);
    setLogStatsDate(getTodayIsoDate());
    setLogStatsViews('4200');
    setLogStatsClicks('1100');
    setLogStatsPayout('18.50');
    setLogStatsModalOpen(true);
  };

  const handleSubmitLogStats = (e: React.FormEvent) => {
    e.preventDefault();
    const views = Number(logStatsViews) || 0;
    const clicks = Number(logStatsClicks) || 0;
    const payout = Number(logStatsPayout) || 0;
    logCreatorStats({
      creatorSlug: logStatsCreatorSlug,
      date: logStatsDate || getTodayIsoDate(),
      views,
      clicks,
      payout,
    });
    const targetName =
      logStatsCreatorSlug === 'haxscripts'
        ? 'HaxScripts'
        : creators[logStatsCreatorSlug]?.name || logStatsCreatorSlug;
    setLogStatsToast(
      `Logged ${views.toLocaleString()} views, ${clicks.toLocaleString()} clicks & +${formatCurrencyUsd(
        payout
      )} balance for ${targetName}.`
    );
    setLogStatsModalOpen(false);
    window.setTimeout(() => setLogStatsToast(null), 3500);
  };

  const saveCreatorForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCreator) return;
    const nextRank = editingCreator.rank || 'Standard';
    upsertCreator({
      ...editingCreator,
      rank: nextRank,
      lockerScriptUrl: editingCreator.lockerScriptUrl?.trim() || '',
      badgeTag: RANK_LABELS[nextRank].label,
    });
    setEditingCreator(null);
  };

  const toggleCreatorRankQuick = (creator: CreatorProfile) => {
    const current = creator.rank || 'Trusted Creator';
    const cycle: CreatorRank[] = [
      'Pending Approval',
      'Standard',
      'Trusted Creator',
      'Suspended',
    ];
    const currentIdx = cycle.indexOf(current);
    const nextRank = cycle[(currentIdx + 1) % cycle.length];
    upsertCreator({
      ...creator,
      rank: nextRank,
      badgeTag: RANK_LABELS[nextRank].label,
    });
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSiteSettings(settingsDraft);
    setSettingsSaved(true);
    window.setTimeout(() => setSettingsSaved(false), 2500);
  };

  const sidebarNavItems: {
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badgeCount?: number;
  }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'scripts', label: 'All Scripts', icon: FileCode2 },
    {
      id: 'new-script',
      label: editingScriptId ? 'Edit Script' : 'New Script',
      icon: PlusCircle,
    },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    {
      id: 'creators',
      label: 'Creators & Ranks',
      icon: Users,
      badgeCount: pendingApplicationsCount,
    },
    {
      id: 'payouts',
      label: 'Payouts',
      icon: Wallet,
      badgeCount: pendingWithdrawalsCount,
    },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  const mobilePrimaryItems: {
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'scripts', label: 'Scripts', icon: FileCode2 },
    { id: 'new-script', label: editingScriptId ? 'Edit' : '+ New', icon: PlusCircle },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  ];

  const isMoreTabActive =
    activeTab === 'creators' || activeTab === 'payouts' || activeTab === 'settings';

  const sectionTitleMap: Record<AdminTab, string> = {
    overview: 'Overview',
    scripts: 'All Scripts',
    'new-script': editingScriptId ? 'Edit Script' : 'New Script',
    analytics: 'Analytics',
    creators: 'Creators & Ranks',
    payouts: 'Payouts',
    settings: 'Settings',
  };

  const handleAdminSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!isSupabaseConfigured) {
      setDemoAuthenticated(true);
      return;
    }
    setAuthSubmitting(true);
    const res = await signInWithSupabase(loginEmail, loginPassword);
    setAuthSubmitting(false);
    if (!res.ok) {
      setAuthError(res.error || 'Sign in failed.');
    }
  };

  const handleAdminSignOut = () => {
    if (isSupabaseConfigured) {
      void signOutSupabase();
    } else {
      setDemoAuthenticated(false);
    }
  };

  // ADMIN LOGIN GATE (Dual-Mode: Real Supabase Auth when configured, Demo Admin in offline preview)
  if (isSupabaseConfigured && authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#090C14] text-sm font-semibold text-[#94A3B8]">
        Checking admin session...
      </div>
    );
  }

  if (!isAdminSession) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#090C14] px-4 py-12 text-[#F8FAFC]">
        <div className="w-full max-w-md rounded-2xl bg-[#141A29] p-6 shadow-[0_20px_54px_rgba(0,0,0,0.7)] sm:p-8">
          <div className="flex items-center justify-between">
            <Logo showAdminTag />
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1B2338] px-3 py-1 text-[11px] font-bold text-[#93C5FD]">
              <Lock className="h-3 w-3 text-[#60A5FA]" aria-hidden="true" />
              <span>CMS Gate</span>
            </span>
          </div>

          <h1 className="mt-6 text-2xl font-extrabold tracking-tight text-white">
            Admin Sign-In
          </h1>
          <p className="mt-1.5 text-sm text-[#94A3B8]">
            Sign in to publish scripts, manage creator payouts, and review 3-day site analytics.
          </p>

          {isSupabaseConfigured && authProfile && authProfile.rank !== 'Admin' && (
            <div className="mt-4 rounded-xl bg-[#3A1620] p-3.5 text-xs text-[#FDA4AF]">
              <p className="font-bold">Admin access required</p>
              <p className="mt-1">
                Signed in as {authProfile.name} ({authProfile.rank}). Only Admin accounts can enter
                the CMS.
              </p>
              <button
                type="button"
                onClick={handleAdminSignOut}
                className="mt-2 rounded-lg bg-[#141A29] px-3 py-1.5 font-bold text-white hover:bg-[#1B2338] cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          )}

          {authError && (
            <div className="mt-4 rounded-xl bg-[#3A1620] px-3.5 py-2.5 text-xs font-semibold text-[#FCA5A5]">
              {authError}
            </div>
          )}

          <form onSubmit={handleAdminSignIn} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-login-email" className="block text-xs font-semibold text-[#CBD5E1]">
                Admin Email
              </label>
              <input
                id="admin-login-email"
                type="email"
                required={isSupabaseConfigured}
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@haxscripts.com"
                className="mt-1.5 w-full rounded-xl bg-[#1B2338] px-3.5 py-2.5 text-sm text-white placeholder-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
              />
            </div>

            <div>
              <label htmlFor="admin-login-password" className="block text-xs font-semibold text-[#CBD5E1]">
                Password
              </label>
              <input
                id="admin-login-password"
                type="password"
                required={isSupabaseConfigured}
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter admin password"
                className="mt-1.5 w-full rounded-xl bg-[#1B2338] px-3.5 py-2.5 text-sm text-white placeholder-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
              />
            </div>

            <div className="pt-2">
              <Button3D
                type="submit"
                variant="primary"
                size="lg"
                disabled={authSubmitting}
                className="w-full"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>
                  {authSubmitting
                    ? 'Signing In...'
                    : isSupabaseConfigured
                    ? 'Sign In to Admin CMS'
                    : 'Enter Demo Admin'}
                </span>
              </Button3D>
            </div>
          </form>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 pt-4 text-xs text-[#94A3B8]">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 font-semibold text-[#60A5FA] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Live Site</span>
            </Link>
            <Link
              to="/studio"
              className="inline-flex items-center gap-1 font-semibold text-[#34D399] hover:text-white"
            >
              <span>Open Creator Studio</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#090C14] text-[#F8FAFC]">
      {/* Desktop Left Sidebar (#0D121E, 7 items, zero 1px wireframe borders) */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between bg-[#0D121E] p-4 lg:flex">
        <div>
          <Link to="/" className="inline-block px-2 py-1">
            <Logo showAdminTag />
          </Link>

          <nav aria-label="Admin navigation" className="mt-8 space-y-1.5">
            {sidebarNavItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === 'new-script' && editingScriptId) {
                      resetScriptDraft();
                    }
                    setActiveTab(item.id);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-b from-[#5B7BFF] to-[#3651D4] text-white shadow-[0_6px_20px_rgba(67,97,238,0.45)]'
                      : 'text-[#94A3B8] hover:bg-[#141A29] hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {item.badgeCount && item.badgeCount > 0 ? (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold tabular-nums ${
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-[#292314] text-[#FACC15]'
                      }`}
                    >
                      {item.badgeCount}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 pt-4">
          <Link
            to="/studio"
            className="flex items-center justify-between rounded-xl bg-[#141A29] px-3.5 py-2.5 text-xs font-semibold text-[#34D399] transition-colors hover:bg-[#1B2338] hover:text-white"
          >
            <span>Creator Studio</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-xl bg-[#141A29] px-3.5 py-2.5 text-xs font-semibold text-[#CBD5E1] transition-colors hover:bg-[#1B2338] hover:text-white"
          >
            <ArrowLeft className="h-4 w-4 text-[#60A5FA]" aria-hidden="true" />
            <span>Back to Live Site</span>
          </Link>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="bg-[#0D121E] px-4 py-3.5 sm:px-8">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5 text-xs text-[#94A3B8]">
              <Link to="/" className="shrink-0 font-bold text-white lg:hidden">
                HaxScripts
              </Link>
              <span className="hidden rounded bg-[#1B2338] px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#93C5FD] lg:inline-block">
                ADMIN
              </span>
              <span className="hidden text-[#475569] lg:inline">/</span>
              <span className="truncate font-semibold text-white">
                {sectionTitleMap[activeTab]}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <Link
                to="/"
                className="inline-flex items-center gap-1 rounded-full bg-[#1B2338] px-3 py-1.5 text-xs font-semibold text-[#93C5FD] transition-colors hover:bg-[#232E4A] hover:text-white lg:hidden"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Live Site</span>
              </Link>

              <div className="hidden items-center gap-2 rounded-full bg-[#141A29] px-3 py-1.5 text-xs font-semibold text-[#E2E8F0] sm:flex">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#1E2E5C] text-[10px] font-extrabold text-[#60A5FA]">
                  HS
                </span>
                <span>HaxScripts • ADMIN</span>
                <BadgeCheck className="h-3.5 w-3.5 text-[#3B82F6]" aria-hidden="true" />
              </div>

              <button
                type="button"
                onClick={handleAdminSignOut}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1B2338] px-3 py-1.5 text-xs font-semibold text-[#CBD5E1] transition-colors hover:bg-[#24304D] hover:text-white cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5 text-[#94A3B8]" aria-hidden="true" />
                <span>Log Out</span>
              </button>
            </div>
          </div>
        </header>

        {/* Viewport */}
        <main className="flex-1 p-4 pb-36 sm:p-6 sm:pb-36 lg:p-8">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-extrabold text-white">CMS Overview</h1>
                  <p className="mt-1 text-sm text-[#94A3B8]">
                    Real-time directory metrics for scripts, installs, approvals, and creators.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {/* Segmented Timeframe Filter */}
                  <div
                    role="group"
                    aria-label="Metrics timeframe filter"
                    className="inline-flex items-center rounded-xl bg-[#141A29] p-1 shadow-[0_6px_18px_rgba(0,0,0,0.4)]"
                  >
                    {TIMEFRAME_OPTIONS.map((tf) => {
                      const active = overviewTimeframe === tf.id;
                      return (
                        <button
                          key={tf.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setOverviewTimeframe(tf.id)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-gradient-to-b from-[#5B7BFF] to-[#3651D4] text-white shadow-[0_3px_10px_rgba(67,97,238,0.45)]'
                              : 'text-[#94A3B8] hover:text-white'
                          }`}
                        >
                          {tf.label}
                        </button>
                      );
                    })}
                  </div>

                  <Button3D
                    variant="primary"
                    size="md"
                    onClick={() => {
                      resetScriptDraft();
                      setActiveTab('new-script');
                    }}
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>New Script</span>
                  </Button3D>
                </div>
              </div>

              {/* 4 Borderless Solid #141A29 Stat Cards ONLY (2x2 on mobile, 4-col on desktop) */}
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <div className="rounded-2xl bg-[#141A29] p-4 shadow-[0_12px_28px_rgba(0,0,0,0.48)] sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#94A3B8]">Total Scripts</span>
                    <FileCode2 className="h-4 w-4 shrink-0 text-[#60A5FA]" aria-hidden="true" />
                  </div>
                  <p className="mt-2.5 text-2xl font-extrabold text-white tabular-nums sm:text-3xl">
                    {scripts.length}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#141A29] p-4 shadow-[0_12px_28px_rgba(0,0,0,0.48)] sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#94A3B8]">
                      Total Installs ({overviewTimeframe === 'all' ? 'All Time' : overviewTimeframe})
                    </span>
                    <Download className="h-4 w-4 shrink-0 text-[#34D399]" aria-hidden="true" />
                  </div>
                  <p
                    data-testid="overview-total-installs"
                    className="mt-2.5 text-2xl font-extrabold text-white tabular-nums sm:text-3xl"
                  >
                    {formatCompactCount(totalInstalls)}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#141A29] p-4 shadow-[0_12px_28px_rgba(0,0,0,0.48)] sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#94A3B8]">Pending Approvals</span>
                    <Clock
                      className={`h-4 w-4 shrink-0 ${
                        pendingApprovalsCount > 0 ? 'text-[#FACC15]' : 'text-[#10B981]'
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <p
                      className={`text-2xl font-extrabold tabular-nums sm:text-3xl ${
                        pendingApprovalsCount > 0 ? 'text-[#FACC15]' : 'text-[#10B981]'
                      }`}
                    >
                      {pendingApprovalsCount}
                    </p>
                    <span className="text-xs font-medium text-[#94A3B8]">
                      {pendingApprovalsCount === 0 ? 'All clear' : 'Awaiting review'}
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#141A29] p-4 shadow-[0_12px_28px_rgba(0,0,0,0.48)] sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#94A3B8]">Verified Creators</span>
                    <Users className="h-4 w-4 shrink-0 text-[#60A5FA]" aria-hidden="true" />
                  </div>
                  <p className="mt-2.5 text-2xl font-extrabold text-white tabular-nums sm:text-3xl">
                    {Object.keys(creators).length}
                  </p>
                </div>
              </div>

              {/* Decluttered Recent Scripts List (3 neat lines per row; Flow & Conv % live in All Scripts) */}
              <div className="rounded-2xl bg-[#141A29] shadow-[0_12px_28px_rgba(0,0,0,0.48)]">
                <div className="flex items-center justify-between rounded-t-2xl bg-[#1B2338] px-5 py-3.5">
                  <h2 className="text-sm font-bold text-white">Recent Scripts</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('scripts')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#60A5FA] hover:text-white cursor-pointer"
                  >
                    <span>Manage All</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
                <div className="divide-y divide-[#1B2338]">
                  {scripts.slice(0, 6).map((s) => {
                    const metric = getScriptInstallMetric(s, overviewTimeframe);
                    const isCopied = copiedLinkId === s.id;
                    const isMenuOpen = openMoreMenuId === s.id;
                    return (
                      <div
                        key={s.id}
                        className="flex flex-col gap-2.5 px-5 py-4 transition-colors last:rounded-b-2xl hover:bg-[#192136]"
                      >
                        {/* Line 1: Bold Title + optional Patched / Pending Review pill */}
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="min-w-0 text-sm font-bold text-white">{s.title}</p>
                          {!s.verified && (
                            <span className="rounded-full bg-[#292314] px-2 py-0.5 text-[10px] font-extrabold tracking-wide text-[#FACC15]">
                              Pending Review
                            </span>
                          )}
                          {s.patched && (
                            <span className="rounded-full bg-[#3A1620] px-2 py-0.5 text-[10px] font-extrabold tracking-wide text-[#FDA4AF]">
                              Patched
                            </span>
                          )}
                        </div>

                        {/* Line 2: Game · Creator · Time + Installs · Likes · Dislikes */}
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#94A3B8]">
                          <span>
                            {s.gameName} · {s.authorName} · {s.timeAgo}
                          </span>
                          <span aria-hidden="true" className="hidden text-[#475569] sm:inline">
                            ·
                          </span>
                          <span className="inline-flex items-center gap-2.5 font-semibold tabular-nums">
                            <span className="inline-flex items-center gap-1 text-[#CBD5E1]">
                              <Download className="h-3 w-3 text-[#34D399]" aria-hidden="true" />
                              <span>{metric.installsLabel}</span>
                            </span>
                            <span className="inline-flex items-center gap-1 text-[#34D399]">
                              <ThumbsUp className="h-3 w-3" aria-hidden="true" />
                              <span>{s.likes}</span>
                            </span>
                            <span className="inline-flex items-center gap-1 text-[#FCA5A5]">
                              <ThumbsDown className="h-3 w-3" aria-hidden="true" />
                              <span>{s.dislikes}</span>
                            </span>
                          </span>
                        </div>

                        {/* Line 3: Single-row action bar (Copy Link, Edit, ••• More) */}
                        <div className="flex items-center gap-2 pt-0.5">
                          <button
                            type="button"
                            onClick={() => handleCopyScriptLink(s)}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                              isCopied
                                ? 'bg-[#0F3128] text-[#34D399]'
                                : 'bg-[#1B2338] text-[#CBD5E1] hover:bg-[#24304D] hover:text-white'
                            }`}
                          >
                            {isCopied ? (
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

                          <button
                            type="button"
                            onClick={() => openScriptInEditor(s)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B2338] px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#4361EE] cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>

                          <div className="relative" data-more-menu-root>
                            <button
                              type="button"
                              aria-haspopup="menu"
                              aria-expanded={isMenuOpen}
                              aria-label={`More actions for ${s.title}`}
                              onClick={() =>
                                setOpenMoreMenuId((prev) => (prev === s.id ? null : s.id))
                              }
                              className={`inline-flex items-center justify-center rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                                isMenuOpen
                                  ? 'bg-[#263252] text-white'
                                  : 'bg-[#1B2338] text-[#CBD5E1] hover:bg-[#24304D] hover:text-white'
                              }`}
                            >
                              <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                            </button>

                            {isMenuOpen && (
                              <div
                                role="menu"
                                aria-label={`Actions for ${s.title}`}
                                className="absolute left-0 z-30 mt-1.5 w-44 rounded-xl bg-[#1B2338] p-1.5 shadow-[0_16px_36px_rgba(0,0,0,0.75)]"
                              >
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    toggleScriptPatched(s.id);
                                    setOpenMoreMenuId(null);
                                  }}
                                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-semibold text-[#E2E8F0] transition-colors hover:bg-[#263252] hover:text-white cursor-pointer"
                                >
                                  <span>{s.patched ? 'Unmark Patched' : 'Mark Patched'}</span>
                                  {s.patched && (
                                    <Check className="h-3.5 w-3.5 text-[#FDA4AF]" aria-hidden="true" />
                                  )}
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    deleteScript(s.id);
                                    setOpenMoreMenuId(null);
                                  }}
                                  className="mt-0.5 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-[#FCA5A5] transition-colors hover:bg-[#3A1620] hover:text-white cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Delete</span>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ALL SCRIPTS */}
          {activeTab === 'scripts' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-2xl font-extrabold text-white">
                  All Scripts ({filteredTableScripts.length})
                </h1>
                <Button3D
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    resetScriptDraft();
                    setActiveTab('new-script');
                  }}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>New Script</span>
                </Button3D>
              </div>

              {/* Search + Author Filter Bar */}
              <div className="flex flex-col gap-3 rounded-2xl bg-[#141A29] p-4 shadow-[0_12px_28px_rgba(0,0,0,0.48)] lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-nowrap items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
                  {AUTHOR_FILTER_OPTIONS.map((author) => {
                    const active = authorFilter === author;
                    return (
                      <button
                        key={author}
                        type="button"
                        onClick={() => setAuthorFilter(author)}
                        className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                          active
                            ? 'bg-gradient-to-b from-[#5B7BFF] to-[#3651D4] text-white shadow-[0_3px_0_#1C2E85]'
                            : 'bg-[#1B2338] text-[#CBD5E1] hover:bg-[#232D47] hover:text-white'
                        }`}
                      >
                        {author}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center rounded-xl bg-[#1B2338] px-3.5 py-2 lg:w-72">
                  <Search className="mr-2 h-4 w-4 shrink-0 text-[#60A5FA]" aria-hidden="true" />
                  <input
                    type="search"
                    value={tableSearch}
                    onChange={(e) => setTableSearch(e.target.value)}
                    placeholder="Search title, game, author..."
                    aria-label="Filter scripts table"
                    className="w-full bg-transparent text-xs text-white placeholder-[#64748B] focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-2xl bg-[#141A29] shadow-[0_12px_28px_rgba(0,0,0,0.48)]">
                <div className="overflow-x-auto scrollbar-thin rounded-t-2xl">
                  <table className="w-full min-w-[900px] text-left text-xs">
                    <thead className="bg-[#1B2338] text-[#94A3B8]">
                      <tr>
                        <th className="min-w-[230px] px-4 py-3.5 font-semibold sm:min-w-[260px]">
                          Script
                        </th>
                        <th className="px-4 py-3.5 font-semibold">Installs</th>
                        <th className="px-4 py-3.5 font-semibold">Votes</th>
                        <th className="px-4 py-3.5 font-semibold">Unlock Flow</th>
                        <th className="px-4 py-3.5 font-semibold">Conv %</th>
                        <th className="px-4 py-3.5 font-semibold">Status</th>
                        <th className="px-4 py-3.5 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1B2338]">
                      {paginatedScripts.items.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-4 py-8 text-center text-xs text-[#94A3B8]">
                            No scripts matched your search or author filter.
                          </td>
                        </tr>
                      ) : (
                        paginatedScripts.items.map((item) => {
                          const metric = getScriptInstallMetric(item, overviewTimeframe);
                          const isCopied = copiedLinkId === item.id;
                          return (
                            <tr key={item.id} className="transition-colors hover:bg-[#192136]">
                              <td className="min-w-[230px] px-4 py-3.5 sm:min-w-[260px]">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-bold text-white">{item.title}</span>
                                  {item.patched && (
                                    <span className="rounded-full bg-[#3A1620] px-2 py-0.5 text-[10px] font-extrabold text-[#FDA4AF]">
                                      PATCHED
                                    </span>
                                  )}
                                </div>
                                <div className="mt-0.5 text-[11px] text-[#94A3B8]">
                                  {item.gameName} · {item.authorName}
                                </div>
                              </td>
                              <td className="px-4 py-3.5 font-semibold text-[#E2E8F0] tabular-nums whitespace-nowrap">
                                <span className="inline-flex items-center gap-1">
                                  <Download className="h-3.5 w-3.5 text-[#34D399]" aria-hidden="true" />
                                  <span>{metric.installsLabel}</span>
                                </span>
                              </td>
                              <td className="px-4 py-3.5 tabular-nums whitespace-nowrap">
                                <div className="inline-flex items-center gap-2.5 font-semibold">
                                  <span className="inline-flex items-center gap-1 text-[#34D399]">
                                    <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>{item.likes}</span>
                                  </span>
                                  <span className="inline-flex items-center gap-1 text-[#FCA5A5]">
                                    <ThumbsDown className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>{item.dislikes}</span>
                                  </span>
                                </div>
                              </td>
                              <td className="px-4 py-3.5">
                                <span className="inline-block whitespace-nowrap rounded-full bg-[#1B2338] px-2.5 py-0.5 font-semibold text-[#93C5FD]">
                                  {UNLOCK_FLOW_TAG_MAP[item.unlockFlow || 'sub2unlock-ogads']}
                                </span>
                              </td>
                              <td className="px-4 py-3.5 font-semibold text-[#94A3B8] tabular-nums whitespace-nowrap">
                                {metric.convPercent}%
                              </td>
                              <td className="px-4 py-3.5">
                                <div className="flex items-center gap-1.5 whitespace-nowrap">
                                  {!item.verified && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateScript(item.id, {
                                          title: item.title,
                                          gameName: item.gameName,
                                          keyless: item.keyless,
                                          badge: item.badge,
                                          patched: item.patched,
                                          verified: true,
                                          thumbnailUrl: item.thumbnailUrl || '',
                                          luaCode: item.luaCode,
                                        })
                                      }
                                      className="inline-flex items-center gap-1 rounded-full bg-[#292314] px-2.5 py-0.5 font-semibold text-[#FACC15] transition-colors hover:bg-[#0F3128] hover:text-[#34D399] cursor-pointer"
                                      title="Approve & publish live"
                                    >
                                      <Clock className="h-3 w-3" aria-hidden="true" />
                                      <span>Approve Pending</span>
                                    </button>
                                  )}
                                  <span
                                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold ${
                                      item.keyless
                                        ? 'bg-[#0F3128] text-[#34D399]'
                                        : 'bg-[#292314] text-[#FACC15]'
                                    }`}
                                  >
                                    <KeyRound className="h-3 w-3" aria-hidden="true" />
                                    <span>{item.keyless ? 'No Key' : 'Key'}</span>
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => toggleScriptPatched(item.id)}
                                    className={`rounded-full px-2.5 py-0.5 font-semibold transition-colors cursor-pointer ${
                                      item.patched
                                        ? 'bg-[#3A1620] text-[#FDA4AF] hover:bg-[#4F1D2B]'
                                        : 'bg-[#1B2338] text-[#94A3B8] hover:bg-[#24304D] hover:text-white'
                                    }`}
                                  >
                                    {item.patched ? 'Patched' : 'Mark Patched'}
                                  </button>
                                </div>
                              </td>
                              <td className="px-4 py-3.5 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => openScriptInEditor(item)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-[#1B2338] px-2.5 py-1.5 font-semibold text-white transition-colors hover:bg-[#4361EE] cursor-pointer"
                                  >
                                    <Pencil className="h-3 w-3" aria-hidden="true" />
                                    <span>Edit</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleCopyScriptLink(item)}
                                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-semibold transition-colors cursor-pointer ${
                                      isCopied
                                        ? 'bg-[#0F3128] text-[#34D399]'
                                        : 'bg-[#1B2338] text-[#CBD5E1] hover:bg-[#24304D] hover:text-white'
                                    }`}
                                  >
                                    {isCopied ? (
                                      <>
                                        <Check className="h-3 w-3 text-[#34D399]" aria-hidden="true" />
                                        <span>Copied!</span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="h-3 w-3 text-[#60A5FA]" aria-hidden="true" />
                                        <span>Copy Link</span>
                                      </>
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => deleteScript(item.id)}
                                    aria-label={`Remove ${item.title}`}
                                    className="inline-flex items-center rounded-lg bg-[#2A1419] p-1.5 text-[#FCA5A5] transition-colors hover:bg-[#DC2626] hover:text-white cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Footer (Items per page: 5 / 10 / 20, range counter, Prev / Next) */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-b-2xl bg-[#101624] px-4 py-3 text-xs text-[#94A3B8]">
                  <div className="flex items-center gap-2">
                    <label htmlFor="all-scripts-page-size" className="font-medium text-[#94A3B8]">
                      Items per page:
                    </label>
                    <select
                      id="all-scripts-page-size"
                      value={tablePageSize}
                      onChange={(e) => setTablePageSize(Number(e.target.value) as 5 | 10 | 20)}
                      className="rounded-lg bg-[#1B2338] px-2.5 py-1 text-xs font-semibold text-white focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                    >
                      <option value={5}>5</option>
                      <option value={10}>10</option>
                      <option value={20}>20</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-[#CBD5E1] tabular-nums">
                      {paginatedScripts.rangeLabel}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label="Previous page"
                        disabled={paginatedScripts.page <= 1}
                        onClick={() => setTablePage(Math.max(1, paginatedScripts.page - 1))}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#1B2338] text-[#CBD5E1] transition-colors hover:bg-[#24304D] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label="Next page"
                        disabled={paginatedScripts.page >= paginatedScripts.totalPages}
                        onClick={() =>
                          setTablePage(Math.min(paginatedScripts.totalPages, paginatedScripts.page + 1))
                        }
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#1B2338] text-[#CBD5E1] transition-colors hover:bg-[#24304D] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: NEW SCRIPT / EDIT SCRIPT (3-TAB ZERO-SCROLL FLOW + STICKY LIVE PREVIEW) */}
          {activeTab === 'new-script' && (
            <div>
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
                    {editingScriptId ? 'Edit Script Release' : 'Publish New Script'}
                  </h1>
                  <p className="mt-1 text-sm text-[#94A3B8]">
                    Complete the 3 compact steps on the left while monitoring the live card on the
                    right.
                  </p>
                </div>

                {editingScriptId && (
                  <Button3D variant="secondary" size="sm" onClick={resetScriptDraft}>
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Cancel Edit</span>
                  </Button3D>
                )}
              </div>

              {draftSavedMsg && (
                <div className="mb-6 flex items-center gap-2.5 rounded-2xl bg-[#1B2338] px-5 py-3 text-sm font-semibold text-[#93C5FD]">
                  <Save className="h-4 w-4 text-[#60A5FA]" aria-hidden="true" />
                  <span>Draft saved to local session state.</span>
                </div>
              )}

              <form
                id="admin-script-form"
                onSubmit={handlePublish}
                className="grid grid-cols-1 gap-6 lg:grid-cols-12"
              >
                {/* Left Column: 3-Tab Stepper Form */}
                <div className="flex flex-col justify-between rounded-2xl bg-[#141A29] p-5 shadow-[0_12px_28px_rgba(0,0,0,0.48)] sm:p-6 lg:col-span-7">
                  <div>
                    {/* 3-Step Tab Bar (Sequential locking on New Script) */}
                    <div
                      role="tablist"
                      aria-label="Script editor steps"
                      className="mb-6 grid grid-cols-3 gap-1.5 rounded-xl bg-[#0B0F19] p-1.5 sm:gap-2"
                    >
                      {(
                        [
                          {
                            step: 1 as FormStep,
                            shortLabel: '1. Basics',
                            label: '1. Basics & Media',
                            unlocked: true,
                          },
                          {
                            step: 2 as FormStep,
                            shortLabel: '2. Code',
                            label: '2. Code & SEO',
                            unlocked: isStep2Unlocked,
                          },
                          {
                            step: 3 as FormStep,
                            shortLabel: '3. Unlock',
                            label: '3. Unlock Tasks',
                            unlocked: isStep3Unlocked,
                          },
                        ] as const
                      ).map((tab) => {
                        const active = formStep === tab.step;
                        return (
                          <button
                            key={tab.step}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            disabled={!tab.unlocked}
                            onClick={() => {
                              if (tab.unlocked) setFormStep(tab.step);
                            }}
                            className={`inline-flex items-center justify-center gap-1 rounded-lg px-1.5 py-2 text-[11px] font-bold whitespace-nowrap transition-all sm:gap-1.5 sm:px-2.5 sm:text-xs ${
                              active
                                ? 'bg-gradient-to-b from-[#5B7BFF] to-[#3651D4] text-white shadow-[0_4px_12px_rgba(67,97,238,0.4)] cursor-pointer'
                                : tab.unlocked
                                ? 'text-[#CBD5E1] hover:bg-[#1B2338] hover:text-white cursor-pointer'
                                : 'text-[#475569] opacity-55 cursor-not-allowed'
                            }`}
                          >
                            {!tab.unlocked && <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />}
                            <span className="sm:hidden">{tab.shortLabel}</span>
                            <span className="hidden sm:inline">{tab.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* FORM TAB 1: BASICS & MEDIA */}
                    {formStep === 1 && (
                      <div className="space-y-5">
                        <div>
                          <label
                            htmlFor="admin-script-title"
                            className="block text-xs font-semibold text-[#CBD5E1]"
                          >
                            Script Title <span className="text-[#FCA5A5]">*</span>
                          </label>
                          <input
                            id="admin-script-title"
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g. Blox Fruits - Auto-Farm & Raid Masters v4.8"
                            className="mt-1.5 w-full rounded-xl bg-[#1B2338] px-3.5 py-2.5 text-sm text-white placeholder-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                          />
                          {stepAttempted[1] && step1Check.errors.title && (
                            <p className="mt-1 text-xs font-medium text-[#FCA5A5]">
                              {step1Check.errors.title}
                            </p>
                          )}
                        </div>

                        {/* Roblox Game Name Autocomplete */}
                        <div className="relative">
                          <label
                            htmlFor="admin-game-name"
                            className="block text-xs font-semibold text-[#CBD5E1]"
                          >
                            Roblox Game Name <span className="text-[#FCA5A5]">*</span>
                          </label>
                          <div className="relative mt-1.5">
                            <input
                              id="admin-game-name"
                              type="text"
                              value={gameName}
                              autoComplete="off"
                              onFocus={() => setGameDropdownOpen(true)}
                              onBlur={() => {
                                window.setTimeout(() => setGameDropdownOpen(false), 140);
                              }}
                              onChange={(e) => {
                                setGameName(e.target.value);
                                setGameDropdownOpen(true);
                              }}
                              placeholder="Type to search or add a Roblox game..."
                              className="w-full rounded-xl bg-[#1B2338] px-3.5 py-2.5 pr-9 text-sm text-white placeholder-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                            />
                            <ChevronDown
                              className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                              aria-hidden="true"
                            />
                          </div>
                          {stepAttempted[1] && step1Check.errors.gameName && (
                            <p className="mt-1 text-xs font-medium text-[#FCA5A5]">
                              {step1Check.errors.gameName}
                            </p>
                          )}

                          {gameDropdownOpen && (
                            <div
                              role="listbox"
                              aria-label="Matching Roblox games"
                              className="absolute z-30 mt-1.5 max-h-52 w-full overflow-y-auto rounded-xl bg-[#1B2338] p-1.5 shadow-[0_14px_34px_rgba(0,0,0,0.7)]"
                            >
                              {matchingGames.map((game) => (
                                <button
                                  key={game}
                                  type="button"
                                  onMouseDown={(e) => {
                                    e.preventDefault();
                                    setGameName(game);
                                    setGameDropdownOpen(false);
                                  }}
                                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-semibold text-[#E2E8F0] hover:bg-[#263252] hover:text-white cursor-pointer"
                                >
                                  <span>{game}</span>
                                  {game.toLowerCase() === gameName.trim().toLowerCase() && (
                                    <Check className="h-3.5 w-3.5 text-[#34D399]" aria-hidden="true" />
                                  )}
                                </button>
                              ))}

                              {!hasExactGameMatch && gameName.trim() && (
                                <button
                                  type="button"
                                  onMouseDown={(e) => {
                                    e.preventDefault();
                                    setGameName(gameName.trim());
                                    setGameDropdownOpen(false);
                                  }}
                                  className="mt-1 flex w-full items-center gap-1.5 rounded-lg bg-[#213364] px-3 py-2 text-left text-xs font-bold text-[#93C5FD] hover:bg-[#2B4282] hover:text-white cursor-pointer"
                                >
                                  <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  <span>Use &quot;{gameName.trim()}&quot;</span>
                                </button>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Key System + Tested Executors */}
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                          <div>
                            <span className="block text-xs font-semibold text-[#CBD5E1]">
                              Key System
                            </span>
                            <div className="mt-2 inline-flex rounded-xl bg-[#0B0F19] p-1">
                              <button
                                type="button"
                                onClick={() => setKeyless(true)}
                                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                                  keyless
                                    ? 'bg-[#4361EE] text-white'
                                    : 'text-[#94A3B8] hover:text-white'
                                }`}
                              >
                                No Key
                              </button>
                              <button
                                type="button"
                                onClick={() => setKeyless(false)}
                                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                                  !keyless
                                    ? 'bg-[#4361EE] text-white'
                                    : 'text-[#94A3B8] hover:text-white'
                                }`}
                              >
                                Key Required
                              </button>
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-[#CBD5E1]">
                                Tested Executors
                              </span>
                              {testedExecutors.length === 0 && (
                                <span className="rounded-full bg-[#1B2338] px-2 py-0.5 text-[10px] font-bold text-[#93C5FD]">
                                  Default: Untested
                                </span>
                              )}
                            </div>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {EXECUTOR_CHOICES.map((execName) => {
                                const selected = testedExecutors.includes(execName);
                                return (
                                  <button
                                    key={execName}
                                    type="button"
                                    onClick={() => handleToggleTestedExecutor(execName)}
                                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold cursor-pointer transition-all ${
                                      selected
                                        ? 'bg-[#0F3128] text-[#34D399]'
                                        : 'bg-[#1B2338] text-[#94A3B8] hover:bg-[#24304D] hover:text-white'
                                    }`}
                                  >
                                    {selected && <Check className="h-3 w-3" aria-hidden="true" />}
                                    <span>{execName}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>

                        {/* Admin-Only Controls Group */}
                        <div className="rounded-xl bg-[#0B0F19] p-4">
                          <div className="mb-3 flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#93C5FD]">
                              <Shield className="h-3.5 w-3.5 text-[#3B82F6]" aria-hidden="true" />
                              <span>Admin Only Controls</span>
                            </span>
                            <span className="rounded-full bg-[#1B2338] px-2.5 py-0.5 text-[10px] font-semibold text-[#94A3B8]">
                              Hidden in Creator Studio
                            </span>
                          </div>

                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                              <label
                                htmlFor="admin-assign-creator"
                                className="block text-xs font-semibold text-[#CBD5E1]"
                              >
                                Assign Creator
                              </label>
                              <select
                                id="admin-assign-creator"
                                value={assignedAuthorKey}
                                onChange={(e) => setAssignedAuthorKey(e.target.value)}
                                className="mt-1.5 w-full rounded-xl bg-[#1B2338] px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                              >
                                {creatorAssignmentChoices.map((c) => (
                                  <option key={c.key} value={c.key}>
                                    {c.label}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <span className="block text-xs font-semibold text-[#CBD5E1]">
                                Status Badge
                              </span>
                              <div className="mt-1.5 flex flex-wrap gap-1.5">
                                {STATUS_BADGE_OPTIONS.map((b) => {
                                  const active = statusBadge === b.id;
                                  return (
                                    <button
                                      key={b.id}
                                      type="button"
                                      onClick={() => setStatusBadge(b.id)}
                                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer transition-all ${
                                        active
                                          ? 'bg-[#4361EE] text-white shadow-[0_2px_0_#1C2E85]'
                                          : 'bg-[#1B2338] text-[#94A3B8] hover:bg-[#24304D] hover:text-white'
                                      }`}
                                    >
                                      {b.label}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-2">
                            <span className="text-xs font-semibold text-[#CBD5E1]">
                              Script Working Status
                            </span>
                            <div className="inline-flex rounded-xl bg-[#141A29] p-1">
                              <button
                                type="button"
                                onClick={() => setPatched(false)}
                                className={`rounded-lg px-3 py-1 text-xs font-semibold cursor-pointer transition-colors ${
                                  !patched
                                    ? 'bg-[#0F3128] text-[#34D399]'
                                    : 'text-[#94A3B8] hover:text-white'
                                }`}
                              >
                                Active
                              </button>
                              <button
                                type="button"
                                onClick={() => setPatched(true)}
                                className={`rounded-lg px-3 py-1 text-xs font-semibold cursor-pointer transition-colors ${
                                  patched
                                    ? 'bg-[#3A1620] text-[#FDA4AF]'
                                    : 'text-[#94A3B8] hover:text-white'
                                }`}
                              >
                                Patched
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Pure Click-to-Upload .png Thumbnail Box */}
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#CBD5E1]">
                              Thumbnail Image (.png, .jpg, .webp)
                            </span>
                            {thumbnailUrl ? (
                              <button
                                type="button"
                                onClick={handleRemoveThumbnail}
                                className="inline-flex items-center gap-1 rounded-full bg-[#2A1419] px-2.5 py-0.5 text-[11px] font-bold text-[#FCA5A5] hover:bg-[#DC2626] hover:text-white cursor-pointer"
                              >
                                <Trash2 className="h-3 w-3" aria-hidden="true" />
                                <span>Remove Thumbnail</span>
                              </button>
                            ) : (
                              <span className="rounded-full bg-[#1B2338] px-2.5 py-0.5 text-[11px] font-semibold text-[#93C5FD]">
                                Using Default HaxScripts Banner
                              </span>
                            )}
                          </div>

                          <label
                            onDragOver={(e) => {
                              e.preventDefault();
                              setIsDraggingThumb(true);
                            }}
                            onDragLeave={() => setIsDraggingThumb(false)}
                            onDrop={(e) => {
                              e.preventDefault();
                              setIsDraggingThumb(false);
                              handleApplyImageFile(e.dataTransfer.files?.[0]);
                            }}
                            className={`mt-2 flex cursor-pointer items-center gap-4 rounded-xl p-4 transition-colors ${
                              isDraggingThumb
                                ? 'bg-[#1F2D52]'
                                : 'bg-[#0B0F19] hover:bg-[#101728]'
                            }`}
                          >
                            <div className="h-16 w-28 shrink-0 overflow-hidden rounded-xl bg-[#141A29]">
                              {thumbnailUrl ? (
                                <img
                                  src={thumbnailUrl}
                                  alt="Uploaded thumbnail preview"
                                  referrerPolicy="no-referrer"
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-[#64748B]">
                                  <ImageIcon className="h-5 w-5" />
                                </div>
                              )}
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                                <Upload className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
                                <span>
                                  {uploadedFileName
                                    ? uploadedFileName
                                    : 'Click or drop .png / .jpg / .webp'}
                                </span>
                              </div>
                              <p className="mt-1 text-[11px] text-[#94A3B8]">
                                {thumbUploadStatus
                                  ? thumbUploadStatus
                                  : 'Leave empty to automatically render the HaxScripts cyber-blue banner.'}
                              </p>
                              {thumbUploadError && (
                                <p className="mt-1 text-[11px] font-semibold text-[#FCA5A5]">
                                  {thumbUploadError}
                                </p>
                              )}
                            </div>

                            <input
                              ref={fileInputRef}
                              type="file"
                              accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                              onChange={(e) => {
                                void handleApplyImageFile(e.target.files?.[0]);
                              }}
                              className="sr-only"
                            />
                          </label>
                        </div>
                      </div>
                    )}

                    {/* FORM TAB 2: CODE & SEO */}
                    {formStep === 2 && (
                      <div className="space-y-5">
                        {/* Recessed #0B0F19 JetBrains Mono Lua Editor */}
                        <div>
                          <div className="flex items-center justify-between">
                            <label
                              htmlFor="admin-lua-editor"
                              className="text-xs font-semibold text-[#CBD5E1]"
                            >
                              Lua Code Editor <span className="text-[#FCA5A5]">*</span>
                            </label>
                            <button
                              type="button"
                              onClick={handleCopyEditorCode}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B2338] px-2.5 py-1 text-[11px] font-semibold text-[#CBD5E1] hover:bg-[#24304D] hover:text-white cursor-pointer"
                            >
                              {copiedCode ? (
                                <>
                                  <Check className="h-3 w-3 text-[#10B981]" aria-hidden="true" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3 text-[#60A5FA]" aria-hidden="true" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                          <textarea
                            id="admin-lua-editor"
                            rows={7}
                            value={luaCode}
                            onChange={(e) => setLuaCode(e.target.value)}
                            placeholder={'loadstring(game:HttpGet("https://..."))()'}
                            spellCheck={false}
                            className="mt-2 w-full rounded-xl bg-[#0B0F19] p-3.5 font-mono text-xs leading-6 text-[#93C5FD] placeholder-[#475569] focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                          />
                          {stepAttempted[2] && step2Check.errors.luaCode && (
                            <p className="mt-1 text-xs font-medium text-[#FCA5A5]">
                              {step2Check.errors.luaCode}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="admin-overview-desc"
                            className="block text-xs font-semibold text-[#CBD5E1]"
                          >
                            Overview &amp; SEO Description <span className="text-[#FCA5A5]">*</span>
                          </label>
                          <textarea
                            id="admin-overview-desc"
                            rows={2}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Describe what this script automates and how it executes..."
                            className="mt-1.5 w-full rounded-xl bg-[#1B2338] p-3 text-xs leading-relaxed text-white placeholder-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                          />
                          {stepAttempted[2] && step2Check.errors.description && (
                            <p className="mt-1 text-xs font-medium text-[#FCA5A5]">
                              {step2Check.errors.description}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="admin-features-list"
                            className="block text-xs font-semibold text-[#CBD5E1]"
                          >
                            Features Checklist (1 per line)
                          </label>
                          <textarea
                            id="admin-features-list"
                            rows={3}
                            value={featuresText}
                            onChange={(e) => setFeaturesText(e.target.value)}
                            placeholder="Auto Farm&#10;Anti-AFK&#10;Silent Aim"
                            className="mt-1.5 w-full rounded-xl bg-[#1B2338] p-3 text-xs leading-relaxed text-white placeholder-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                          />
                        </div>

                        {/* YouTube-Style Tag Chip Input */}
                        <div>
                          <label
                            htmlFor="admin-seo-tag-chip-input"
                            className="block text-xs font-semibold text-[#CBD5E1]"
                          >
                            SEO Tags (press Enter or comma to add)
                          </label>
                          <div className="mt-1.5 flex min-h-[46px] flex-wrap items-center gap-1.5 rounded-xl bg-[#1B2338] px-3 py-2 focus-within:ring-2 focus-within:ring-[#4361EE]">
                            {seoTags.map((tag) => (
                              <span
                                key={tag}
                                className="inline-flex items-center gap-1 rounded-full bg-[#243254] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#93C5FD]"
                              >
                                <span>{tag}</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setSeoTags((prev) => prev.filter((item) => item !== tag))
                                  }
                                  aria-label={`Remove ${tag}`}
                                  className="rounded-full p-0.5 text-[#94A3B8] hover:bg-[#364875] hover:text-white cursor-pointer"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </span>
                            ))}
                            <input
                              id="admin-seo-tag-chip-input"
                              type="text"
                              value={tagInput}
                              onChange={(e) => setTagInput(e.target.value)}
                              onKeyDown={handleTagInputKeyDown}
                              onBlur={() => {
                                if (tagInput.trim()) {
                                  commitTagChip(tagInput);
                                  setTagInput('');
                                }
                              }}
                              placeholder="Type tag & press Enter..."
                              className="min-w-[140px] flex-1 bg-transparent font-mono text-xs text-white placeholder-[#64748B] focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* FORM TAB 3: UNLOCK TASKS */}
                    {formStep === 3 && (
                      <div className="space-y-5">
                        {/* Admin-Only Monetization Switch */}
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#0B0F19] p-4">
                          <div>
                            <div className="flex items-center gap-2">
                              <Shield className="h-3.5 w-3.5 text-[#3B82F6]" aria-hidden="true" />
                              <span className="text-xs font-bold text-white">
                                Monetization Enabled
                              </span>
                              <span className="rounded-full bg-[#1B2338] px-2 py-0.5 text-[10px] font-semibold text-[#94A3B8]">
                                Admin Only
                              </span>
                            </div>
                            <p className="mt-1 text-[11px] text-[#94A3B8]">
                              Toggle Step 2 verification monetization on or off independently of
                              creator Sub2Unlock tasks.
                            </p>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={monetizationEnabled}
                            aria-label="Monetization Enabled"
                            onClick={handleToggleMonetization}
                            className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                              monetizationEnabled
                                ? 'bg-[#0F3128] text-[#34D399]'
                                : 'bg-[#1B2338] text-[#94A3B8] hover:text-white'
                            }`}
                          >
                            <span>{monetizationEnabled ? 'ON' : 'OFF'}</span>
                          </button>
                        </div>

                        <div className="rounded-xl bg-[#0B0F19] p-4">
                          <span className="block text-xs font-semibold text-[#CBD5E1]">
                            Unlock Flow
                          </span>
                          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {UNLOCK_FLOW_OPTIONS.map((flow) => {
                              const active = unlockFlow === flow.id;
                              return (
                                <button
                                  key={flow.id}
                                  type="button"
                                  onClick={() => setUnlockFlow(flow.id)}
                                  className={`rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition-all cursor-pointer ${
                                    active
                                      ? 'bg-[#4361EE] text-white shadow-[0_3px_0_#1C2E85]'
                                      : 'bg-[#1B2338] text-[#CBD5E1] hover:bg-[#232D47]'
                                  }`}
                                >
                                  {flow.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {(unlockFlow === 'sub2unlock-ogads' || unlockFlow === 'sub2unlock') ? (
                          <div className="space-y-3 rounded-xl bg-[#0B0F19] p-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <h2 className="text-xs font-bold text-white">
                                  Creator Sub2Unlock Task Builder
                                </h2>
                                <p className="mt-0.5 text-[11px] text-[#94A3B8]">
                                  Add, reorder, or remove creator tasks shown in UnlockModal Step 1.
                                </p>
                              </div>
                              <Button3D
                                type="button"
                                variant="secondary"
                                size="sm"
                                onClick={handleAddUnlockTask}
                              >
                                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Add Task</span>
                              </Button3D>
                            </div>

                            {unlockTasks.length === 0 ? (
                              <div className="rounded-xl bg-[#141A29] p-4 text-center text-xs text-[#94A3B8]">
                                No tasks configured yet. Click <strong>+ Add Task</strong> to add a
                                YouTube, Discord, Roblox, or TikTok task.
                              </div>
                            ) : (
                              <div className="space-y-2.5">
                                {unlockTasks.map((task, idx) => {
                                  const availableActions = PLATFORM_ACTIONS_MAP[task.platform];
                                  const urlValid = isValidHttpUrl(task.url);
                                  return (
                                    <div
                                      key={task.id}
                                      className="rounded-xl bg-[#141A29] p-3"
                                    >
                                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12 sm:items-center">
                                        <div className="sm:col-span-3">
                                          <label
                                            htmlFor={`task-platform-${task.id}`}
                                            className="sr-only"
                                          >
                                            Platform
                                          </label>
                                          <select
                                            id={`task-platform-${task.id}`}
                                            value={task.platform}
                                            onChange={(e) =>
                                              handleChangeTaskPlatform(
                                                task.id,
                                                e.target.value as UnlockTaskPlatform
                                              )
                                            }
                                            className="w-full rounded-lg bg-[#1B2338] px-2.5 py-2 text-xs font-semibold text-white focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                                          >
                                            {TASK_PLATFORMS.map((plat) => (
                                              <option key={plat} value={plat}>
                                                {plat}
                                              </option>
                                            ))}
                                          </select>
                                        </div>

                                        <div className="sm:col-span-3">
                                          <label
                                            htmlFor={`task-action-${task.id}`}
                                            className="sr-only"
                                          >
                                            Action
                                          </label>
                                          <select
                                            id={`task-action-${task.id}`}
                                            value={task.action}
                                            onChange={(e) =>
                                              handleUpdateTaskField(task.id, {
                                                action: e.target.value as UnlockTaskAction,
                                              })
                                            }
                                            className="w-full rounded-lg bg-[#1B2338] px-2.5 py-2 text-xs font-semibold text-white focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                                          >
                                            {availableActions.map((act) => (
                                              <option key={act} value={act}>
                                                {act}
                                              </option>
                                            ))}
                                          </select>
                                        </div>

                                        <div className="sm:col-span-4">
                                          <label
                                            htmlFor={`task-url-${task.id}`}
                                            className="sr-only"
                                          >
                                            Task URL
                                          </label>
                                          <input
                                            id={`task-url-${task.id}`}
                                            type="url"
                                            value={task.url}
                                            onChange={(e) =>
                                              handleUpdateTaskField(task.id, {
                                                url: e.target.value,
                                              })
                                            }
                                            placeholder="https://..."
                                            className={`w-full rounded-lg bg-[#1B2338] px-2.5 py-2 text-xs text-white placeholder-[#64748B] focus:outline-none focus:ring-2 ${
                                              urlValid ? 'focus:ring-[#4361EE]' : 'ring-1 ring-[#FCA5A5] focus:ring-[#FCA5A5]'
                                            }`}
                                          />
                                        </div>

                                        <div className="flex items-center justify-end gap-1 sm:col-span-2">
                                          <button
                                            type="button"
                                            onClick={() => handleMoveTask(idx, -1)}
                                            disabled={idx === 0}
                                            aria-label="Move task up"
                                            className="rounded-lg bg-[#1B2338] p-1.5 text-[#CBD5E1] hover:bg-[#24304D] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                                          >
                                            <ArrowUp className="h-3.5 w-3.5" />
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => handleMoveTask(idx, 1)}
                                            disabled={idx === unlockTasks.length - 1}
                                            aria-label="Move task down"
                                            className="rounded-lg bg-[#1B2338] p-1.5 text-[#CBD5E1] hover:bg-[#24304D] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                                          >
                                            <ArrowDown className="h-3.5 w-3.5" />
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => handleDeleteTask(task.id)}
                                            aria-label="Delete task"
                                            className="rounded-lg bg-[#2A1419] p-1.5 text-[#FCA5A5] hover:bg-[#DC2626] hover:text-white cursor-pointer"
                                          >
                                            <Trash2 className="h-3.5 w-3.5" />
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                            {!step3Check.valid && step3Check.error && (
                              <p className="text-xs font-medium text-[#FCA5A5]">
                                {step3Check.error}
                              </p>
                            )}
                          </div>
                        ) : (
                          <div className="rounded-xl bg-[#0B0F19] p-4 text-xs leading-relaxed text-[#94A3B8]">
                            {unlockFlow === 'ogads'
                              ? 'Sub2Unlock tasks are skipped for Monetization Only — users go straight to Step 2 verification.'
                              : 'Direct flow skips both Sub2Unlock and monetization verification — users immediately unlock the Lua loader.'}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Desktop Stepper Back / Next Footer */}
                  <div className="mt-6 hidden items-center justify-between gap-3 pt-4 lg:flex">
                    <Button3D
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={formStep === 1}
                      onClick={() =>
                        setFormStep((prev) => (prev === 3 ? 2 : 1))
                      }
                      className={formStep === 1 ? 'opacity-40 cursor-not-allowed' : ''}
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Back</span>
                    </Button3D>

                    <span className="text-xs font-semibold text-[#94A3B8] tabular-nums">
                      Step {formStep} / 3
                    </span>

                    {formStep < 3 ? (
                      <Button3D
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={handleNextStep}
                      >
                        <span>
                          {formStep === 1 ? 'Next: Code & SEO' : 'Next: Unlock Tasks'}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button3D>
                    ) : (
                      <span
                        className={`text-xs font-bold ${
                          isFormReadyToPublish ? 'text-[#34D399]' : 'text-[#FACC15]'
                        }`}
                      >
                        {isFormReadyToPublish ? 'Ready to Publish' : 'Task Required'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Desktop Right Column: Sticky Live Card Preview & Publish Actions (>= 1024px) */}
                <div className="hidden lg:block lg:col-span-5">
                  <div className="space-y-5 lg:sticky lg:top-6">
                    <div className="rounded-2xl bg-[#141A29] p-5 shadow-[0_12px_28px_rgba(0,0,0,0.48)]">
                      <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-sm font-bold text-white">Live ScriptCard Preview</h2>
                        <span className="rounded-full bg-[#0F3128] px-2.5 py-0.5 text-[11px] font-bold text-[#34D399]">
                          Live Sync
                        </span>
                      </div>

                      <ScriptCard script={livePreviewScript} previewOnly />

                      <div className="mt-4 flex flex-wrap items-center gap-1.5 rounded-xl bg-[#0B0F19] p-3 text-[11px]">
                        <span className="rounded-md bg-[#1B2338] px-2 py-1 font-semibold text-[#93C5FD]">
                          Flow: {UNLOCK_FLOW_TAG_MAP[unlockFlow]}
                        </span>
                        <span className="rounded-md bg-[#1B2338] px-2 py-1 font-semibold text-[#CBD5E1]">
                          By: {selectedAuthorMeta.authorName}
                        </span>
                        <span className="rounded-md bg-[#1B2338] px-2 py-1 font-semibold text-[#34D399]">
                          Executors: {effectiveTestedExecutors.join(', ')}
                        </span>
                      </div>

                      <div className="mt-5 flex flex-col gap-3">
                        <Button3D
                          type="submit"
                          variant="primary"
                          size="lg"
                          disabled={!isFormReadyToPublish}
                          className={`w-full ${
                            !isFormReadyToPublish ? 'opacity-45 cursor-not-allowed' : ''
                          }`}
                        >
                          <Rocket className="h-4 w-4" aria-hidden="true" />
                          <span>{editingScriptId ? 'Save Changes' : 'Publish Script'}</span>
                        </Button3D>

                        {!isFormReadyToPublish && (
                          <p className="text-center text-[11px] font-medium text-[#94A3B8]">
                            {!step1Check.valid
                              ? 'Complete Step 1 (Title & Game Name) to unlock publishing.'
                              : !step2Check.valid
                              ? 'Complete Step 2 (Lua Code & Description) to unlock publishing.'
                              : 'Add at least 1 Sub2Unlock task with a valid URL to publish.'}
                          </p>
                        )}

                        <Button3D
                          type="button"
                          variant="secondary"
                          size="md"
                          className="w-full"
                          onClick={handleSaveDraft}
                        >
                          <Save className="h-4 w-4" aria-hidden="true" />
                          <span>Save Draft</span>
                        </Button3D>
                      </div>
                    </div>
                  </div>
                </div>
              </form>

              {/* Mobile / Tablet Sticky Action Bar (< 1024px) */}
              <div
                aria-label="Mobile publish actions"
                className="fixed bottom-[64px] inset-x-0 z-30 flex items-center justify-between gap-2 bg-[#141A29] px-4 py-2.5 shadow-[0_-8px_24px_rgba(0,0,0,0.55)] lg:hidden"
              >
                <div className="flex items-center gap-2">
                  <Button3D
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setMobilePreviewOpen(true)}
                  >
                    <Eye className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
                    <span>Preview</span>
                  </Button3D>

                  <Button3D
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={formStep === 1}
                    onClick={() => setFormStep((prev) => (prev === 3 ? 2 : 1))}
                    className={formStep === 1 ? 'opacity-40 cursor-not-allowed' : ''}
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Back</span>
                  </Button3D>
                </div>

                {formStep < 3 ? (
                  <Button3D
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={handleNextStep}
                  >
                    <span>Next</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button3D>
                ) : (
                  <Button3D
                    type="submit"
                    form="admin-script-form"
                    variant="primary"
                    size="sm"
                    disabled={!isFormReadyToPublish}
                    className={!isFormReadyToPublish ? 'opacity-45 cursor-not-allowed' : ''}
                  >
                    <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{editingScriptId ? 'Save Changes' : 'Publish Script'}</span>
                  </Button3D>
                )}
              </div>

              {/* Mobile / Tablet Live Preview Modal (< 1024px) */}
              {mobilePreviewOpen && (
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="mobile-preview-modal-title"
                  className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 lg:hidden"
                  onClick={() => setMobilePreviewOpen(false)}
                >
                  <div
                    className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-[#141A29] p-5 shadow-[0_24px_60px_rgba(0,0,0,0.8)]"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <h2 id="mobile-preview-modal-title" className="text-sm font-bold text-white">
                          Live ScriptCard Preview
                        </h2>
                        <span className="rounded-full bg-[#0F3128] px-2.5 py-0.5 text-[11px] font-bold text-[#34D399]">
                          Live Sync
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setMobilePreviewOpen(false)}
                        aria-label="Close live preview"
                        className="rounded-lg bg-[#1B2338] p-1.5 text-[#94A3B8] hover:text-white cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <ScriptCard script={livePreviewScript} previewOnly />

                    <div className="mt-4 flex flex-wrap items-center gap-1.5 rounded-xl bg-[#0B0F19] p-3 text-[11px]">
                      <span className="rounded-md bg-[#1B2338] px-2 py-1 font-semibold text-[#93C5FD]">
                        Flow: {UNLOCK_FLOW_TAG_MAP[unlockFlow]}
                      </span>
                      <span className="rounded-md bg-[#1B2338] px-2 py-1 font-semibold text-[#CBD5E1]">
                        By: {selectedAuthorMeta.authorName}
                      </span>
                      <span className="rounded-md bg-[#1B2338] px-2 py-1 font-semibold text-[#34D399]">
                        Executors: {effectiveTestedExecutors.join(', ')}
                      </span>
                    </div>

                    <div className="mt-4 flex flex-col gap-2.5">
                      <Button3D
                        type="submit"
                        form="admin-script-form"
                        variant="primary"
                        size="md"
                        disabled={!isFormReadyToPublish}
                        onClick={() => {
                          if (isFormReadyToPublish) {
                            setMobilePreviewOpen(false);
                          }
                        }}
                        className={`w-full ${
                          !isFormReadyToPublish ? 'opacity-45 cursor-not-allowed' : ''
                        }`}
                      >
                        <Rocket className="h-4 w-4" aria-hidden="true" />
                        <span>{editingScriptId ? 'Save Changes' : 'Publish Script'}</span>
                      </Button3D>

                      <Button3D
                        type="button"
                        variant="secondary"
                        size="sm"
                        className="w-full"
                        onClick={handleSaveDraft}
                      >
                        <Save className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Save Draft</span>
                      </Button3D>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: ANALYTICS */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-extrabold text-white">Analytics &amp; 3-Day Logs</h1>
                  <p className="mt-1 text-sm text-[#94A3B8]">
                    Monitor site Views, Clicks, and Creator Payout ($) logs across every 3-day window.
                  </p>
                </div>

                <Button3D
                  variant="primary"
                  size="md"
                  onClick={() =>
                    openLogStatsModal(
                      analyticsCreatorFilter !== 'all' ? analyticsCreatorFilter : 'vyntrix'
                    )
                  }
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>+ Log 3-Day Stats</span>
                </Button3D>
              </div>

              {logStatsToast && (
                <div className="flex items-center gap-2.5 rounded-2xl bg-[#0F3128] px-5 py-3 text-sm font-semibold text-[#6EE7B7]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" aria-hidden="true" />
                  <span>{logStatsToast}</span>
                </div>
              )}

              {/* 4 Summary Stat Cards (2x2 on mobile, 4-col on desktop) */}
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <div className="rounded-2xl bg-[#141A29] p-4 shadow-[0_12px_28px_rgba(0,0,0,0.48)] sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#94A3B8]">Total Site Views</span>
                    <Eye className="h-4 w-4 shrink-0 text-[#FBBF24]" aria-hidden="true" />
                  </div>
                  <p
                    data-testid="admin-analytics-views"
                    className="mt-2.5 text-2xl font-extrabold text-white tabular-nums sm:text-3xl"
                  >
                    {formatCompactCount(analyticsKpis.totalViews)}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#141A29] p-4 shadow-[0_12px_28px_rgba(0,0,0,0.48)] sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#94A3B8]">Total Clicks</span>
                    <MousePointerClick className="h-4 w-4 shrink-0 text-[#38BDF8]" aria-hidden="true" />
                  </div>
                  <p
                    data-testid="admin-analytics-clicks"
                    className="mt-2.5 text-2xl font-extrabold text-white tabular-nums sm:text-3xl"
                  >
                    {formatCompactCount(analyticsKpis.totalClicks)}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#141A29] p-4 shadow-[0_12px_28px_rgba(0,0,0,0.48)] sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#94A3B8]">Total Payouts ($)</span>
                    <DollarSign className="h-4 w-4 shrink-0 text-[#34D399]" aria-hidden="true" />
                  </div>
                  <p
                    data-testid="admin-analytics-payouts"
                    className="mt-2.5 text-2xl font-extrabold text-[#34D399] tabular-nums sm:text-3xl"
                  >
                    {formatCurrencyUsd(analyticsKpis.totalPayouts)}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#141A29] p-4 shadow-[0_12px_28px_rgba(0,0,0,0.48)] sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#94A3B8]">
                      Unpaid Creator Balances ($)
                    </span>
                    <Wallet className="h-4 w-4 shrink-0 text-[#60A5FA]" aria-hidden="true" />
                  </div>
                  <p
                    data-testid="admin-analytics-unpaid"
                    className="mt-2.5 text-2xl font-extrabold text-white tabular-nums sm:text-3xl"
                  >
                    {formatCurrencyUsd(analyticsKpis.unpaidBalances)}
                  </p>
                </div>
              </div>

              {/* Creator Filter + Timeframe Filter */}
              <div className="flex flex-col gap-3 rounded-2xl bg-[#141A29] p-4 shadow-[0_12px_28px_rgba(0,0,0,0.48)] lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-nowrap items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
                  {[
                    { id: 'all', label: 'All Site' },
                    { id: 'haxscripts', label: 'HaxScripts' },
                    { id: 'vyntrix', label: 'Vyntrix' },
                    { id: 'morynno', label: 'Morynno' },
                  ].map((item) => {
                    const active = analyticsCreatorFilter === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setAnalyticsCreatorFilter(item.id)}
                        className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                          active
                            ? 'bg-gradient-to-b from-[#5B7BFF] to-[#3651D4] text-white shadow-[0_3px_0_#1C2E85]'
                            : 'bg-[#1B2338] text-[#CBD5E1] hover:bg-[#232D47] hover:text-white'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                <div
                  role="group"
                  aria-label="Analytics timeframe filter"
                  className="inline-flex self-start rounded-xl bg-[#0B0F19] p-1 lg:self-auto"
                >
                  {ANALYTICS_TIMEFRAME_OPTIONS.map((tf) => {
                    const active = analyticsTimeframe === tf.id;
                    return (
                      <button
                        key={tf.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setAnalyticsTimeframe(tf.id)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                          active
                            ? 'bg-gradient-to-b from-[#5B7BFF] to-[#3651D4] text-white shadow-[0_3px_10px_rgba(67,97,238,0.45)]'
                            : 'text-[#94A3B8] hover:text-white'
                        }`}
                      >
                        {tf.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Mixed Bar + Line Chart */}
              <AnalyticsMixChart
                data={analyticsChartSeries}
                emptyActionLabel="+ Log 3-Day Stats"
                onEmptyAction={() => openLogStatsModal('vyntrix')}
              />

              {/* Recent Logged 3-Day Entries Table */}
              <div className="rounded-2xl bg-[#141A29] shadow-[0_12px_28px_rgba(0,0,0,0.48)]">
                <div className="flex items-center justify-between rounded-t-2xl bg-[#1B2338] px-5 py-3.5">
                  <h2 className="text-sm font-bold text-white">
                    Logged 3-Day Entries ({filteredAnalyticsLogs.length})
                  </h2>
                  <span className="text-xs text-[#94A3B8]">
                    Logging automatically credits creator balances
                  </span>
                </div>
                <div className="overflow-x-auto scrollbar-thin rounded-b-2xl">
                  <table className="w-full min-w-[640px] text-left text-xs">
                    <thead className="bg-[#101624] text-[#94A3B8]">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Date</th>
                        <th className="px-4 py-3 font-semibold">Creator</th>
                        <th className="px-4 py-3 font-semibold text-right">Views</th>
                        <th className="px-4 py-3 font-semibold text-right">Clicks</th>
                        <th className="px-4 py-3 font-semibold text-right">Payout ($)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1B2338]">
                      {[...filteredAnalyticsLogs]
                        .sort((a, b) => b.date.localeCompare(a.date))
                        .slice(0, 12)
                        .map((entry) => {
                          const creatorLabel =
                            entry.creatorSlug === 'haxscripts'
                              ? 'HaxScripts (Official)'
                              : creators[entry.creatorSlug]?.name || entry.creatorSlug;
                          return (
                            <tr key={entry.id} className="hover:bg-[#192136]">
                              <td className="px-4 py-3 font-mono text-[#CBD5E1] tabular-nums">
                                {entry.date}
                              </td>
                              <td className="px-4 py-3 font-bold text-white">{creatorLabel}</td>
                              <td className="px-4 py-3 text-right font-semibold text-[#FBBF24] tabular-nums">
                                {entry.views.toLocaleString()}
                              </td>
                              <td className="px-4 py-3 text-right font-semibold text-[#38BDF8] tabular-nums">
                                {entry.clicks.toLocaleString()}
                              </td>
                              <td className="px-4 py-3 text-right font-bold text-[#34D399] tabular-nums">
                                {formatCurrencyUsd(entry.payout)}
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: CREATORS & RANKS (Admin Controls Only) */}
          {activeTab === 'creators' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-extrabold text-white">Creators &amp; Ranks</h1>
                <p className="mt-1 text-sm text-[#94A3B8]">
                  Manage creator approval statuses, publishing ranks, assigned monetization locker
                  scripts, and 3-day stats logging. Creators edit public profile info inside Studio.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {Object.values(creators).map((creator) => {
                  const rank = creator.rank || 'Standard';
                  const rankMeta = RANK_LABELS[rank] || RANK_LABELS.Standard;
                  const frame = creator.avatarFrame || 'Cyber Blue Glow';
                  return (
                    <div
                      key={creator.slug}
                      data-testid={`admin-creator-card-${creator.slug}`}
                      className="flex flex-col justify-between rounded-2xl bg-[#141A29] p-6 shadow-[0_12px_28px_rgba(0,0,0,0.48)]"
                    >
                      <div>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex items-center gap-3.5">
                            {creator.avatarUrl ? (
                              <img
                                src={creator.avatarUrl}
                                alt={creator.name}
                                referrerPolicy="no-referrer"
                                className={`h-12 w-12 rounded-full object-cover ${AVATAR_FRAME_RING_CLASS[frame]}`}
                              />
                            ) : (
                              <span
                                className={`inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#1B2338] text-sm font-extrabold text-white ${AVATAR_FRAME_RING_CLASS[frame]}`}
                              >
                                {creator.initials}
                              </span>
                            )}
                            <div>
                              <div className="flex items-center gap-1.5">
                                <h2 className="text-lg font-bold text-white">{creator.name}</h2>
                                <BadgeCheck className="h-4 w-4 text-[#3B82F6]" aria-hidden="true" />
                              </div>
                              <p className="text-xs text-[#94A3B8]">
                                {creator.email || `@${creator.slug}`} · {creator.joinedDate}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleCreatorRankQuick(creator)}
                            title="Click to cycle Account Status & Rank"
                            className={`rounded-full px-3 py-1 text-[11px] font-bold cursor-pointer transition-opacity hover:opacity-90 ${rankMeta.pillClass}`}
                          >
                            {rankMeta.label} · {rankMeta.detail}
                          </button>
                        </div>

                        {/* Admin-Only Summary Strip: Locker Script + Balance */}
                        <div className="mt-4 space-y-2 rounded-xl bg-[#0B0F19] p-3.5 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[#94A3B8]">Assigned Locker Script</span>
                            <span className="max-w-[230px] truncate font-mono text-[11px] font-semibold text-[#93C5FD]">
                              {creator.lockerScriptUrl?.trim()
                                ? creator.lockerScriptUrl
                                : 'HaxScripts Default Locker'}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2 tabular-nums">
                            <span className="text-[#94A3B8]">Available Balance / Total Paid</span>
                            <span className="font-bold text-white">
                              <span className="text-[#34D399]">
                                {formatCurrencyUsd(creator.availableBalance || 0)}
                              </span>{' '}
                              <span className="text-[#475569]">/</span>{' '}
                              <span className="text-[#CBD5E1]">
                                {formatCurrencyUsd(creator.totalPaid || 0)}
                              </span>
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 pt-3 text-xs">
                        <button
                          type="button"
                          onClick={() => openLogStatsModal(creator.slug)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F3128] px-3 py-1.5 font-bold text-[#34D399] transition-colors hover:bg-[#14473A] hover:text-white cursor-pointer"
                        >
                          <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>+ Log 3-Day Stats</span>
                        </button>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingCreator(creator)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B2338] px-3 py-1.5 font-semibold text-white transition-colors hover:bg-[#4361EE] cursor-pointer"
                          >
                            <Pencil className="h-3 w-3" aria-hidden="true" />
                            <span>Edit Rank &amp; Locker</span>
                          </button>
                          <Link
                            to={`/creator/${creator.slug}`}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#1B2338] px-3 py-1.5 font-semibold text-[#60A5FA] hover:bg-[#24304D] hover:text-white"
                          >
                            <span>Profile</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Admin-Only Edit Creator Modal (Status/Rank + Assigned Locker ONLY) */}
              {editingCreator && (
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="edit-creator-admin-title"
                  className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-4"
                  onClick={() => setEditingCreator(null)}
                >
                  <form
                    onSubmit={saveCreatorForm}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-md space-y-5 rounded-2xl bg-[#141A29] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 id="edit-creator-admin-title" className="text-lg font-extrabold text-white">
                          Manage {editingCreator.name}
                        </h2>
                        <p className="mt-0.5 text-xs text-[#94A3B8]">
                          Admin-only rank &amp; monetization locker controls
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEditingCreator(null)}
                        aria-label="Close creator modal"
                        className="rounded-lg bg-[#1B2338] p-1.5 text-[#94A3B8] hover:text-white cursor-pointer"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div>
                      <label htmlFor="admin-creator-rank" className="block text-xs font-semibold text-[#CBD5E1]">
                        Account Status &amp; Rank
                      </label>
                      <select
                        id="admin-creator-rank"
                        value={editingCreator.rank || 'Standard'}
                        onChange={(e) =>
                          setEditingCreator({
                            ...editingCreator,
                            rank: e.target.value as CreatorRank,
                          })
                        }
                        className="mt-1.5 w-full rounded-xl bg-[#1B2338] px-3.5 py-2.5 text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                      >
                        <option value="Pending Approval">Pending Approval</option>
                        <option value="Standard">Standard Creator (Needs Review)</option>
                        <option value="Trusted Creator">Trusted Creator (Auto-Publish)</option>
                        <option value="Suspended">Suspended</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="admin-creator-locker" className="block text-xs font-semibold text-[#CBD5E1]">
                        Assigned Monetization Locker Script
                      </label>
                      <input
                        id="admin-creator-locker"
                        type="text"
                        value={editingCreator.lockerScriptUrl || ''}
                        onChange={(e) =>
                          setEditingCreator({
                            ...editingCreator,
                            lockerScriptUrl: e.target.value,
                          })
                        }
                        placeholder="https://task.haxscripts.com/cp/js/xxxx"
                        className="mt-1.5 w-full rounded-xl bg-[#1B2338] px-3.5 py-2.5 font-mono text-xs text-white placeholder-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                      />
                      <p className="mt-1.5 text-[11px] text-[#94A3B8]">
                        Leave empty to fall back to the default HaxScripts monetization locker.
                      </p>
                    </div>

                    <div className="flex items-center justify-end gap-2.5 pt-2">
                      <Button3D
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => setEditingCreator(null)}
                      >
                        Cancel
                      </Button3D>
                      <Button3D type="submit" variant="primary" size="sm">
                        <Save className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Save Changes</span>
                      </Button3D>
                    </div>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* TAB 6: PAYOUTS (Withdrawal Approvals) */}
          {activeTab === 'payouts' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-extrabold text-white">Creator Payouts</h1>
                  <p className="mt-1 text-sm text-[#94A3B8]">
                    Review creator withdrawal requests, mark completed payouts as Paid, or reject
                    and refund balances.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(['All', 'Pending', 'Paid', 'Rejected'] as const).map((status) => {
                    const active = payoutStatusFilter === status;
                    return (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setPayoutStatusFilter(status)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                          active
                            ? 'bg-gradient-to-b from-[#5B7BFF] to-[#3651D4] text-white shadow-[0_3px_0_#1C2E85]'
                            : 'bg-[#141A29] text-[#CBD5E1] hover:bg-[#1B2338] hover:text-white'
                        }`}
                      >
                        {status}
                        {status === 'Pending' && pendingWithdrawalsCount > 0
                          ? ` (${pendingWithdrawalsCount})`
                          : ''}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl bg-[#141A29] shadow-[0_12px_28px_rgba(0,0,0,0.48)]">
                <div className="overflow-x-auto scrollbar-thin rounded-2xl">
                  <table className="w-full min-w-[780px] text-left text-xs">
                    <thead className="bg-[#1B2338] text-[#94A3B8]">
                      <tr>
                        <th className="px-5 py-3.5 font-semibold">Creator</th>
                        <th className="px-4 py-3.5 font-semibold">Payout Method &amp; Address</th>
                        <th className="px-4 py-3.5 font-semibold">Amount ($)</th>
                        <th className="px-4 py-3.5 font-semibold">Date</th>
                        <th className="px-4 py-3.5 font-semibold">Status</th>
                        <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1B2338]">
                      {filteredWithdrawals.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-5 py-8 text-center text-xs text-[#94A3B8]">
                            No withdrawal requests match this status filter.
                          </td>
                        </tr>
                      ) : (
                        filteredWithdrawals.map((req) => (
                          <tr
                            key={req.id}
                            data-testid={`admin-withdrawal-row-${req.id}`}
                            className="hover:bg-[#192136]"
                          >
                            <td className="px-5 py-4 font-bold text-white whitespace-nowrap">
                              {req.creatorName}
                            </td>
                            <td className="px-4 py-4">
                              <div className="flex items-center gap-2">
                                <span className="rounded-md bg-[#1B2338] px-2 py-0.5 text-[11px] font-bold text-[#93C5FD]">
                                  {req.method}
                                </span>
                                <span className="font-mono text-[#CBD5E1]">{req.address}</span>
                              </div>
                            </td>
                            <td className="px-4 py-4 font-extrabold text-[#34D399] tabular-nums whitespace-nowrap">
                              {formatCurrencyUsd(req.amount)}
                            </td>
                            <td className="px-4 py-4 font-mono text-[#94A3B8] tabular-nums whitespace-nowrap">
                              {req.date}
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                  req.status === 'Paid'
                                    ? 'bg-[#0F3128] text-[#34D399]'
                                    : req.status === 'Pending'
                                    ? 'bg-[#292314] text-[#FACC15]'
                                    : 'bg-[#3A1620] text-[#FDA4AF]'
                                }`}
                              >
                                {req.status}
                              </span>
                            </td>
                            <td className="px-5 py-4 text-right whitespace-nowrap">
                              {req.status === 'Pending' ? (
                                <div className="inline-flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => approveWithdrawal(req.id)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-[#0F3128] px-3 py-1.5 font-bold text-[#34D399] transition-colors hover:bg-[#10B981] hover:text-white cursor-pointer"
                                  >
                                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Approve &amp; Mark Paid</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => rejectWithdrawal(req.id)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-[#2A1419] px-3 py-1.5 font-bold text-[#FCA5A5] transition-colors hover:bg-[#DC2626] hover:text-white cursor-pointer"
                                  >
                                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Reject &amp; Refund</span>
                                  </button>
                                </div>
                              ) : (
                                <span className="text-[11px] text-[#64748B]">Processed</span>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: SETTINGS */}
          {activeTab === 'settings' && (
            <div className="max-w-3xl space-y-6">
              <div>
                <h1 className="text-2xl font-extrabold text-white">Global Site Settings</h1>
                <p className="mt-1 text-sm text-[#94A3B8]">
                  Configure the Unlock Modal tutorial video, default Sub2Unlock targets, and site
                  social links.
                </p>
              </div>

              {settingsSaved && (
                <div className="flex items-center gap-2.5 rounded-2xl bg-[#0F3128] px-5 py-3 text-sm font-semibold text-[#6EE7B7]">
                  <CheckCircle2 className="h-4 w-4 text-[#10B981]" aria-hidden="true" />
                  <span>Global settings updated in session state!</span>
                </div>
              )}

              <form
                onSubmit={handleSaveSettings}
                className="space-y-5 rounded-2xl bg-[#141A29] p-6 shadow-[0_12px_28px_rgba(0,0,0,0.48)]"
              >
                <div>
                  <label htmlFor="setting-tutorial-url" className="block text-xs font-semibold text-[#CBD5E1]">
                    &quot;Watch Tutorial&quot; YouTube Embed URL
                  </label>
                  <input
                    id="setting-tutorial-url"
                    type="url"
                    value={settingsDraft.tutorialYoutubeEmbedUrl}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        tutorialYoutubeEmbedUrl: e.target.value,
                      })
                    }
                    className="mt-1.5 w-full rounded-xl bg-[#1B2338] px-3.5 py-2.5 font-mono text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="setting-default-yt" className="block text-xs font-semibold text-[#CBD5E1]">
                      Default Sub2Unlock YouTube URL
                    </label>
                    <input
                      id="setting-default-yt"
                      type="url"
                      value={settingsDraft.defaultYoutubeUrl}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          defaultYoutubeUrl: e.target.value,
                        })
                      }
                      className="mt-1.5 w-full rounded-xl bg-[#1B2338] px-3.5 py-2.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                    />
                  </div>

                  <div>
                    <label htmlFor="setting-default-dc" className="block text-xs font-semibold text-[#CBD5E1]">
                      Default Sub2Unlock Discord URL
                    </label>
                    <input
                      id="setting-default-dc"
                      type="url"
                      value={settingsDraft.defaultDiscordUrl}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          defaultDiscordUrl: e.target.value,
                        })
                      }
                      className="mt-1.5 w-full rounded-xl bg-[#1B2338] px-3.5 py-2.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label htmlFor="setting-site-yt" className="block text-xs font-semibold text-[#CBD5E1]">
                      Site YouTube Link
                    </label>
                    <input
                      id="setting-site-yt"
                      type="url"
                      value={settingsDraft.siteYoutubeUrl}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, siteYoutubeUrl: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-xl bg-[#1B2338] px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                    />
                  </div>

                  <div>
                    <label htmlFor="setting-site-dc" className="block text-xs font-semibold text-[#CBD5E1]">
                      Site Discord Link
                    </label>
                    <input
                      id="setting-site-dc"
                      type="url"
                      value={settingsDraft.siteDiscordUrl}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, siteDiscordUrl: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-xl bg-[#1B2338] px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                    />
                  </div>

                  <div>
                    <label htmlFor="setting-site-x" className="block text-xs font-semibold text-[#CBD5E1]">
                      Site X (Twitter) Link
                    </label>
                    <input
                      id="setting-site-x"
                      type="url"
                      value={settingsDraft.siteXUrl}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, siteXUrl: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-xl bg-[#1B2338] px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="setting-premium-dc" className="block text-xs font-semibold text-[#CBD5E1]">
                      &quot;Get Premium&quot; Discord Redirect URL
                    </label>
                    <input
                      id="setting-premium-dc"
                      type="url"
                      value={settingsDraft.premiumDiscordUrl || ''}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          premiumDiscordUrl: e.target.value,
                        })
                      }
                      placeholder="https://discord.com/invite/DKRzMkHTkq"
                      className="mt-1.5 w-full rounded-xl bg-[#1B2338] px-3.5 py-2.5 font-mono text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                    />
                  </div>

                  <div>
                    <label htmlFor="setting-default-locker" className="block text-xs font-semibold text-[#CBD5E1]">
                      Default Site Locker Script URL
                    </label>
                    <input
                      id="setting-default-locker"
                      type="url"
                      value={settingsDraft.defaultLockerScriptUrl || ''}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          defaultLockerScriptUrl: e.target.value,
                        })
                      }
                      placeholder="https://task.haxscripts.com/cp/js/1qzx4"
                      className="mt-1.5 w-full rounded-xl bg-[#1B2338] px-3.5 py-2.5 font-mono text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <Button3D type="submit" variant="primary" size="md">
                    <Save className="h-4 w-4" aria-hidden="true" />
                    <span>Save Settings</span>
                  </Button3D>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>

      {/* Fixed Mobile Bottom Navigation Bar (< 1024px) — 5 Slots with More Drawer */}
      <nav
        aria-label="Mobile admin navigation"
        className="fixed bottom-0 inset-x-0 z-40 grid h-16 grid-cols-5 bg-[#0D121E] py-2 shadow-[0_-8px_24px_rgba(0,0,0,0.5)] lg:hidden"
      >
        {mobilePrimaryItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (item.id === 'new-script' && editingScriptId) {
                  resetScriptDraft();
                }
                setMobileMoreOpen(false);
                setActiveTab(item.id);
              }}
              aria-current={active ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 px-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                active ? 'text-white' : 'text-[#94A3B8] hover:text-white'
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 h-0.5 w-8 rounded-full bg-[#4361EE] shadow-[0_0_12px_rgba(67,97,238,0.95)]"
                />
              )}
              <span
                className={`inline-flex h-7 w-10 items-center justify-center rounded-full transition-all ${
                  active
                    ? 'bg-[#4361EE]/25 text-[#60A5FA] shadow-[0_0_14px_rgba(67,97,238,0.45)]'
                    : ''
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              </span>
              <span className="leading-none">{item.label}</span>
            </button>
          );
        })}

        {/* 5th Mobile Slot: More Drawer Trigger */}
        <button
          type="button"
          onClick={() => setMobileMoreOpen((prev) => !prev)}
          aria-expanded={mobileMoreOpen}
          aria-label="More admin navigation"
          className={`relative flex flex-col items-center justify-center gap-1 px-1 text-[11px] font-semibold transition-colors cursor-pointer ${
            isMoreTabActive || mobileMoreOpen ? 'text-white' : 'text-[#94A3B8] hover:text-white'
          }`}
        >
          {(isMoreTabActive || mobileMoreOpen) && (
            <span
              aria-hidden="true"
              className="absolute top-0 h-0.5 w-8 rounded-full bg-[#4361EE] shadow-[0_0_12px_rgba(67,97,238,0.95)]"
            />
          )}
          <span
            className={`relative inline-flex h-7 w-10 items-center justify-center rounded-full transition-all ${
              isMoreTabActive || mobileMoreOpen
                ? 'bg-[#4361EE]/25 text-[#60A5FA] shadow-[0_0_14px_rgba(67,97,238,0.45)]'
                : ''
            }`}
          >
            <Menu className="h-4 w-4 shrink-0" aria-hidden="true" />
            {(pendingWithdrawalsCount > 0 || pendingApplicationsCount > 0) && (
              <span
                aria-hidden="true"
                className="absolute top-1 right-1.5 h-2 w-2 rounded-full bg-[#FACC15]"
              />
            )}
          </span>
          <span className="leading-none">More</span>
        </button>
      </nav>

      {/* Mobile More Bottom Sheet Drawer */}
      {mobileMoreOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="More admin sections"
          className="fixed inset-0 z-50 flex flex-col justify-end bg-black/75 lg:hidden"
          onClick={() => setMobileMoreOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl bg-[#141A29] p-5 pb-8 shadow-[0_-18px_48px_rgba(0,0,0,0.85)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-[#24304D]" aria-hidden="true" />
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-extrabold text-white">Admin Menu</span>
              <button
                type="button"
                onClick={() => setMobileMoreOpen(false)}
                aria-label="Close admin menu"
                className="rounded-lg bg-[#1B2338] p-1.5 text-[#94A3B8] hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('creators');
                  setMobileMoreOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold cursor-pointer ${
                  activeTab === 'creators'
                    ? 'bg-gradient-to-b from-[#5B7BFF] to-[#3651D4] text-white'
                    : 'bg-[#1B2338] text-[#E2E8F0] hover:bg-[#232D47]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Users className="h-4 w-4 text-[#60A5FA]" aria-hidden="true" />
                  <span>Creators &amp; Ranks</span>
                </span>
                {pendingApplicationsCount > 0 && (
                  <span className="rounded-full bg-[#292314] px-2.5 py-0.5 text-xs font-extrabold text-[#FACC15]">
                    {pendingApplicationsCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('payouts');
                  setMobileMoreOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold cursor-pointer ${
                  activeTab === 'payouts'
                    ? 'bg-gradient-to-b from-[#5B7BFF] to-[#3651D4] text-white'
                    : 'bg-[#1B2338] text-[#E2E8F0] hover:bg-[#232D47]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Wallet className="h-4 w-4 text-[#34D399]" aria-hidden="true" />
                  <span>Payouts</span>
                </span>
                {pendingWithdrawalsCount > 0 && (
                  <span className="rounded-full bg-[#292314] px-2.5 py-0.5 text-xs font-extrabold text-[#FACC15]">
                    {pendingWithdrawalsCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('settings');
                  setMobileMoreOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold cursor-pointer ${
                  activeTab === 'settings'
                    ? 'bg-gradient-to-b from-[#5B7BFF] to-[#3651D4] text-white'
                    : 'bg-[#1B2338] text-[#E2E8F0] hover:bg-[#232D47]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <SettingsIcon className="h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
                  <span>Settings</span>
                </span>
              </button>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <Link
                  to="/"
                  onClick={() => setMobileMoreOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#0B0F19] px-3 py-3 text-xs font-semibold text-[#93C5FD] hover:bg-[#1B2338]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Back to Live Site</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMoreOpen(false);
                    handleAdminSignOut();
                  }}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#2A1419] px-3 py-3 text-xs font-semibold text-[#FCA5A5] hover:bg-[#3A1620] cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Log Out</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* + Log 3-Day Stats Modal */}
      {logStatsModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="log-stats-modal-title"
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/80 p-4"
          onClick={() => setLogStatsModalOpen(false)}
        >
          <form
            onSubmit={handleSubmitLogStats}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-2xl bg-[#141A29] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 id="log-stats-modal-title" className="text-lg font-extrabold text-white">
                  Log 3-Day Stats
                </h2>
                <p className="mt-0.5 text-xs text-[#94A3B8]">
                  Plots on the Analytics chart and credits Payout ($) to the creator&apos;s balance.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLogStatsModalOpen(false)}
                aria-label="Close Log 3-Day Stats modal"
                className="rounded-lg bg-[#1B2338] p-1.5 text-[#94A3B8] hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div>
              <label htmlFor="log-stats-creator" className="block text-xs font-semibold text-[#CBD5E1]">
                Creator
              </label>
              <select
                id="log-stats-creator"
                value={logStatsCreatorSlug}
                onChange={(e) => setLogStatsCreatorSlug(e.target.value)}
                className="mt-1.5 w-full rounded-xl bg-[#1B2338] px-3.5 py-2.5 text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
              >
                {Object.values(creators).map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name} ({formatCurrencyUsd(c.availableBalance || 0)} avail)
                  </option>
                ))}
                <option value="haxscripts">HaxScripts (Official Site)</option>
              </select>
            </div>

            <div>
              <label htmlFor="log-stats-date" className="block text-xs font-semibold text-[#CBD5E1]">
                3-Day Log Date
              </label>
              <input
                id="log-stats-date"
                type="date"
                required
                value={logStatsDate}
                onChange={(e) => setLogStatsDate(e.target.value)}
                className="mt-1.5 w-full rounded-xl bg-[#1B2338] px-3.5 py-2.5 font-mono text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="log-stats-views" className="block text-xs font-semibold text-[#CBD5E1]">
                  Views
                </label>
                <input
                  id="log-stats-views"
                  type="number"
                  min={0}
                  required
                  value={logStatsViews}
                  onChange={(e) => setLogStatsViews(e.target.value)}
                  className="mt-1.5 w-full rounded-xl bg-[#1B2338] px-3 py-2 font-mono text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                />
              </div>
              <div>
                <label htmlFor="log-stats-clicks" className="block text-xs font-semibold text-[#CBD5E1]">
                  Clicks
                </label>
                <input
                  id="log-stats-clicks"
                  type="number"
                  min={0}
                  required
                  value={logStatsClicks}
                  onChange={(e) => setLogStatsClicks(e.target.value)}
                  className="mt-1.5 w-full rounded-xl bg-[#1B2338] px-3 py-2 font-mono text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                />
              </div>
              <div>
                <label htmlFor="log-stats-payout" className="block text-xs font-semibold text-[#CBD5E1]">
                  Payout ($)
                </label>
                <input
                  id="log-stats-payout"
                  type="number"
                  min={0}
                  step="0.01"
                  required
                  value={logStatsPayout}
                  onChange={(e) => setLogStatsPayout(e.target.value)}
                  className="mt-1.5 w-full rounded-xl bg-[#1B2338] px-3 py-2 font-mono text-xs text-[#34D399] focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <Button3D
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setLogStatsModalOpen(false)}
              >
                Cancel
              </Button3D>
              <Button3D type="submit" variant="primary" size="sm">
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Log Stats &amp; Credit Balance</span>
              </Button3D>
            </div>
          </form>
        </div>
      )}

      {/* Full-Screen Publish Success Modal */}
      <PublishSuccessModal
        open={publishModalState.open}
        slug={publishModalState.slug}
        title={publishModalState.title}
        isEditing={publishModalState.isEditing}
        onClose={() =>
          setPublishModalState((prev) => ({ ...prev, open: false }))
        }
        onCreateAnother={() => {
          setPublishModalState({ open: false, slug: null, title: '', isEditing: false });
          resetScriptDraft();
        }}
      />
    </div>
  );
}
