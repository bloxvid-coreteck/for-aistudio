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
  LayoutDashboard,
  Lock,
  LogOut,
  MousePointerClick,
  Pencil,
  Plus,
  PlusCircle,
  Rocket,
  Save,
  Search,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  Upload,
  UserCheck,
  UserCircle2,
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
  CreatorRank,
  NewScriptInput,
  PayoutMethod,
  ScriptBadgeType,
  ScriptItem,
  ScriptUnlockFlow,
  UnlockTaskAction,
  UnlockTaskItem,
  UnlockTaskPlatform,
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

type StudioTab = 'overview' | 'scripts' | 'new-script' | 'analytics' | 'profile';
type FormStep = 1 | 2 | 3;

const EXECUTOR_CHOICES = ['Solara', 'Delta', 'Wave', 'Synapse Z', 'Codex'];
const AVATAR_FRAME_CHOICES: AvatarFrameStyle[] = ['Cyber Blue Glow', 'Partner Gold', 'Emerald'];
const TASK_PLATFORMS: UnlockTaskPlatform[] = ['YouTube', 'Discord', 'Roblox', 'TikTok'];
const PAYOUT_METHODS: PayoutMethod[] = ['PayPal', 'GCash', 'USDT'];

const STUDIO_UNLOCK_FLOWS: { id: ScriptUnlockFlow; label: string; desc: string }[] = [
  {
    id: 'sub2unlock-ogads',
    label: 'Sub2Unlock + Monetization',
    desc: 'Creator social tasks followed by site monetization step.',
  },
  {
    id: 'sub2unlock',
    label: 'Sub2Unlock Only',
    desc: 'Creator social tasks only.',
  },
  {
    id: 'direct',
    label: 'Direct (No Locker)',
    desc: 'Instant open access without unlock tasks.',
  },
];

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

const RANK_BADGE_MAP: Record<CreatorRank, { label: string; detail: string; pillClass: string }> = {
  Admin: {
    label: 'Trusted Creator',
    detail: 'Instant Publish',
    pillClass: 'bg-[#0F3128] text-[#34D399]',
  },
  'Trusted Creator': {
    label: 'Trusted Creator',
    detail: 'Instant Auto-Publish',
    pillClass: 'bg-[#0F3128] text-[#34D399]',
  },
  Standard: {
    label: 'Standard Creator',
    detail: 'Admin Review Required',
    pillClass: 'bg-[#292314] text-[#FACC15]',
  },
  'Pending Approval': {
    label: 'Pending Approval',
    detail: 'Awaiting Admin Approval',
    pillClass: 'bg-[#262038] text-[#C4B5FD]',
  },
  Suspended: {
    label: 'Suspended',
    detail: 'Publishing Locked',
    pillClass: 'bg-[#3A1620] text-[#FDA4AF]',
  },
};

export function StudioPage() {
  const {
    scripts,
    creators,
    analyticsLogs,
    withdrawals,
    siteSettings,
    publishScript,
    updateScript,
    deleteScript,
    updateCreatorProfile,
    submitCreatorApplication,
    requestWithdrawal,
    authAccessToken,
    authProfile,
    authLoading,
    signInWithSupabase,
    signUpCreatorWithSupabase,
    signOutSupabase,
  } = useAppState();

  // Auth / Demo Login + Signup State
  const [loggedCreatorSlug, setLoggedCreatorSlug] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<'signin' | 'apply'>('signin');
  const [signinEmail, setSigninEmail] = useState(
    isSupabaseConfigured ? '' : 'vyntrix.dev@gmail.com'
  );
  const [signinPassword, setSigninPassword] = useState(
    isSupabaseConfigured ? '' : '••••••••••••'
  );
  const [applyName, setApplyName] = useState('');
  const [applyEmail, setApplyEmail] = useState('');
  const [applyPassword, setApplyPassword] = useState('');
  const [applySpecialty, setApplySpecialty] = useState('Blox Fruits, Combat Hubs');
  const [applySampleUrl, setApplySampleUrl] = useState('');
  const [applyBio, setApplyBio] = useState('');
  const [applicationSuccessName, setApplicationSuccessName] = useState<string | null>(null);
  const [applicationConfirmNotice, setApplicationConfirmNotice] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [thumbUploadStatus, setThumbUploadStatus] = useState<string | null>(null);
  const [thumbUploadError, setThumbUploadError] = useState<string | null>(null);
  const [profileUploadError, setProfileUploadError] = useState<string | null>(null);

  const currentCreator = isSupabaseConfigured
    ? authProfile
      ? creators[authProfile.slug] ?? authProfile
      : null
    : loggedCreatorSlug
    ? creators[loggedCreatorSlug] ?? null
    : null;

  const [activeTab, setActiveTab] = useState<StudioTab>('overview');
  const [overviewTimeframe, setOverviewTimeframe] = useState<AdminTimeframe>('all');
  const [analyticsTimeframe, setAnalyticsTimeframe] = useState<AdminTimeframe>('30d');
  const [tableSearch, setTableSearch] = useState('');
  const [tablePage, setTablePage] = useState<number>(1);
  const [tablePageSize, setTablePageSize] = useState<5 | 10 | 20>(5);

  // 3-Step New / Edit Script State (Zero Admin-Only Controls)
  const [formStep, setFormStep] = useState<FormStep>(1);
  const [editingScriptId, setEditingScriptId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [gameName, setGameName] = useState('');
  const [gameDropdownOpen, setGameDropdownOpen] = useState(false);
  const [keyless, setKeyless] = useState(true);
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
    pendingReview: boolean;
  }>({ open: false, slug: null, title: '', isEditing: false, pendingReview: false });
  const [draftSavedMsg, setDraftSavedMsg] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);
  const [copiedLinkId, setCopiedLinkId] = useState<string | null>(null);

  // Payout Form State
  const [payoutMethod, setPayoutMethod] = useState<PayoutMethod>('PayPal');
  const [payoutAddress, setPayoutAddress] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [payoutFeedback, setPayoutFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Profile Settings State
  const [profileBannerUrl, setProfileBannerUrl] = useState('');
  const [profileAvatarUrl, setProfileAvatarUrl] = useState('');
  const [profileFrame, setProfileFrame] = useState<AvatarFrameStyle>('Cyber Blue Glow');
  const [profileBio, setProfileBio] = useState('');
  const [profileSpecialties, setProfileSpecialties] = useState('');
  const [profileYoutubeUrl, setProfileYoutubeUrl] = useState('');
  const [profileDiscordUrl, setProfileDiscordUrl] = useState('');
  const [profileXUrl, setProfileXUrl] = useState('');
  const [profileSavedToast, setProfileSavedToast] = useState(false);

  const objectUrlRef = useRef<string | null>(null);
  const bannerObjectUrlRef = useRef<string | null>(null);
  const avatarObjectUrlRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const copyLinkTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.title = 'Creator Studio | HaxScripts';
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      if (bannerObjectUrlRef.current) URL.revokeObjectURL(bannerObjectUrlRef.current);
      if (avatarObjectUrlRef.current) URL.revokeObjectURL(avatarObjectUrlRef.current);
      if (copyLinkTimerRef.current !== null) {
        window.clearTimeout(copyLinkTimerRef.current);
      }
    };
  }, []);

  // Sync payout + profile form fields when switching logged-in creator
  useEffect(() => {
    if (!currentCreator) return;
    setPayoutMethod(currentCreator.payoutMethod || 'PayPal');
    setPayoutAddress(currentCreator.payoutAddress || '');
    setWithdrawAmount('');
    setPayoutFeedback(null);

    setProfileBannerUrl(currentCreator.bannerUrl || '');
    setProfileAvatarUrl(currentCreator.avatarUrl || '');
    setProfileFrame(currentCreator.avatarFrame || 'Cyber Blue Glow');
    setProfileBio(currentCreator.bio || '');
    setProfileSpecialties((currentCreator.specialties || []).join(', '));
    setProfileYoutubeUrl(currentCreator.youtubeUrl || '');
    setProfileDiscordUrl(currentCreator.discordUrl || '');
    setProfileXUrl(currentCreator.xUrl || '');
    setProfileSavedToast(false);
  }, [currentCreator?.slug]);

  useEffect(() => {
    setTablePage(1);
  }, [tableSearch, tablePageSize]);

  useEffect(() => {
    if (!mobilePreviewOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobilePreviewOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobilePreviewOpen]);

  const myScripts = useMemo(() => {
    if (!currentCreator) return [];
    return scripts.filter((s) => s.authorSlug === currentCreator.slug);
  }, [scripts, currentCreator]);

  const filteredMyScripts = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    if (!q) return myScripts;
    return myScripts.filter((s) =>
      `${s.title} ${s.gameName} ${s.badge}`.toLowerCase().includes(q)
    );
  }, [myScripts, tableSearch]);

  const paginatedMyScripts = useMemo(
    () => paginateItems(filteredMyScripts, tablePage, tablePageSize),
    [filteredMyScripts, tablePage, tablePageSize]
  );

  const myTotalInstalls = useMemo(
    () => getTimeframeTotalInstalls(myScripts, overviewTimeframe),
    [myScripts, overviewTimeframe]
  );

  const myFilteredAnalyticsLogs = useMemo(() => {
    if (!currentCreator) return [];
    return filterAnalyticsLogs(analyticsLogs, currentCreator.slug, analyticsTimeframe);
  }, [analyticsLogs, currentCreator, analyticsTimeframe]);

  const myAnalyticsSeries = useMemo(
    () => aggregateAnalyticsChartSeries(myFilteredAnalyticsLogs),
    [myFilteredAnalyticsLogs]
  );

  const myAnalyticsKpis = useMemo(() => {
    if (!currentCreator) {
      return { totalViews: 0, totalClicks: 0, totalPayouts: 0, unpaidBalances: 0 };
    }
    return computeAnalyticsKpis(myFilteredAnalyticsLogs, creators, currentCreator.slug);
  }, [myFilteredAnalyticsLogs, creators, currentCreator]);

  const myWithdrawals = useMemo(() => {
    if (!currentCreator) return [];
    return withdrawals.filter((w) => w.creatorSlug === currentCreator.slug);
  }, [withdrawals, currentCreator]);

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

  const effectiveTestedExecutors = useMemo(
    () => normalizeTestedExecutors(testedExecutors),
    [testedExecutors]
  );

  const previewBadge: ScriptBadgeType = useMemo(
    () => resolveScriptBadge('NONE', keyless),
    [keyless]
  );

  const livePreviewScript: ScriptItem = useMemo(
    () => ({
      id: editingScriptId || 'studio-preview-card',
      slug: 'studio-preview-card',
      title: title.trim() || 'Untitled Roblox Script',
      gameName: gameName.trim() || 'Roblox Experience',
      timeAgo: 'Just now',
      createdAtEpoch: Date.now(),
      badge: previewBadge,
      patched: false,
      keyless,
      verified:
        currentCreator?.rank === 'Trusted Creator' || currentCreator?.rank === 'Admin',
      trending: false,
      likes: 1,
      dislikes: 0,
      downloadsCount: 14800,
      downloadsLabel: '14.8k',
      authorName: currentCreator ? `${currentCreator.name} - Partner` : 'Creator - Partner',
      authorSlug: currentCreator?.slug || 'vyntrix',
      authorRole: 'Partner',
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
      description: description.trim() || 'Live Studio card preview.',
      luaCode,
    }),
    [
      editingScriptId,
      title,
      gameName,
      previewBadge,
      keyless,
      currentCreator,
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
  const isFormReadyToPublish =
    step1Check.valid &&
    step2Check.valid &&
    step3Check.valid &&
    currentCreator?.rank !== 'Suspended';

  const resetScriptDraft = () => {
    setFormStep(1);
    setEditingScriptId(null);
    setTitle('');
    setGameName('');
    setKeyless(true);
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
    setKeyless(script.keyless);
    setTestedExecutors(script.testedExecutors.filter((exec) => exec !== 'Untested'));
    setThumbnailUrl(script.thumbnailUrl || '');
    setUploadedFileName(script.thumbnailUrl ? 'Current Thumbnail' : null);
    setUnlockFlow(script.unlockFlow === 'ogads' ? 'sub2unlock-ogads' : script.unlockFlow || 'sub2unlock-ogads');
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

  const handleCopyScriptLink = (script: ScriptItem) => {
    setCopiedLinkId(script.id);
    if (copyLinkTimerRef.current !== null) {
      window.clearTimeout(copyLinkTimerRef.current);
    }
    copyLinkTimerRef.current = window.setTimeout(() => setCopiedLinkId(null), 2000);

    try {
      const shareUrl = `${window.location.origin}/script/${script.slug}`;
      void navigator.clipboard?.writeText(shareUrl)?.catch(() => {});
    } catch {
      // Ignore clipboard failures
    }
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
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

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

  const handleAddUnlockTask = () => {
    setUnlockTasks((prev) => [
      ...prev,
      {
        id: `studio-task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        platform: 'YouTube',
        action: 'Subscribe',
        url: currentCreator?.youtubeUrl || siteSettings.defaultYoutubeUrl,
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
    if (!currentCreator || currentCreator.rank === 'Suspended') return;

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

    const isTrusted =
      currentCreator.rank === 'Trusted Creator' || currentCreator.rank === 'Admin';

    const draft: NewScriptInput = {
      title,
      gameName,
      keyless,
      badge: 'NONE',
      patched: false,
      verified: isTrusted,
      thumbnailUrl,
      luaCode,
      featuresText,
      description,
      seoTags: finalTags,
      authorSlug: currentCreator.slug,
      authorName: `${currentCreator.name} - Partner`,
      authorRole: 'Partner',
      testedExecutors: effectiveTestedExecutors,
      unlockFlow,
      unlockTasks,
    };

    setStepAttempted({ 1: false, 2: false, 3: false });
    setDraftSavedMsg(false);

    if (editingScriptId) {
      const updated = updateScript(editingScriptId, draft);
      if (updated) {
        setPublishModalState({
          open: true,
          slug: updated.slug,
          title: updated.title,
          isEditing: true,
          pendingReview: !isTrusted,
        });
      }
    } else {
      const created = publishScript(draft);
      setPublishModalState({
        open: true,
        slug: created.slug,
        title: created.title,
        isEditing: false,
        pendingReview: !isTrusted,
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
      // Ignore
    }
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleSavePayoutMethod = () => {
    if (!currentCreator) return;
    updateCreatorProfile(currentCreator.slug, {
      payoutMethod,
      payoutAddress: payoutAddress.trim(),
    });
    setPayoutFeedback({
      type: 'success',
      message: `Saved ${payoutMethod} payout address.`,
    });
  };

  const handleSubmitWithdrawal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentCreator) return;
    const numericAmount = Number(withdrawAmount);
    const result = requestWithdrawal({
      creatorSlug: currentCreator.slug,
      method: payoutMethod,
      address: payoutAddress,
      amount: numericAmount,
    });
    if (!result.ok) {
      setPayoutFeedback({
        type: 'error',
        message: result.error || 'Could not submit withdrawal request.',
      });
      return;
    }
    setWithdrawAmount('');
    setPayoutFeedback({
      type: 'success',
      message: `Withdrawal of ${formatCurrencyUsd(numericAmount)} submitted for admin payout!`,
    });
  };

  const handleSaveProfileSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentCreator) return;
    const parsedSpecs = profileSpecialties
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    updateCreatorProfile(currentCreator.slug, {
      bannerUrl: profileBannerUrl.trim() || undefined,
      avatarUrl: profileAvatarUrl.trim() || undefined,
      avatarFrame: profileFrame,
      bio: profileBio.trim() || currentCreator.bio,
      specialties: parsedSpecs.length > 0 ? parsedSpecs : currentCreator.specialties,
      youtubeUrl: profileYoutubeUrl.trim() || currentCreator.youtubeUrl,
      discordUrl: profileDiscordUrl.trim() || currentCreator.discordUrl,
      xUrl: profileXUrl.trim() || currentCreator.xUrl,
    });

    setProfileSavedToast(true);
    window.setTimeout(() => setProfileSavedToast(false), 3000);
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyName.trim() || !applyEmail.trim()) return;
    setAuthError(null);
    setApplicationConfirmNotice(null);

    if (isSupabaseConfigured) {
      setAuthSubmitting(true);
      const res = await signUpCreatorWithSupabase({
        name: applyName,
        email: applyEmail,
        password: applyPassword,
        specialty: applySpecialty,
        sampleUrl: applySampleUrl,
        bio: applyBio,
      });
      setAuthSubmitting(false);
      if (!res.ok) {
        setAuthError(res.error || 'Could not submit creator signup.');
        return;
      }
      setApplicationSuccessName(applyName.trim());
      if (res.requiresEmailConfirmation) {
        setApplicationConfirmNotice(
          'Check your email inbox to confirm your address before signing in.'
        );
      }
      setApplyName('');
      setApplyEmail('');
      setApplyPassword('');
      setApplySampleUrl('');
      setApplyBio('');
      return;
    }

    const created = submitCreatorApplication({
      name: applyName,
      email: applyEmail,
      specialty: applySpecialty,
      sampleUrl: applySampleUrl,
      bio: applyBio,
    });
    setApplicationSuccessName(created.name);
    setApplyName('');
    setApplyEmail('');
    setApplySampleUrl('');
    setApplyBio('');
  };

  const handleStudioSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!isSupabaseConfigured) {
      loginAsCreator('vyntrix');
      return;
    }
    setAuthSubmitting(true);
    const res = await signInWithSupabase(signinEmail, signinPassword);
    setAuthSubmitting(false);
    if (!res.ok) {
      setAuthError(res.error || 'Invalid email or password.');
    }
  };

  const handleStudioSignOut = () => {
    if (isSupabaseConfigured) {
      void signOutSupabase();
    } else {
      setLoggedCreatorSlug(null);
    }
  };

  const loginAsCreator = (slug: string) => {
    setLoggedCreatorSlug(slug);
    setActiveTab('overview');
    resetScriptDraft();
  };

  const navItems: {
    id: StudioTab;
    label: string;
    mobileLabel: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'overview', label: 'Overview', mobileLabel: 'Overview', icon: LayoutDashboard },
    { id: 'scripts', label: 'My Scripts', mobileLabel: 'My Scripts', icon: FileCode2 },
    {
      id: 'new-script',
      label: editingScriptId ? 'Edit Script' : 'New Script',
      mobileLabel: editingScriptId ? 'Edit' : '+ New',
      icon: PlusCircle,
    },
    { id: 'analytics', label: 'Analytics & Payouts', mobileLabel: 'Analytics', icon: BarChart3 },
    { id: 'profile', label: 'Profile Settings', mobileLabel: 'Profile', icon: UserCircle2 },
  ];

  const sectionTitleMap: Record<StudioTab, string> = {
    overview: 'Overview',
    scripts: 'My Scripts',
    'new-script': editingScriptId ? 'Edit Script' : 'New Script',
    analytics: 'Analytics & Payouts',
    profile: 'Profile Settings',
  };

  // STUDIO LOGIN & SIGNUP GATE (Dual-Mode: Real Supabase Auth vs Demo Creator Preview)
  if (isSupabaseConfigured && authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#090C14] text-sm font-semibold text-[#94A3B8]">
        Loading Creator Studio session...
      </div>
    );
  }

  if (!currentCreator) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#090C14] px-4 py-12 text-[#F8FAFC]">
        <div className="w-full max-w-md rounded-2xl bg-[#141A29] p-6 shadow-[0_20px_54px_rgba(0,0,0,0.7)] sm:p-8">
          <div className="flex items-center justify-between gap-2">
            <Logo />
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1B2338] px-3 py-1 text-[11px] font-bold text-[#34D399]">
              <Sparkles className="h-3 w-3 text-[#10B981]" aria-hidden="true" />
              <span>CREATOR STUDIO</span>
            </span>
          </div>

          {/* Auth Mode Switcher: Sign In vs Apply for Creator Account */}
          <div
            role="tablist"
            aria-label="Creator studio authentication mode"
            className="mt-6 grid grid-cols-2 gap-1.5 rounded-xl bg-[#0B0F19] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={authMode === 'signin'}
              onClick={() => {
                setAuthMode('signin');
                setApplicationSuccessName(null);
                setApplicationConfirmNotice(null);
                setAuthError(null);
              }}
              className={`rounded-lg py-2 text-xs font-bold transition-all cursor-pointer ${
                authMode === 'signin'
                  ? 'bg-gradient-to-b from-[#5B7BFF] to-[#3651D4] text-white shadow-[0_3px_10px_rgba(67,97,238,0.4)]'
                  : 'text-[#94A3B8] hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={authMode === 'apply'}
              onClick={() => {
                setAuthMode('apply');
                setAuthError(null);
              }}
              className={`rounded-lg py-2 text-xs font-bold transition-all cursor-pointer ${
                authMode === 'apply'
                  ? 'bg-gradient-to-b from-[#5B7BFF] to-[#3651D4] text-white shadow-[0_3px_10px_rgba(67,97,238,0.4)]'
                  : 'text-[#94A3B8] hover:text-white'
              }`}
            >
              Apply for Creator Account
            </button>
          </div>

          {authError && (
            <div className="mt-4 rounded-xl bg-[#3A1620] px-3.5 py-2.5 text-xs font-semibold text-[#FCA5A5]">
              {authError}
            </div>
          )}

          {authMode === 'signin' ? (
            <>
              <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-white">
                Creator Studio Sign-In
              </h1>
              <p className="mt-1.5 text-sm text-[#94A3B8]">
                Publish releases, track 3-day earnings, request payouts, and customize your public
                profile.
              </p>

              <form onSubmit={handleStudioSignInSubmit} className="mt-5 space-y-3.5">
                <div>
                  <label htmlFor="studio-login-email" className="block text-xs font-semibold text-[#CBD5E1]">
                    Creator Email
                  </label>
                  <input
                    id="studio-login-email"
                    type="email"
                    required={isSupabaseConfigured}
                    value={signinEmail}
                    onChange={(e) => setSigninEmail(e.target.value)}
                    placeholder="creator@haxscripts.com"
                    className="mt-1.5 w-full rounded-xl bg-[#1B2338] px-3.5 py-2.5 text-sm text-white placeholder-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                  />
                </div>

                <div>
                  <label htmlFor="studio-login-password" className="block text-xs font-semibold text-[#CBD5E1]">
                    Password
                  </label>
                  <input
                    id="studio-login-password"
                    type="password"
                    required={isSupabaseConfigured}
                    value={signinPassword}
                    onChange={(e) => setSigninPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="mt-1.5 w-full rounded-xl bg-[#1B2338] px-3.5 py-2.5 text-sm text-white placeholder-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                  />
                </div>

                <div className="space-y-2.5 pt-2">
                  <Button3D
                    type="submit"
                    variant="primary"
                    size="lg"
                    disabled={authSubmitting}
                    className="w-full"
                  >
                    <UserCheck className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {authSubmitting
                        ? 'Signing In...'
                        : isSupabaseConfigured
                        ? 'Sign In to Creator Studio'
                        : 'Enter Demo Studio as Vyntrix'}
                    </span>
                  </Button3D>

                  {!isSupabaseConfigured && (
                    <>
                      <p className="text-center text-[11px] font-medium text-[#34D399]">
                        Trusted Creator — Instant Auto-Publish
                      </p>

                      <Button3D
                        type="button"
                        variant="secondary"
                        size="md"
                        onClick={() => loginAsCreator('novalua')}
                        className="w-full"
                      >
                        <Clock className="h-4 w-4 text-[#FACC15]" aria-hidden="true" />
                        <span>Enter Demo Studio as Standard Creator</span>
                      </Button3D>
                      <p className="text-center text-[11px] font-medium text-[#FACC15]">
                        Standard Creator (NovaLua) — Posts Require Admin Approval
                      </p>
                    </>
                  )}
                </div>
              </form>
            </>
          ) : (
            <div className="mt-5">
              <h1 className="text-2xl font-extrabold tracking-tight text-white">
                Apply as a Creator
              </h1>
              <p className="mt-1.5 text-sm text-[#94A3B8]">
                Submit your LuaU portfolio to unlock creator payouts and verified badges.
              </p>

              {applicationSuccessName && (
                <div className="mt-4 rounded-xl bg-[#0F3128] p-4 text-left">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#6EE7B7]">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" aria-hidden="true" />
                    <span>Application Submitted!</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#CBD5E1]">
                    <strong>{applicationSuccessName}</strong> was added with status{' '}
                    <span className="font-bold text-[#C4B5FD]">Pending Approval</span> and is now
                    visible inside <strong>/admin → Creators &amp; Ranks</strong>.
                    {applicationConfirmNotice ? ` ${applicationConfirmNotice}` : ''}
                  </p>
                  {!isSupabaseConfigured && (
                    <div className="mt-3 flex items-center gap-2">
                      <Button3D variant="emerald" size="sm" to="/admin">
                        Review in Admin CMS
                      </Button3D>
                    </div>
                  )}
                </div>
              )}

              <form onSubmit={handleApplySubmit} className="mt-4 space-y-3.5">
                <div>
                  <label htmlFor="apply-name" className="block text-xs font-semibold text-[#CBD5E1]">
                    Creator Display Name <span className="text-[#FCA5A5]">*</span>
                  </label>
                  <input
                    id="apply-name"
                    type="text"
                    required
                    value={applyName}
                    onChange={(e) => setApplyName(e.target.value)}
                    placeholder="e.g. KairoScripts"
                    className="mt-1.5 w-full rounded-xl bg-[#1B2338] px-3.5 py-2.5 text-sm text-white placeholder-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                  />
                </div>

                <div>
                  <label htmlFor="apply-email" className="block text-xs font-semibold text-[#CBD5E1]">
                    {isSupabaseConfigured ? 'Email Address' : 'Email or Discord Handle'}{' '}
                    <span className="text-[#FCA5A5]">*</span>
                  </label>
                  <input
                    id="apply-email"
                    type={isSupabaseConfigured ? 'email' : 'text'}
                    required
                    value={applyEmail}
                    onChange={(e) => setApplyEmail(e.target.value)}
                    placeholder="kairo@haxmail.dev"
                    className="mt-1.5 w-full rounded-xl bg-[#1B2338] px-3.5 py-2.5 text-sm text-white placeholder-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                  />
                </div>

                {isSupabaseConfigured && (
                  <div>
                    <label htmlFor="apply-password" className="block text-xs font-semibold text-[#CBD5E1]">
                      Account Password (min. 8 chars) <span className="text-[#FCA5A5]">*</span>
                    </label>
                    <input
                      id="apply-password"
                      type="password"
                      required
                      minLength={8}
                      value={applyPassword}
                      onChange={(e) => setApplyPassword(e.target.value)}
                      placeholder="Create a secure password"
                      className="mt-1.5 w-full rounded-xl bg-[#1B2338] px-3.5 py-2.5 text-sm text-white placeholder-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="apply-specialty" className="block text-xs font-semibold text-[#CBD5E1]">
                      Specialties
                    </label>
                    <input
                      id="apply-specialty"
                      type="text"
                      value={applySpecialty}
                      onChange={(e) => setApplySpecialty(e.target.value)}
                      className="mt-1.5 w-full rounded-xl bg-[#1B2338] px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                    />
                  </div>
                  <div>
                    <label htmlFor="apply-sample" className="block text-xs font-semibold text-[#CBD5E1]">
                      Sample / YouTube URL
                    </label>
                    <input
                      id="apply-sample"
                      type="url"
                      value={applySampleUrl}
                      onChange={(e) => setApplySampleUrl(e.target.value)}
                      placeholder="https://youtube.com/@..."
                      className="mt-1.5 w-full rounded-xl bg-[#1B2338] px-3 py-2 text-xs text-white placeholder-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="apply-bio" className="block text-xs font-semibold text-[#CBD5E1]">
                    Short Bio
                  </label>
                  <textarea
                    id="apply-bio"
                    rows={2}
                    value={applyBio}
                    onChange={(e) => setApplyBio(e.target.value)}
                    placeholder="Tell admins what games and LuaU scripts you maintain..."
                    className="mt-1.5 w-full rounded-xl bg-[#1B2338] p-3 text-xs text-white placeholder-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                  />
                </div>

                <div className="pt-1">
                  <Button3D
                    type="submit"
                    variant="primary"
                    size="lg"
                    disabled={authSubmitting}
                    className="w-full"
                  >
                    <Rocket className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {authSubmitting ? 'Submitting...' : 'Submit Creator Application'}
                    </span>
                  </Button3D>
                </div>
              </form>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 pt-4 text-xs text-[#94A3B8]">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 font-semibold text-[#60A5FA] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Live Site</span>
            </Link>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 font-semibold text-[#93C5FD] hover:text-white"
            >
              <span>Admin CMS</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const creatorRank: CreatorRank = currentCreator.rank || 'Standard';
  const rankBadge = RANK_BADGE_MAP[creatorRank] || RANK_BADGE_MAP.Standard;

  return (
    <div className="flex min-h-screen bg-[#090C14] text-[#F8FAFC]">
      {/* Desktop Left Sidebar (#0D121E, 5 Tabs) */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between bg-[#0D121E] p-4 lg:flex">
        <div>
          <Link to="/" className="inline-flex items-center gap-2 px-2 py-1">
            <Logo />
          </Link>
          <div className="mt-2 px-2">
            <span className="inline-flex items-center rounded-md bg-[#1B2338] px-2 py-0.5 text-[10px] font-extrabold tracking-wider text-[#34D399]">
              CREATOR STUDIO
            </span>
          </div>

          <nav aria-label="Creator studio navigation" className="mt-6 space-y-1.5">
            {navItems.map((item) => {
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
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-b from-[#5B7BFF] to-[#3651D4] text-white shadow-[0_6px_20px_rgba(67,97,238,0.45)]'
                      : 'text-[#94A3B8] hover:bg-[#141A29] hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 pt-4">
          <Link
            to={`/creator/${currentCreator.slug}`}
            className="flex items-center justify-between rounded-xl bg-[#141A29] px-3.5 py-2.5 text-xs font-semibold text-[#93C5FD] transition-colors hover:bg-[#1B2338] hover:text-white"
          >
            <span>Public Creator Page</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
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
              <span className="hidden rounded bg-[#1B2338] px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#34D399] lg:inline-block">
                STUDIO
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

              <span
                className={`hidden items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold sm:inline-flex ${rankBadge.pillClass}`}
              >
                <span>{rankBadge.label}</span>
              </span>

              <div className="hidden items-center gap-2 rounded-full bg-[#141A29] px-3 py-1.5 text-xs font-semibold text-[#E2E8F0] sm:flex">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#1E2E5C] text-[10px] font-extrabold text-[#60A5FA]">
                  {currentCreator.initials}
                </span>
                <span>{currentCreator.name}</span>
                <BadgeCheck className="h-3.5 w-3.5 text-[#3B82F6]" aria-hidden="true" />
              </div>

              <button
                type="button"
                onClick={handleStudioSignOut}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1B2338] px-3 py-1.5 text-xs font-semibold text-[#CBD5E1] transition-colors hover:bg-[#24304D] hover:text-white cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5 text-[#94A3B8]" aria-hidden="true" />
                <span>Log Out</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-4 pb-36 sm:p-6 sm:pb-36 lg:p-8">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="text-2xl font-extrabold text-white">
                      Welcome, {currentCreator.name}
                    </h1>
                    <span
                      className={`rounded-full px-3 py-0.5 text-xs font-bold ${rankBadge.pillClass}`}
                    >
                      {rankBadge.label} — {rankBadge.detail}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[#94A3B8]">
                    Track your script installs, creator balance, and release status.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div
                    role="group"
                    aria-label="Studio installs timeframe filter"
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

              {/* 4 KPI Stat Cards (2x2 on mobile, 4-col on desktop) */}
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <div className="rounded-2xl bg-[#141A29] p-4 shadow-[0_12px_28px_rgba(0,0,0,0.48)] sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#94A3B8]">My Total Installs</span>
                    <Download className="h-4 w-4 shrink-0 text-[#34D399]" aria-hidden="true" />
                  </div>
                  <p className="mt-2.5 text-2xl font-extrabold text-white tabular-nums sm:text-3xl">
                    {formatCompactCount(myTotalInstalls)}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#141A29] p-4 shadow-[0_12px_28px_rgba(0,0,0,0.48)] sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#94A3B8]">My Scripts</span>
                    <FileCode2 className="h-4 w-4 shrink-0 text-[#60A5FA]" aria-hidden="true" />
                  </div>
                  <p className="mt-2.5 text-2xl font-extrabold text-white tabular-nums sm:text-3xl">
                    {myScripts.length}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#141A29] p-4 shadow-[0_12px_28px_rgba(0,0,0,0.48)] sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#94A3B8]">
                      Available Balance ($)
                    </span>
                    <Wallet className="h-4 w-4 shrink-0 text-[#34D399]" aria-hidden="true" />
                  </div>
                  <p
                    data-testid="studio-overview-balance"
                    className="mt-2.5 text-2xl font-extrabold text-[#34D399] tabular-nums sm:text-3xl"
                  >
                    {formatCurrencyUsd(currentCreator.availableBalance || 0)}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#141A29] p-4 shadow-[0_12px_28px_rgba(0,0,0,0.48)] sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#94A3B8]">My Followers</span>
                    <Users className="h-4 w-4 shrink-0 text-[#60A5FA]" aria-hidden="true" />
                  </div>
                  <p className="mt-2.5 text-2xl font-extrabold text-white tabular-nums sm:text-3xl">
                    {currentCreator.followersCount ?? 0}
                  </p>
                </div>
              </div>

              {/* Clean 3-Line My Recent Scripts */}
              <div className="rounded-2xl bg-[#141A29] shadow-[0_12px_28px_rgba(0,0,0,0.48)]">
                <div className="flex items-center justify-between rounded-t-2xl bg-[#1B2338] px-5 py-3.5">
                  <h2 className="text-sm font-bold text-white">My Recent Scripts</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('scripts')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#60A5FA] hover:text-white cursor-pointer"
                  >
                    <span>View All</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                {myScripts.length === 0 ? (
                  <div className="p-8 text-center">
                    <p className="text-sm font-bold text-white">You haven&apos;t published any scripts yet</p>
                    <p className="mt-1 text-xs text-[#94A3B8]">
                      Create your first release in Step 1 to start earning from Sub2Unlock &amp;
                      installs.
                    </p>
                    <div className="mt-4">
                      <Button3D
                        variant="primary"
                        size="sm"
                        onClick={() => {
                          resetScriptDraft();
                          setActiveTab('new-script');
                        }}
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Create First Script</span>
                      </Button3D>
                    </div>
                  </div>
                ) : (
                  <div className="divide-y divide-[#1B2338]">
                    {myScripts.slice(0, 5).map((s) => {
                      const metric = getScriptInstallMetric(s, overviewTimeframe);
                      const isCopied = copiedLinkId === s.id;
                      return (
                        <div
                          key={s.id}
                          className="flex flex-col gap-2.5 px-5 py-4 transition-colors last:rounded-b-2xl hover:bg-[#192136]"
                        >
                          {/* Line 1: Bold Title + Status Pill */}
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="min-w-0 text-sm font-bold text-white">{s.title}</p>
                            {s.patched ? (
                              <span className="rounded-full bg-[#3A1620] px-2 py-0.5 text-[10px] font-extrabold text-[#FDA4AF]">
                                Patched
                              </span>
                            ) : !s.verified ? (
                              <span className="rounded-full bg-[#292314] px-2 py-0.5 text-[10px] font-extrabold text-[#FACC15]">
                                Pending Review
                              </span>
                            ) : (
                              <span className="rounded-full bg-[#0F3128] px-2 py-0.5 text-[10px] font-extrabold text-[#34D399]">
                                Live
                              </span>
                            )}
                          </div>

                          {/* Line 2: Game · Time + Installs · Likes · Dislikes */}
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#94A3B8]">
                            <span>
                              {s.gameName} · {s.timeAgo}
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

                          {/* Line 3: Copy Link & Edit */}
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
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: MY SCRIPTS (Strictly Creator's Own Scripts, Paginated) */}
          {activeTab === 'scripts' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-2xl font-extrabold text-white">
                  My Scripts ({filteredMyScripts.length})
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

              <div className="flex items-center rounded-2xl bg-[#141A29] p-4 shadow-[0_12px_28px_rgba(0,0,0,0.48)]">
                <div className="flex w-full items-center rounded-xl bg-[#1B2338] px-3.5 py-2 sm:max-w-sm">
                  <Search className="mr-2 h-4 w-4 shrink-0 text-[#60A5FA]" aria-hidden="true" />
                  <input
                    type="search"
                    value={tableSearch}
                    onChange={(e) => setTableSearch(e.target.value)}
                    placeholder="Search my scripts or games..."
                    aria-label="Search my scripts"
                    className="w-full bg-transparent text-xs text-white placeholder-[#64748B] focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-2xl bg-[#141A29] shadow-[0_12px_28px_rgba(0,0,0,0.48)]">
                <div className="overflow-x-auto scrollbar-thin rounded-t-2xl">
                  <table className="w-full min-w-[760px] text-left text-xs">
                    <thead className="bg-[#1B2338] text-[#94A3B8]">
                      <tr>
                        <th className="min-w-[230px] px-4 py-3.5 font-semibold">Script</th>
                        <th className="px-4 py-3.5 font-semibold">Installs</th>
                        <th className="px-4 py-3.5 font-semibold">Votes</th>
                        <th className="px-4 py-3.5 font-semibold">Status</th>
                        <th className="px-4 py-3.5 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1B2338]">
                      {paginatedMyScripts.items.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-4 py-8 text-center text-xs text-[#94A3B8]">
                            No scripts found for {currentCreator.name}.
                          </td>
                        </tr>
                      ) : (
                        paginatedMyScripts.items.map((item) => {
                          const metric = getScriptInstallMetric(item, overviewTimeframe);
                          const isCopied = copiedLinkId === item.id;
                          return (
                            <tr key={item.id} className="transition-colors hover:bg-[#192136]">
                              <td className="min-w-[230px] px-4 py-3.5">
                                <div className="font-bold text-white">{item.title}</div>
                                <div className="mt-0.5 text-[11px] text-[#94A3B8]">
                                  {item.gameName} · {item.timeAgo}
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
                              <td className="px-4 py-3.5 whitespace-nowrap">
                                {item.patched ? (
                                  <span className="inline-flex items-center rounded-full bg-[#3A1620] px-2.5 py-0.5 font-semibold text-[#FDA4AF]">
                                    Patched
                                  </span>
                                ) : !item.verified ? (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-[#292314] px-2.5 py-0.5 font-semibold text-[#FACC15]">
                                    <Clock className="h-3 w-3" aria-hidden="true" />
                                    <span>Pending Review</span>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-[#0F3128] px-2.5 py-0.5 font-semibold text-[#34D399]">
                                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                    <span>Live</span>
                                  </span>
                                )}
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

                {/* Pagination Footer */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-b-2xl bg-[#101624] px-4 py-3 text-xs text-[#94A3B8]">
                  <div className="flex items-center gap-2">
                    <label htmlFor="studio-scripts-page-size" className="font-medium text-[#94A3B8]">
                      Items per page:
                    </label>
                    <select
                      id="studio-scripts-page-size"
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
                      {paginatedMyScripts.rangeLabel}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label="Previous page"
                        disabled={paginatedMyScripts.page <= 1}
                        onClick={() => setTablePage(Math.max(1, paginatedMyScripts.page - 1))}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#1B2338] text-[#CBD5E1] transition-colors hover:bg-[#24304D] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label="Next page"
                        disabled={paginatedMyScripts.page >= paginatedMyScripts.totalPages}
                        onClick={() =>
                          setTablePage(
                            Math.min(paginatedMyScripts.totalPages, paginatedMyScripts.page + 1)
                          )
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

          {/* TAB 3: NEW SCRIPT (3-Step Validated Flow — Zero Admin-Only Controls) */}
          {activeTab === 'new-script' && (
            <div>
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
                      {editingScriptId ? 'Edit Script Release' : 'Publish New Script'}
                    </h1>
                    <span
                      className={`rounded-full px-3 py-0.5 text-xs font-bold ${rankBadge.pillClass}`}
                    >
                      {creatorRank === 'Trusted Creator' || creatorRank === 'Admin'
                        ? 'Instant Publish'
                        : 'Submits for Review'}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[#94A3B8]">
                    Complete the 3 steps and configure your creator Sub2Unlock tasks.
                  </p>
                </div>

                {editingScriptId && (
                  <Button3D variant="secondary" size="sm" onClick={resetScriptDraft}>
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Cancel Edit</span>
                  </Button3D>
                )}
              </div>

              {currentCreator.rank === 'Suspended' && (
                <div className="mb-6 rounded-2xl bg-[#3A1620] px-5 py-4 text-sm font-semibold text-[#FDA4AF]">
                  Your creator account is currently suspended. Contact an administrator to restore
                  publishing access.
                </div>
              )}

              {draftSavedMsg && (
                <div className="mb-6 flex items-center gap-2.5 rounded-2xl bg-[#1B2338] px-5 py-3 text-sm font-semibold text-[#93C5FD]">
                  <Save className="h-4 w-4 text-[#60A5FA]" aria-hidden="true" />
                  <span>Draft saved to local Studio session.</span>
                </div>
              )}

              <form
                id="studio-script-form"
                onSubmit={handlePublish}
                className="grid grid-cols-1 gap-6 lg:grid-cols-12"
              >
                <div className="flex flex-col justify-between rounded-2xl bg-[#141A29] p-5 shadow-[0_12px_28px_rgba(0,0,0,0.48)] sm:p-6 lg:col-span-7">
                  <div>
                    {/* 3-Step Tab Bar */}
                    <div
                      role="tablist"
                      aria-label="Studio script editor steps"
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

                    {/* STEP 1: BASICS & MEDIA */}
                    {formStep === 1 && (
                      <div className="space-y-5">
                        <div>
                          <label
                            htmlFor="studio-script-title"
                            className="block text-xs font-semibold text-[#CBD5E1]"
                          >
                            Script Title <span className="text-[#FCA5A5]">*</span>
                          </label>
                          <input
                            id="studio-script-title"
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g. Blox Fruits - Auto-Farm & Raid Hub v4.8"
                            className="mt-1.5 w-full rounded-xl bg-[#1B2338] px-3.5 py-2.5 text-sm text-white placeholder-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                          />
                          {stepAttempted[1] && step1Check.errors.title && (
                            <p className="mt-1 text-xs font-medium text-[#FCA5A5]">
                              {step1Check.errors.title}
                            </p>
                          )}
                        </div>

                        <div className="relative">
                          <label
                            htmlFor="studio-game-name"
                            className="block text-xs font-semibold text-[#CBD5E1]"
                          >
                            Roblox Game Name <span className="text-[#FCA5A5]">*</span>
                          </label>
                          <div className="relative mt-1.5">
                            <input
                              id="studio-game-name"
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

                        {/* Thumbnail Upload */}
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

                    {/* STEP 2: CODE & SEO */}
                    {formStep === 2 && (
                      <div className="space-y-5">
                        <div>
                          <div className="flex items-center justify-between">
                            <label
                              htmlFor="studio-lua-editor"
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
                            id="studio-lua-editor"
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
                            htmlFor="studio-overview-desc"
                            className="block text-xs font-semibold text-[#CBD5E1]"
                          >
                            Overview &amp; SEO Description <span className="text-[#FCA5A5]">*</span>
                          </label>
                          <textarea
                            id="studio-overview-desc"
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
                            htmlFor="studio-features-list"
                            className="block text-xs font-semibold text-[#CBD5E1]"
                          >
                            Features Checklist (1 per line)
                          </label>
                          <textarea
                            id="studio-features-list"
                            rows={3}
                            value={featuresText}
                            onChange={(e) => setFeaturesText(e.target.value)}
                            placeholder="Auto Farm&#10;Anti-AFK&#10;Silent Aim"
                            className="mt-1.5 w-full rounded-xl bg-[#1B2338] p-3 text-xs leading-relaxed text-white placeholder-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="studio-seo-tag-chip-input"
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
                              id="studio-seo-tag-chip-input"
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

                    {/* STEP 3: UNLOCK TASKS (Creator Sub2Unlock Builder ONLY — No Admin Controls) */}
                    {formStep === 3 && (
                      <div className="space-y-5">
                        <div className="rounded-xl bg-[#0B0F19] p-4">
                          <span className="block text-xs font-semibold text-[#CBD5E1]">
                            Creator Unlock Flow
                          </span>
                          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                            {STUDIO_UNLOCK_FLOWS.map((flow) => {
                              const active = unlockFlow === flow.id;
                              return (
                                <button
                                  key={flow.id}
                                  type="button"
                                  onClick={() => setUnlockFlow(flow.id)}
                                  className={`rounded-xl p-3 text-left transition-all cursor-pointer ${
                                    active
                                      ? 'bg-[#4361EE] text-white shadow-[0_3px_0_#1C2E85]'
                                      : 'bg-[#1B2338] text-[#CBD5E1] hover:bg-[#232D47]'
                                  }`}
                                >
                                  <div className="text-xs font-bold">{flow.label}</div>
                                  <div className="mt-1 text-[10px] opacity-80">{flow.desc}</div>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {unlockFlow !== 'direct' ? (
                          <div className="space-y-3 rounded-xl bg-[#0B0F19] p-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <h2 className="text-xs font-bold text-white">
                                  Creator Sub2Unlock Task Builder
                                </h2>
                                <p className="mt-0.5 text-[11px] text-[#94A3B8]">
                                  Add your YouTube, Discord, Roblox, or TikTok steps for UnlockModal
                                  Step 1.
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
                                    <div key={task.id} className="rounded-xl bg-[#141A29] p-3">
                                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12 sm:items-center">
                                        <div className="sm:col-span-3">
                                          <select
                                            aria-label="Platform"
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
                                          <select
                                            aria-label="Action"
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
                                          <input
                                            type="url"
                                            aria-label="Task URL"
                                            value={task.url}
                                            onChange={(e) =>
                                              handleUpdateTaskField(task.id, {
                                                url: e.target.value,
                                              })
                                            }
                                            placeholder="https://..."
                                            className={`w-full rounded-lg bg-[#1B2338] px-2.5 py-2 text-xs text-white placeholder-[#64748B] focus:outline-none focus:ring-2 ${
                                              urlValid
                                                ? 'focus:ring-[#4361EE]'
                                                : 'ring-1 ring-[#FCA5A5] focus:ring-[#FCA5A5]'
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
                            Direct flow skips unlock tasks — players immediately access your Lua
                            loader.
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Desktop Stepper Footer */}
                  <div className="mt-6 hidden items-center justify-between gap-3 pt-4 lg:flex">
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

                {/* Desktop Right Column: Sticky Live Preview & Publish */}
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

              {/* Mobile Sticky Action Bar (< 1024px) */}
              <div
                aria-label="Mobile studio publish actions"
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
                    form="studio-script-form"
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

              {/* Mobile Live Preview Modal */}
              {mobilePreviewOpen && (
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="studio-mobile-preview-title"
                  className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 lg:hidden"
                  onClick={() => setMobilePreviewOpen(false)}
                >
                  <div
                    className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-[#141A29] p-5 shadow-[0_24px_60px_rgba(0,0,0,0.8)]"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <h2 id="studio-mobile-preview-title" className="text-sm font-bold text-white">
                        Live ScriptCard Preview
                      </h2>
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
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: ANALYTICS & PAYOUTS */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-extrabold text-white">Analytics &amp; Payouts</h1>
                  <p className="mt-1 text-sm text-[#94A3B8]">
                    Your 3-day logged Views, Clicks, and Payout ($) earnings plus withdrawal
                    requests.
                  </p>
                </div>

                <div
                  role="group"
                  aria-label="Creator analytics timeframe filter"
                  className="inline-flex rounded-xl bg-[#141A29] p-1 shadow-[0_6px_18px_rgba(0,0,0,0.4)]"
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

              {/* 4 KPI Stat Cards */}
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <div className="rounded-2xl bg-[#141A29] p-4 shadow-[0_12px_28px_rgba(0,0,0,0.48)] sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#94A3B8]">
                      Available Balance ($)
                    </span>
                    <Wallet className="h-4 w-4 shrink-0 text-[#34D399]" aria-hidden="true" />
                  </div>
                  <p
                    data-testid="studio-available-balance"
                    className="mt-2.5 text-2xl font-extrabold text-[#34D399] tabular-nums sm:text-3xl"
                  >
                    {formatCurrencyUsd(currentCreator.availableBalance || 0)}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#141A29] p-4 shadow-[0_12px_28px_rgba(0,0,0,0.48)] sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#94A3B8]">Total Paid ($)</span>
                    <DollarSign className="h-4 w-4 shrink-0 text-[#60A5FA]" aria-hidden="true" />
                  </div>
                  <p
                    data-testid="studio-total-paid"
                    className="mt-2.5 text-2xl font-extrabold text-white tabular-nums sm:text-3xl"
                  >
                    {formatCurrencyUsd(currentCreator.totalPaid || 0)}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#141A29] p-4 shadow-[0_12px_28px_rgba(0,0,0,0.48)] sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#94A3B8]">Views</span>
                    <Eye className="h-4 w-4 shrink-0 text-[#FBBF24]" aria-hidden="true" />
                  </div>
                  <p className="mt-2.5 text-2xl font-extrabold text-white tabular-nums sm:text-3xl">
                    {formatCompactCount(myAnalyticsKpis.totalViews)}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#141A29] p-4 shadow-[0_12px_28px_rgba(0,0,0,0.48)] sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#94A3B8]">Clicks</span>
                    <MousePointerClick className="h-4 w-4 shrink-0 text-[#38BDF8]" aria-hidden="true" />
                  </div>
                  <p className="mt-2.5 text-2xl font-extrabold text-white tabular-nums sm:text-3xl">
                    {formatCompactCount(myAnalyticsKpis.totalClicks)}
                  </p>
                </div>
              </div>

              {/* Mixed Bar + Line Chart */}
              <AnalyticsMixChart
                data={myAnalyticsSeries}
                title="My 3-Day Traffic & Payout Chart"
                subtitle="Filtered strictly to your creator scripts."
              />

              {/* Payout Method & Withdraw + Payout History */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Payout Method & Withdraw Card */}
                <form
                  onSubmit={handleSubmitWithdrawal}
                  className="space-y-4 rounded-2xl bg-[#141A29] p-5 shadow-[0_12px_28px_rgba(0,0,0,0.48)] sm:p-6 lg:col-span-5"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-white">Payout Method &amp; Withdraw</h2>
                    <span className="rounded-full bg-[#0F3128] px-2.5 py-0.5 text-[11px] font-bold text-[#34D399] tabular-nums">
                      Avail: {formatCurrencyUsd(currentCreator.availableBalance || 0)}
                    </span>
                  </div>

                  {payoutFeedback && (
                    <div
                      role="status"
                      className={`rounded-xl px-4 py-3 text-xs font-semibold ${
                        payoutFeedback.type === 'success'
                          ? 'bg-[#0F3128] text-[#6EE7B7]'
                          : 'bg-[#3A1620] text-[#FDA4AF]'
                      }`}
                    >
                      {payoutFeedback.message}
                    </div>
                  )}

                  <div>
                    <span className="block text-xs font-semibold text-[#CBD5E1]">
                      Payout Method
                    </span>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {PAYOUT_METHODS.map((method) => {
                        const active = payoutMethod === method;
                        return (
                          <button
                            key={method}
                            type="button"
                            onClick={() => setPayoutMethod(method)}
                            className={`rounded-xl py-2 text-xs font-bold transition-all cursor-pointer ${
                              active
                                ? 'bg-[#4361EE] text-white shadow-[0_3px_0_#1C2E85]'
                                : 'bg-[#1B2338] text-[#CBD5E1] hover:bg-[#232D47]'
                            }`}
                          >
                            {method}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="studio-payout-address"
                      className="block text-xs font-semibold text-[#CBD5E1]"
                    >
                      {payoutMethod === 'PayPal'
                        ? 'PayPal Email Address'
                        : payoutMethod === 'GCash'
                        ? 'GCash Mobile Number'
                        : 'USDT (TRC20) Wallet Address'}
                    </label>
                    <div className="mt-1.5 flex gap-2">
                      <input
                        id="studio-payout-address"
                        type="text"
                        value={payoutAddress}
                        onChange={(e) => setPayoutAddress(e.target.value)}
                        placeholder={
                          payoutMethod === 'PayPal'
                            ? 'creator@paypal.com'
                            : payoutMethod === 'GCash'
                            ? '0917-000-0000'
                            : 'TRC20 wallet address...'
                        }
                        className="w-full min-w-0 rounded-xl bg-[#1B2338] px-3.5 py-2.5 font-mono text-xs text-white placeholder-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                      />
                      <button
                        type="button"
                        onClick={handleSavePayoutMethod}
                        className="shrink-0 rounded-xl bg-[#1B2338] px-3 py-2 text-xs font-bold text-[#93C5FD] transition-colors hover:bg-[#253152] hover:text-white cursor-pointer"
                      >
                        Save
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="studio-withdraw-amount"
                      className="block text-xs font-semibold text-[#CBD5E1]"
                    >
                      Withdrawal Amount ($)
                    </label>
                    <div className="mt-1.5 flex items-center gap-2">
                      <input
                        id="studio-withdraw-amount"
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={withdrawAmount}
                        onChange={(e) => setWithdrawAmount(e.target.value)}
                        placeholder="25.00"
                        className="w-full rounded-xl bg-[#1B2338] px-3.5 py-2.5 font-mono text-sm font-bold text-white placeholder-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setWithdrawAmount(
                            String(Number((currentCreator.availableBalance || 0).toFixed(2)))
                          )
                        }
                        className="shrink-0 rounded-xl bg-[#1B2338] px-3.5 py-2.5 text-xs font-extrabold text-[#34D399] transition-colors hover:bg-[#0F3128] cursor-pointer"
                      >
                        Max
                      </button>
                    </div>
                  </div>

                  <div className="pt-1">
                    <Button3D type="submit" variant="emerald" size="lg" className="w-full">
                      <Wallet className="h-4 w-4" aria-hidden="true" />
                      <span>Request Withdrawal</span>
                    </Button3D>
                  </div>
                </form>

                {/* Payout History Table */}
                <div className="rounded-2xl bg-[#141A29] shadow-[0_12px_28px_rgba(0,0,0,0.48)] lg:col-span-7">
                  <div className="flex items-center justify-between rounded-t-2xl bg-[#1B2338] px-5 py-3.5">
                    <h2 className="text-sm font-bold text-white">
                      Payout History ({myWithdrawals.length})
                    </h2>
                    <span className="text-xs text-[#94A3B8]">Synced with Admin Payouts</span>
                  </div>

                  <div className="overflow-x-auto scrollbar-thin rounded-b-2xl">
                    <table className="w-full min-w-[520px] text-left text-xs">
                      <thead className="bg-[#101624] text-[#94A3B8]">
                        <tr>
                          <th className="px-4 py-3 font-semibold">Date</th>
                          <th className="px-4 py-3 font-semibold">Method &amp; Address</th>
                          <th className="px-4 py-3 font-semibold">Amount</th>
                          <th className="px-4 py-3 font-semibold text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#1B2338]">
                        {myWithdrawals.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="px-4 py-8 text-center text-xs text-[#94A3B8]">
                              No withdrawal requests yet.
                            </td>
                          </tr>
                        ) : (
                          myWithdrawals.map((wd) => (
                            <tr key={wd.id} className="hover:bg-[#192136]">
                              <td className="px-4 py-3.5 font-mono text-[#CBD5E1] tabular-nums whitespace-nowrap">
                                {wd.date}
                              </td>
                              <td className="px-4 py-3.5">
                                <span className="mr-2 rounded bg-[#1B2338] px-2 py-0.5 text-[10px] font-bold text-[#93C5FD]">
                                  {wd.method}
                                </span>
                                <span className="font-mono text-[#CBD5E1]">{wd.address}</span>
                              </td>
                              <td className="px-4 py-3.5 font-extrabold text-[#34D399] tabular-nums whitespace-nowrap">
                                {formatCurrencyUsd(wd.amount)}
                              </td>
                              <td className="px-4 py-3.5 text-right whitespace-nowrap">
                                <span
                                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                    wd.status === 'Paid'
                                      ? 'bg-[#0F3128] text-[#34D399]'
                                      : wd.status === 'Pending'
                                      ? 'bg-[#292314] text-[#FACC15]'
                                      : 'bg-[#3A1620] text-[#FDA4AF]'
                                  }`}
                                >
                                  {wd.status}
                                </span>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: PROFILE SETTINGS (Customizes Public /creator/:slug Page Live) */}
          {activeTab === 'profile' && (
            <div className="max-w-3xl space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-extrabold text-white">Profile Settings</h1>
                  <p className="mt-1 text-sm text-[#94A3B8]">
                    Customize your public{' '}
                    <span className="font-mono text-[#93C5FD]">
                      /creator/{currentCreator.slug}
                    </span>{' '}
                    page banner, avatar frame, bio, specialties, and social channels.
                  </p>
                </div>

                <Button3D
                  variant="secondary"
                  size="sm"
                  to={`/creator/${currentCreator.slug}`}
                >
                  <ExternalLink className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
                  <span>View Public Profile</span>
                </Button3D>
              </div>

              {profileSavedToast && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#0F3128] px-5 py-3 text-sm font-semibold text-[#6EE7B7]">
                  <span className="inline-flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#10B981]" aria-hidden="true" />
                    <span>Public profile updated live!</span>
                  </span>
                  <Link
                    to={`/creator/${currentCreator.slug}`}
                    className="text-xs font-bold text-white underline"
                  >
                    Open /creator/{currentCreator.slug} →
                  </Link>
                </div>
              )}

              <form
                onSubmit={handleSaveProfileSettings}
                className="space-y-5 rounded-2xl bg-[#141A29] p-6 shadow-[0_12px_28px_rgba(0,0,0,0.48)]"
              >
                {/* Banner + Avatar URLs & Uploads */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="studio-profile-banner"
                      className="block text-xs font-semibold text-[#CBD5E1]"
                    >
                      Custom Banner URL / Upload
                    </label>
                    <input
                      id="studio-profile-banner"
                      type="text"
                      value={profileBannerUrl}
                      onChange={(e) => setProfileBannerUrl(e.target.value)}
                      placeholder="https://... or upload image below"
                      className="mt-1.5 w-full rounded-xl bg-[#1B2338] px-3.5 py-2.5 font-mono text-xs text-white placeholder-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                    />
                    <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0B0F19] px-3 py-1.5 text-[11px] font-semibold text-[#93C5FD] hover:bg-[#1B2338]">
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Upload Banner Image</span>
                      <input
                        type="file"
                        accept=".png,.jpg,.jpeg,.webp,image/*"
                        className="sr-only"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setProfileUploadError(null);
                          const res = await uploadImageAsset(file, 'banners', authAccessToken);
                          if (!res.ok || !res.url) {
                            setProfileUploadError(res.error || 'Banner upload failed.');
                            return;
                          }
                          if (
                            bannerObjectUrlRef.current &&
                            bannerObjectUrlRef.current !== res.url
                          ) {
                            URL.revokeObjectURL(bannerObjectUrlRef.current);
                            bannerObjectUrlRef.current = null;
                          }
                          if (res.isLocalPreview) bannerObjectUrlRef.current = res.url;
                          setProfileBannerUrl(res.url);
                        }}
                      />
                    </label>
                  </div>

                  <div>
                    <label
                      htmlFor="studio-profile-avatar"
                      className="block text-xs font-semibold text-[#CBD5E1]"
                    >
                      Avatar URL / Upload
                    </label>
                    <input
                      id="studio-profile-avatar"
                      type="text"
                      value={profileAvatarUrl}
                      onChange={(e) => setProfileAvatarUrl(e.target.value)}
                      placeholder="https://... or upload image below"
                      className="mt-1.5 w-full rounded-xl bg-[#1B2338] px-3.5 py-2.5 font-mono text-xs text-white placeholder-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                    />
                    <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0B0F19] px-3 py-1.5 text-[11px] font-semibold text-[#93C5FD] hover:bg-[#1B2338]">
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Upload Avatar Image</span>
                      <input
                        type="file"
                        accept=".png,.jpg,.jpeg,.webp,image/*"
                        className="sr-only"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setProfileUploadError(null);
                          const res = await uploadImageAsset(file, 'avatars', authAccessToken);
                          if (!res.ok || !res.url) {
                            setProfileUploadError(res.error || 'Avatar upload failed.');
                            return;
                          }
                          if (
                            avatarObjectUrlRef.current &&
                            avatarObjectUrlRef.current !== res.url
                          ) {
                            URL.revokeObjectURL(avatarObjectUrlRef.current);
                            avatarObjectUrlRef.current = null;
                          }
                          if (res.isLocalPreview) avatarObjectUrlRef.current = res.url;
                          setProfileAvatarUrl(res.url);
                        }}
                      />
                    </label>
                  </div>
                </div>
                {profileUploadError && (
                  <p className="text-xs font-semibold text-[#FCA5A5]">{profileUploadError}</p>
                )}

                {/* Avatar Outer Frame Style */}
                <div>
                  <label
                    htmlFor="studio-profile-frame"
                    className="block text-xs font-semibold text-[#CBD5E1]"
                  >
                    Avatar Outer Frame Style
                  </label>
                  <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {AVATAR_FRAME_CHOICES.map((frame) => {
                      const active = profileFrame === frame;
                      return (
                        <button
                          key={frame}
                          type="button"
                          onClick={() => setProfileFrame(frame)}
                          className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                            active
                              ? 'bg-[#4361EE] text-white shadow-[0_3px_0_#1C2E85]'
                              : 'bg-[#1B2338] text-[#CBD5E1] hover:bg-[#232D47]'
                          }`}
                        >
                          <span
                            className={`h-3.5 w-3.5 rounded-full ${
                              frame === 'Cyber Blue Glow'
                                ? 'bg-[#3B82F6]'
                                : frame === 'Partner Gold'
                                ? 'bg-[#FACC15]'
                                : 'bg-[#10B981]'
                            }`}
                            aria-hidden="true"
                          />
                          <span>{frame}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Creator Bio */}
                <div>
                  <label
                    htmlFor="studio-profile-bio"
                    className="block text-xs font-semibold text-[#CBD5E1]"
                  >
                    Creator Bio
                  </label>
                  <textarea
                    id="studio-profile-bio"
                    rows={3}
                    value={profileBio}
                    onChange={(e) => setProfileBio(e.target.value)}
                    className="mt-1.5 w-full rounded-xl bg-[#1B2338] p-3 text-xs leading-relaxed text-white focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                  />
                </div>

                {/* Specialties */}
                <div>
                  <label
                    htmlFor="studio-profile-specialties"
                    className="block text-xs font-semibold text-[#CBD5E1]"
                  >
                    Specialties (comma separated)
                  </label>
                  <input
                    id="studio-profile-specialties"
                    type="text"
                    value={profileSpecialties}
                    onChange={(e) => setProfileSpecialties(e.target.value)}
                    className="mt-1.5 w-full rounded-xl bg-[#1B2338] px-3.5 py-2.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                  />
                </div>

                {/* YouTube / Discord / X Links */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="studio-profile-yt"
                      className="block text-xs font-semibold text-[#CBD5E1]"
                    >
                      YouTube Link
                    </label>
                    <input
                      id="studio-profile-yt"
                      type="url"
                      value={profileYoutubeUrl}
                      onChange={(e) => setProfileYoutubeUrl(e.target.value)}
                      className="mt-1.5 w-full rounded-xl bg-[#1B2338] px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="studio-profile-dc"
                      className="block text-xs font-semibold text-[#CBD5E1]"
                    >
                      Discord Link
                    </label>
                    <input
                      id="studio-profile-dc"
                      type="url"
                      value={profileDiscordUrl}
                      onChange={(e) => setProfileDiscordUrl(e.target.value)}
                      className="mt-1.5 w-full rounded-xl bg-[#1B2338] px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="studio-profile-x"
                      className="block text-xs font-semibold text-[#CBD5E1]"
                    >
                      X (Twitter) Link
                    </label>
                    <input
                      id="studio-profile-x"
                      type="url"
                      value={profileXUrl}
                      onChange={(e) => setProfileXUrl(e.target.value)}
                      className="mt-1.5 w-full rounded-xl bg-[#1B2338] px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#4361EE]"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <Button3D type="submit" variant="primary" size="md">
                    <Save className="h-4 w-4" aria-hidden="true" />
                    <span>Save Profile Settings</span>
                  </Button3D>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>

      {/* Fixed 5-Slot Mobile Bottom Navigation Bar (< 1024px): Overview | My Scripts | + New | Analytics | Profile */}
      <nav
        aria-label="Mobile studio navigation"
        className="fixed bottom-0 inset-x-0 z-40 grid h-16 grid-cols-5 bg-[#0D121E] py-2 shadow-[0_-8px_24px_rgba(0,0,0,0.5)] lg:hidden"
      >
        {navItems.map((item) => {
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
              <span className="leading-none">{item.mobileLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Full-Screen Publish Success Modal */}
      <PublishSuccessModal
        open={publishModalState.open}
        slug={publishModalState.slug}
        title={publishModalState.title}
        isEditing={publishModalState.isEditing}
        pendingReview={publishModalState.pendingReview}
        onClose={() => setPublishModalState((prev) => ({ ...prev, open: false }))}
        onCreateAnother={() => {
          setPublishModalState({
            open: false,
            slug: null,
            title: '',
            isEditing: false,
            pendingReview: false,
          });
          resetScriptDraft();
        }}
      />
    </div>
  );
}
