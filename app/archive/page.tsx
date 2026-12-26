'use client';

import { Suspense, useEffect, useState, useRef, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '../../src/lib/supabase';
import {
  triggerPageFlipHaptic,
  triggerStarHaptic,
  getDigestNotificationStatus,
  requestDigestNotificationPermission,
  triggerSuccessHaptic,
} from '../../src/lib/native';
import { useLanguage } from '../../src/components/LanguageProvider';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  ArrowLeft,
  Star,
  Plus,
  Loader2,
  Eye,
  EyeOff,
  Trash2,
  ExternalLink,
  Bell,
  Sparkles,
  BookOpen,
  KeyRound,
  Link2,
  Copy,
  Check,
  RotateCcw,
} from 'lucide-react';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

const archiveCopy = {
  ja: {
    shelf: '本棚',
    archive: 'アーカイブ',
    submit: '寄稿する',
    syncedBanner: '✓ DEVICE SYNCED — 同一アカウントのアーカイブを読み込みました',
    close: '閉じる',
    digestLabel: '7-DAY DIGEST',
    newBadge: 'NEW',
    digestTitle: '週間リフレクション',
    digestDesc: '寄稿から7日が経過した断片に届いた STARRED の記録です。7日未満の作品は静かに熟成されます。',
    noMatured: '熟成済みの断片はまだありません',
    pending: '件 熟成中',
    revealDigest: (n: number) => `ダイジェストを開く (${n})`,
    totalStarred: '合計 STARRED',
    fragments: '件の断片',
    enableNotifDesc: '7日後にローカル通知で受け取る',
    enable: '有効にする',
    myWorks: '自分の作品',
    starred: 'STARRED',
    noContributions: 'まだ寄稿した作品がありません',
    submitFirst: '最初の断片を寄稿する →',
    hidden: '非表示',
    daysLeft: (d: number) => `あと${d}日`,
    openInZine: 'ZINEで開く',
    makePublic: '公開する',
    hide: '非表示にする',
    delete: '削除',
    noStarred: 'STARRED の断片はまだありません',
    noStarredHint: 'ZINE をめくりながら気になった断片に STAR を付けてみてください',
    unstar: 'スターを外す',
    syncTitle: 'DEVICE SYNC & ARCHIVE KEY',
    syncDesc:
      'アカウント登録なしで iPhone・iPad・PC 間のデータを統一できます。SYNC LINK を別端末で開くか、キーを貼り付けて同期してください。',
    linkCopied: 'コピー済み',
    syncLink: 'SYNC LINK',
    key: 'KEY',
    restorePlaceholder: '別端末の SYNC LINK または KEY を貼り付けて統合',
    syncBtn: 'SYNC',
    syncInvalid: '無効なリンク・キー、または現在と同じアカウントです',
    toggleVisibilityError: '公開状態の変更に失敗しました',
    deleteConfirm: (title: string) => `「${title}」を完全に削除しますか？この操作は取り消せません。`,
    deleteError: '削除に失敗しました',
  },
  en: {
    shelf: 'SHELF',
    archive: 'ARCHIVE',
    submit: 'SUBMIT',
    syncedBanner: '✓ DEVICE SYNCED — Loaded archive from the same account',
    close: 'CLOSE',
    digestLabel: '7-DAY DIGEST',
    newBadge: 'NEW',
    digestTitle: 'WEEKLY REFLECTION',
    digestDesc:
      'A record of STARRED reactions gathered by fragments 7 days after submission. Newer fragments mature quietly.',
    noMatured: 'NO MATURED FRAGMENTS YET',
    pending: 'PENDING',
    revealDigest: (n: number) => `REVEAL DIGEST (${n})`,
    totalStarred: 'TOTAL STARRED',
    fragments: 'FRAGMENTS',
    enableNotifDesc: 'Receive a local notification after 7 days',
    enable: 'ENABLE',
    myWorks: 'MY WORKS',
    starred: 'STARRED',
    noContributions: 'NO CONTRIBUTIONS YET',
    submitFirst: 'SUBMIT FIRST FRAGMENT →',
    hidden: 'HIDDEN',
    daysLeft: (d: number) => `${d}D LEFT`,
    openInZine: 'Open in ZINE',
    makePublic: 'Make Public',
    hide: 'Hide',
    delete: 'Delete',
    noStarred: 'NO STARRED FRAGMENTS YET',
    noStarredHint: 'Flip through a ZINE and star fragments that resonate with you.',
    unstar: 'Unstar',
    syncTitle: 'DEVICE SYNC & ARCHIVE KEY',
    syncDesc:
      'Sync your archive across iPhone, iPad, and PC without an account. Open the SYNC LINK on another device or paste your key below.',
    linkCopied: 'LINK COPIED',
    syncLink: 'SYNC LINK',
    key: 'KEY',
    restorePlaceholder: 'Paste a SYNC LINK or KEY from another device',
    syncBtn: 'SYNC',
    syncInvalid: 'Invalid link/key, or same account as current device.',
    toggleVisibilityError: 'Failed to update visibility.',
    deleteConfirm: (title: string) => `Permanently delete "${title}"? This action cannot be undone.`,
    deleteError: 'Failed to delete fragment.',
  },
} as const;

function extractClientKey(rawInput: string): string {
  const trimmed = rawInput.trim();
  if (!trimmed) return '';
  try {
    if (trimmed.includes('key=')) {
      const urlObj = new URL(trimmed.startsWith('http') ? trimmed : `https://example.com/${trimmed.replace(/^\/+/, '')}`);
      const paramKey = urlObj.searchParams.get('key');
      if (paramKey) return paramKey.trim();
    }
  } catch {
    // ignore URL parse error and fall back to raw string
  }
  return trimmed;
}

function ArchiveContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();
  const { lang, toggleLang } = useLanguage();
  const c = archiveCopy[lang];

  const isFromDigestNotification = searchParams.get('digest') === '1';
  const digestSectionRef = useRef<HTMLDivElement | null>(null);

  const [clientId, setClientId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'works' | 'starred'>('works');
  const [loading, setLoading] = useState(true);

  const [myPosts, setMyPosts] = useState<any[]>([]);
  const [starredPosts, setStarredPosts] = useState<any[]>([]);
  const [starCountsByPost, setStarCountsByPost] = useState<Record<string, number>>({});
  const [pageNumberByPost, setPageNumberByPost] = useState<Record<string, number>>({});

  const [digestRevealed, setDigestRevealed] = useState(false);
  const [busyPostId, setBusyPostId] = useState<string | null>(null);
  const [notifStatus, setNotifStatus] = useState<'granted' | 'denied' | 'prompt' | 'unsupported'>('unsupported');

  const [copiedMode, setCopiedMode] = useState<'link' | 'key' | null>(null);
  const [restoreInput, setRestoreInput] = useState('');
  const [restoring, setRestoring] = useState(false);
  const [syncNotice, setSyncNotice] = useState<'synced' | 'invalid' | null>(null);

  const fetchArchiveData = useCallback(
    async (targetClientId: string) => {
      setLoading(true);
      try {
        const { data: ownData, error: ownErr } = await supabase
          .from('posts')
          .select('*, zines(id, title, volume, issue_year, issue_week)')
          .eq('client_id', targetClientId)
          .order('created_at', { ascending: false });

        if (ownErr) throw ownErr;
        const ownList = ownData || [];
        setMyPosts(ownList);

        if (ownList.length > 0) {
          const ownIds = ownList.map((p) => p.id);
          const { data: likesRows } = await supabase
            .from('post_likes')
            .select('post_id')
            .in('post_id', ownIds);

          const countMap: Record<string, number> = {};
          (likesRows || []).forEach((row) => {
            countMap[row.post_id] = (countMap[row.post_id] || 0) + 1;
          });
          setStarCountsByPost(countMap);
        } else {
          setStarCountsByPost({});
        }

        const { data: myLikes } = await supabase
          .from('post_likes')
          .select('post_id, created_at')
          .eq('client_id', targetClientId)
          .order('created_at', { ascending: false });

        const likedIds = (myLikes || []).map((l) => l.post_id);
        let starredList: any[] = [];

        if (likedIds.length > 0) {
          const { data: likedPostsData } = await supabase
            .from('posts')
            .select('*, zines(id, title, volume, issue_year, issue_week)')
            .in('id', likedIds)
            .eq('is_hidden', false);

          const orderMap = new Map(likedIds.map((id, idx) => [id, idx]));
          starredList = (likedPostsData || []).sort(
            (a, b) => (orderMap.get(a.id) ?? 0) - (orderMap.get(b.id) ?? 0)
          );
          setStarredPosts(starredList);
        } else {
          setStarredPosts([]);
        }

        const allPosts = [...ownList, ...starredList];
        const uniqueZineIds = Array.from(new Set(allPosts.map((p) => p.zine_id).filter(Boolean)));
        if (uniqueZineIds.length > 0) {
          const { data: zinePosts } = await supabase
            .from('posts')
            .select('id, zine_id, created_at')
            .in('zine_id', uniqueZineIds)
            .eq('is_hidden', false)
            .order('created_at', { ascending: true });

          const grouped: Record<string, string[]> = {};
          (zinePosts || []).forEach((row) => {
            if (!grouped[row.zine_id]) grouped[row.zine_id] = [];
            grouped[row.zine_id].push(row.id);
          });

          const pageMap: Record<string, number> = {};
          Object.values(grouped).forEach((ids) => {
            ids.forEach((pid, index) => {
              pageMap[pid] = index + 1;
            });
          });
          setPageNumberByPost(pageMap);
        } else {
          setPageNumberByPost({});
        }
      } catch (err) {
        console.error('Failed to load archive:', err);
      } finally {
        setLoading(false);
      }
    },
    [supabase]
  );

  useEffect(() => {
    const incomingKey = searchParams.get('key')?.trim();
    let cid = localStorage.getItem('zine_client_id');

    if (incomingKey && incomingKey.length >= 8) {
      cid = incomingKey;
      localStorage.setItem('zine_client_id', cid);
      setSyncNotice('synced');
      router.replace('/archive');
    } else if (!cid) {
      cid = 'client_' + Math.random().toString(36).substring(2) + Date.now().toString(36);
      localStorage.setItem('zine_client_id', cid);
    }

    setClientId(cid);
    getDigestNotificationStatus().then(setNotifStatus);
    fetchArchiveData(cid);
  }, [fetchArchiveData, searchParams, router]);

  const maturedPosts = myPosts.filter(
    (p) => Date.now() - new Date(p.created_at).getTime() >= SEVEN_DAYS_MS
  );
  const unreadDigestPosts = maturedPosts.filter((p) => !p.digest_read_at);
  const totalMaturedStars = maturedPosts.reduce(
    (sum, p) => sum + (starCountsByPost[p.id] || 0),
    0
  );

  useEffect(() => {
    if (!loading && isFromDigestNotification && maturedPosts.length > 0) {
      setActiveTab('works');
      setDigestRevealed(true);
      markDigestAsRead();
      setTimeout(() => {
        digestSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 250);
    }
  }, [loading, isFromDigestNotification, maturedPosts.length]);

  const markDigestAsRead = async () => {
    if (!clientId || unreadDigestPosts.length === 0) return;
    const nowIso = new Date().toISOString();
    const unreadIds = unreadDigestPosts.map((p) => p.id);

    setMyPosts((prev) =>
      prev.map((p) => (unreadIds.includes(p.id) ? { ...p, digest_read_at: nowIso } : p))
    );

    try {
      await supabase
        .from('posts')
        .update({ digest_read_at: nowIso })
        .in('id', unreadIds)
        .eq('client_id', clientId);
    } catch (err) {
      console.error('Failed to mark digest read:', err);
    }
  };

  const handleOpenDigest = async () => {
    triggerStarHaptic();
    setDigestRevealed(true);
    await markDigestAsRead();
  };

  const handleToggleVisibility = async (post: any) => {
    if (busyPostId) return;
    triggerPageFlipHaptic();
    setBusyPostId(post.id);
    const nextHidden = !post.is_hidden;

    try {
      const { error } = await supabase
        .from('posts')
        .update({ is_hidden: nextHidden })
        .eq('id', post.id)
        .eq('client_id', clientId);

      if (error) throw error;

      setMyPosts((prev) =>
        prev.map((p) => (p.id === post.id ? { ...p, is_hidden: nextHidden } : p))
      );
    } catch (err) {
      console.error('Toggle visibility failed:', err);
      alert(c.toggleVisibilityError);
    } finally {
      setBusyPostId(null);
    }
  };

  const handleDeletePost = async (post: any) => {
    if (busyPostId) return;
    triggerPageFlipHaptic();

    if (!confirm(c.deleteConfirm(post.title))) {
      return;
    }

    setBusyPostId(post.id);
    try {
      const { error } = await supabase
        .from('posts')
        .delete()
        .eq('id', post.id)
        .eq('client_id', clientId);

      if (error) throw error;

      triggerSuccessHaptic();
      setMyPosts((prev) => prev.filter((p) => p.id !== post.id));
    } catch (err) {
      console.error('Delete post failed:', err);
      alert(c.deleteError);
    } finally {
      setBusyPostId(null);
    }
  };

  const handleRemoveStar = async (postId: string) => {
    triggerPageFlipHaptic();
    setStarredPosts((prev) => prev.filter((p) => p.id !== postId));
    try {
      await supabase
        .from('post_likes')
        .delete()
        .eq('post_id', postId)
        .eq('client_id', clientId);
    } catch {
      // ignore
    }
  };

  const handleCopySyncLink = async () => {
    if (!clientId) return;
    triggerPageFlipHaptic();
    const syncUrl = `${window.location.origin}/archive?key=${encodeURIComponent(clientId)}`;
    try {
      await navigator.clipboard.writeText(syncUrl);
      setCopiedMode('link');
      setTimeout(() => setCopiedMode(null), 2200);
    } catch {
      alert(syncUrl);
    }
  };

  const handleCopyRawKey = async () => {
    if (!clientId) return;
    triggerPageFlipHaptic();
    try {
      await navigator.clipboard.writeText(clientId);
      setCopiedMode('key');
      setTimeout(() => setCopiedMode(null), 2200);
    } catch {
      alert(clientId);
    }
  };

  const handleRestoreArchiveKey = async (e: React.FormEvent) => {
    e.preventDefault();
    const extracted = extractClientKey(restoreInput);
    if (!extracted || extracted.length < 8 || extracted === clientId || restoring) {
      setSyncNotice('invalid');
      setTimeout(() => setSyncNotice(null), 2500);
      return;
    }

    triggerPageFlipHaptic();
    setRestoring(true);
    setSyncNotice(null);

    localStorage.setItem('zine_client_id', extracted);
    setClientId(extracted);
    setDigestRevealed(false);
    await fetchArchiveData(extracted);

    triggerSuccessHaptic();
    setRestoring(false);
    setRestoreInput('');
    setSyncNotice('synced');
    setTimeout(() => setSyncNotice(null), 3500);
  };

  return (
    <main className="min-h-screen bg-[#060608] text-zinc-100 selection:bg-zinc-800 px-6 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-[calc(3rem+env(safe-area-inset-bottom))] md:py-12">
      <div className="max-w-3xl mx-auto flex flex-col min-h-[85vh]">
        {/* ヘッダー */}
        <header className="flex items-center justify-between pb-6 border-b border-zinc-900">
          <Link
            href="/"
            onClick={() => triggerPageFlipHaptic()}
            className="text-xs font-mono tracking-widest text-zinc-400 bg-zinc-950/80 border border-zinc-800 hover:bg-[#FACC15] hover:text-zinc-950 hover:border-[#FACC15] active:bg-[#FACC15] active:text-zinc-950 active:border-[#FACC15] active:scale-95 transition-all duration-150 px-3.5 py-2 rounded-lg flex items-center gap-2 select-none"
          >
            <ArrowLeft size={14} /> {c.shelf}
          </Link>

          <span className="text-[11px] font-mono tracking-[0.22em] text-zinc-400 uppercase hidden sm:inline">
            {c.archive}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                triggerPageFlipHaptic();
                toggleLang();
              }}
              aria-label="言語を切り替え"
              className="text-[10px] font-mono tracking-widest text-zinc-400 hover:text-zinc-100 border border-zinc-800 px-2.5 py-2 rounded-lg cursor-pointer transition-colors"
            >
              {lang === 'ja' ? 'EN' : 'JA'}
            </button>

            <Link
              href="/submit"
              onClick={() => triggerPageFlipHaptic()}
              aria-label={c.submit}
              className="w-9 h-9 rounded-lg bg-zinc-100 text-zinc-950 flex items-center justify-center hover:bg-[#FACC15] hover:shadow-[0_0_16px_rgba(250,204,21,0.45)] active:bg-[#FACC15] active:scale-90 transition-all duration-150 select-none"
            >
              <Plus size={17} strokeWidth={2.4} />
            </Link>
          </div>
        </header>

        {/* 同期完了バナー */}
        {syncNotice === 'synced' && (
          <div className="mt-6 rounded-xl border border-[#FACC15]/50 bg-[#FACC15]/10 px-4 py-3 text-xs font-mono text-[#FACC15] flex items-center justify-between">
            <span>{c.syncedBanner}</span>
            <button
              type="button"
              onClick={() => setSyncNotice(null)}
              className="text-[10px] underline underline-offset-4 cursor-pointer"
            >
              {c.close}
            </button>
          </div>
        )}

        {/* 7 DAYS STARRED DIGEST */}
        <section ref={digestSectionRef} className="mt-8">
          <div className="rounded-2xl border border-zinc-800/90 bg-[#0d0d11] p-5 sm:p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <Sparkles size={13} className="text-[#FACC15]" />
                  <span className="text-[10px] font-mono tracking-[0.2em] text-[#FACC15] uppercase">
                    {c.digestLabel}
                  </span>
                  {unreadDigestPosts.length > 0 && (
                    <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#FACC15] text-zinc-950">
                      {c.newBadge}
                    </span>
                  )}
                </div>
                <h2
                  style={{ fontFamily: 'var(--font-unbounded), sans-serif' }}
                  className="text-base sm:text-lg font-bold tracking-wide text-zinc-100 uppercase"
                >
                  {c.digestTitle}
                </h2>
                <p className="text-xs text-zinc-400 leading-relaxed font-normal">
                  {c.digestDesc}
                </p>
              </div>
            </div>

            {maturedPosts.length === 0 ? (
              <div className="rounded-xl bg-zinc-950/80 border border-zinc-900 px-4 py-3.5 text-[11px] font-mono tracking-wider text-zinc-500 flex items-center justify-between uppercase">
                <span>{c.noMatured}</span>
                <span>{myPosts.length} {c.pending}</span>
              </div>
            ) : !digestRevealed && unreadDigestPosts.length > 0 ? (
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={handleOpenDigest}
                className="w-full py-3.5 px-4 rounded-xl bg-[#FACC15] text-zinc-950 font-mono text-xs font-bold tracking-[0.18em] uppercase hover:brightness-105 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_24px_rgba(250,204,21,0.35)] select-none"
              >
                <Star size={14} className="fill-zinc-950" />
                <span>{c.revealDigest(unreadDigestPosts.length)}</span>
              </motion.button>
            ) : (
              <div className="space-y-3 pt-1">
                <div className="rounded-xl bg-zinc-950 border border-zinc-800/80 p-4 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
                      {c.totalStarred}
                    </p>
                    <p className="text-2xl font-bold text-[#FACC15] font-mono mt-0.5 flex items-center gap-2">
                      <Star size={18} className="fill-[#FACC15]" />
                      <span>{totalMaturedStars}</span>
                    </p>
                  </div>
                  <span className="text-[11px] font-mono text-zinc-400 uppercase">
                    {maturedPosts.length} {c.fragments}
                  </span>
                </div>

                <div className="divide-y divide-zinc-900 rounded-xl border border-zinc-900 bg-zinc-950/60 overflow-hidden">
                  {maturedPosts.map((post) => {
                    const count = starCountsByPost[post.id] || 0;
                    return (
                      <div
                        key={post.id}
                        className="px-4 py-3 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-zinc-200 truncate">{post.title}</p>
                          <p className="text-[10px] font-mono text-zinc-500">
                            {post.zines?.title || 'ZINE'}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 font-mono font-bold text-[#FACC15] shrink-0">
                          <Star size={12} className="fill-[#FACC15]" />
                          <span>{count}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {notifStatus === 'prompt' && (
              <div className="pt-2 border-t border-zinc-900 flex items-center justify-between gap-3 text-[11px] font-mono">
                <span className="text-zinc-500 flex items-center gap-1.5">
                  <Bell size={12} className="text-zinc-400" />
                  <span>{c.enableNotifDesc}</span>
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    triggerPageFlipHaptic();
                    const ok = await requestDigestNotificationPermission();
                    localStorage.setItem('myne_notif_prompted', 'true');
                    if (ok) {
                      triggerSuccessHaptic();
                      setNotifStatus('granted');
                    }
                  }}
                  className="px-3 py-1.5 rounded border border-zinc-700 text-zinc-300 tracking-wider uppercase hover:border-[#FACC15] hover:text-[#FACC15] active:bg-[#FACC15] active:text-zinc-950 transition cursor-pointer"
                >
                  {c.enable}
                </button>
              </div>
            )}
          </div>
        </section>

        {/* タブ切り替え：MY WORKS / STARRED */}
        <div className="mt-8 grid grid-cols-2 gap-2 p-1 rounded-xl bg-zinc-950 border border-zinc-900 font-mono text-xs">
          <button
            type="button"
            onClick={() => {
              triggerPageFlipHaptic();
              setActiveTab('works');
            }}
            className={`py-2.5 rounded-lg tracking-widest uppercase transition-all duration-150 cursor-pointer select-none ${
              activeTab === 'works'
                ? 'bg-[#FACC15] text-zinc-950 font-bold shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {c.myWorks} ({myPosts.length})
          </button>

          <button
            type="button"
            onClick={() => {
              triggerPageFlipHaptic();
              setActiveTab('starred');
            }}
            className={`py-2.5 rounded-lg tracking-widest uppercase transition-all duration-150 cursor-pointer select-none ${
              activeTab === 'starred'
                ? 'bg-[#FACC15] text-zinc-950 font-bold shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {c.starred} ({starredPosts.length})
          </button>
        </div>

        {/* 一覧コンテンツ */}
        <section className="mt-6 flex-1">
          {loading ? (
            <div className="h-48 flex items-center justify-center text-zinc-600">
              <Loader2 size={20} className="animate-spin" />
            </div>
          ) : activeTab === 'works' ? (
            myPosts.length === 0 ? (
              <div className="h-48 border border-dashed border-zinc-900 rounded-xl flex flex-col items-center justify-center text-center p-6 space-y-3 font-mono text-xs text-zinc-500">
                <BookOpen size={22} className="opacity-40" />
                <p className="tracking-widest uppercase">{c.noContributions}</p>
                <Link
                  href="/submit"
                  onClick={() => triggerPageFlipHaptic()}
                  className="text-zinc-300 underline underline-offset-4 hover:text-[#FACC15] tracking-wider uppercase"
                >
                  {c.submitFirst}
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {myPosts.map((post) => {
                  const ageMs = Date.now() - new Date(post.created_at).getTime();
                  const isMatured = ageMs >= SEVEN_DAYS_MS;
                  const daysLeft = Math.max(1, Math.ceil((SEVEN_DAYS_MS - ageMs) / (24 * 60 * 60 * 1000)));
                  const pageNum = pageNumberByPost[post.id];

                  return (
                    <div
                      key={post.id}
                      className={`rounded-xl border p-4 flex items-center justify-between gap-4 transition-colors ${
                        post.is_hidden
                          ? 'bg-zinc-950/40 border-zinc-900 opacity-60'
                          : 'bg-[#0d0d11] border-zinc-800/80'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-14 h-14 rounded-lg bg-zinc-900 border border-zinc-800 overflow-hidden shrink-0 flex items-center justify-center">
                          {post.media_type === 'image' ? (
                            <img src={post.media_url} alt="" className="w-full h-full object-cover" />
                          ) : post.media_type === 'audio' && post.cover_url ? (
                            <img src={post.cover_url} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-[9px] font-mono text-zinc-400 uppercase">
                              {post.media_type}
                            </span>
                          )}
                        </div>

                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-semibold text-zinc-100 truncate">
                              {post.title}
                            </h3>
                            {post.is_hidden && (
                              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400">
                                {c.hidden}
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] font-mono text-zinc-500 truncate uppercase">
                            {post.zines?.title || 'WEEKLY ZINE'}
                            {isMatured
                              ? ` · ★ ${starCountsByPost[post.id] || 0} STARRED`
                              : ` · ${c.daysLeft(daysLeft)}`}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {!post.is_hidden && post.zine_id && (
                          <button
                            type="button"
                            onClick={() => {
                              triggerPageFlipHaptic();
                              router.push(
                                pageNum ? `/zine/${post.zine_id}?p=${pageNum}` : `/zine/${post.zine_id}`
                              );
                            }}
                            title={c.openInZine}
                            className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 hover:bg-[#FACC15] hover:text-zinc-950 hover:border-[#FACC15] active:scale-90 transition-all cursor-pointer"
                          >
                            <ExternalLink size={14} />
                          </button>
                        )}

                        <button
                          type="button"
                          disabled={busyPostId === post.id}
                          onClick={() => handleToggleVisibility(post)}
                          title={post.is_hidden ? c.makePublic : c.hide}
                          className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 hover:border-[#FACC15] hover:text-[#FACC15] active:scale-90 transition-all cursor-pointer"
                        >
                          {post.is_hidden ? <Eye size={14} /> : <EyeOff size={14} />}
                        </button>

                        <button
                          type="button"
                          disabled={busyPostId === post.id}
                          onClick={() => handleDeletePost(post)}
                          title={c.delete}
                          className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:border-rose-500 hover:text-rose-400 active:scale-90 transition-all cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : starredPosts.length === 0 ? (
            <div className="h-48 border border-dashed border-zinc-900 rounded-xl flex flex-col items-center justify-center text-center p-6 space-y-2 font-mono text-xs text-zinc-500">
              <Star size={22} className="opacity-40" />
              <p className="tracking-widest uppercase">{c.noStarred}</p>
              <p className="text-[11px] font-sans text-zinc-600">
                {c.noStarredHint}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {starredPosts.map((post) => {
                const pageNum = pageNumberByPost[post.id];
                return (
                  <div
                    key={post.id}
                    className="rounded-xl border border-zinc-800/80 bg-[#0d0d11] p-4 flex items-center justify-between gap-4"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        triggerPageFlipHaptic();
                        router.push(
                          pageNum ? `/zine/${post.zine_id}?p=${pageNum}` : `/zine/${post.zine_id}`
                        );
                      }}
                      className="flex items-center gap-3.5 min-w-0 text-left flex-1 group cursor-pointer"
                    >
                      <div className="w-14 h-14 rounded-lg bg-zinc-900 border border-zinc-800 overflow-hidden shrink-0 flex items-center justify-center">
                        {post.media_type === 'image' ? (
                          <img src={post.media_url} alt="" className="w-full h-full object-cover" />
                        ) : post.media_type === 'audio' && post.cover_url ? (
                          <img src={post.cover_url} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-[9px] font-mono text-zinc-400 uppercase">
                            {post.media_type}
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 space-y-1">
                        <h3 className="text-sm font-semibold text-zinc-100 group-hover:text-[#FACC15] transition-colors truncate">
                          {post.title}
                        </h3>
                        <p className="text-[10px] font-mono text-zinc-500 truncate">
                          {post.author_name || 'ANONYMOUS'} · {post.zines?.title || 'ZINE'}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemoveStar(post.id)}
                      title={c.unstar}
                      className="p-2 rounded-lg bg-[#FACC15]/15 border border-[#FACC15]/40 text-[#FACC15] hover:bg-[#FACC15] hover:text-zinc-950 active:scale-90 transition-all cursor-pointer shrink-0"
                    >
                      <Star size={14} className="fill-current" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* DEVICE SYNC / ARCHIVE KEY */}
        <section className="mt-12 pt-8 border-t border-zinc-900">
          <div className="rounded-2xl border border-zinc-900 bg-[#0b0b0f] p-5 space-y-4">
            <div className="space-y-1">
              <p className="text-[10px] font-mono tracking-[0.2em] text-zinc-400 uppercase flex items-center gap-1.5">
                <KeyRound size={12} className="text-[#FACC15]" />
                <span>{c.syncTitle}</span>
              </p>
              <p className="text-xs text-zinc-500 font-normal leading-relaxed">
                {c.syncDesc}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div className="flex-1 bg-zinc-950 border border-zinc-800/90 rounded-lg px-3.5 py-2.5 text-[11px] font-mono text-zinc-300 truncate select-all">
                {clientId || 'LOADING...'}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={handleCopySyncLink}
                  className="flex-1 sm:flex-initial px-3.5 py-2.5 rounded-lg bg-zinc-900 border border-zinc-700 text-[11px] font-mono tracking-wider uppercase text-zinc-200 hover:bg-[#FACC15] hover:text-zinc-950 hover:border-[#FACC15] active:bg-[#FACC15] active:text-zinc-950 transition-all duration-150 flex items-center justify-center gap-1.5 cursor-pointer select-none"
                >
                  {copiedMode === 'link' ? (
                    <>
                      <Check size={13} />
                      <span>{c.linkCopied}</span>
                    </>
                  ) : (
                    <>
                      <Link2 size={13} />
                      <span>{c.syncLink}</span>
                    </>
                  )}
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={handleCopyRawKey}
                  title="Copy Raw Key"
                  className="px-3 py-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-[11px] font-mono tracking-wider uppercase text-zinc-400 hover:border-[#FACC15] hover:text-[#FACC15] active:scale-95 transition-all duration-150 flex items-center justify-center gap-1.5 cursor-pointer select-none"
                >
                  {copiedMode === 'key' ? <Check size={13} /> : <Copy size={13} />}
                  <span>{c.key}</span>
                </motion.button>
              </div>
            </div>

            <form onSubmit={handleRestoreArchiveKey} className="flex items-center gap-2 pt-1">
              <input
                type="text"
                value={restoreInput}
                onChange={(e) => setRestoreInput(e.target.value)}
                placeholder={c.restorePlaceholder}
                className="flex-1 bg-zinc-950 border border-zinc-800/90 rounded-lg px-3.5 py-2.5 text-xs font-mono text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[#FACC15] transition-colors"
              />
              <motion.button
                type="submit"
                whileTap={{ scale: 0.94 }}
                disabled={!restoreInput.trim() || restoring}
                className="shrink-0 px-3.5 py-2.5 rounded-lg bg-zinc-100 text-zinc-950 font-mono font-bold text-[11px] tracking-wider uppercase hover:bg-[#FACC15] active:bg-[#FACC15] disabled:opacity-30 disabled:pointer-events-none transition-all duration-150 flex items-center gap-1.5 cursor-pointer select-none"
              >
                {restoring ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <>
                    <RotateCcw size={12} />
                    <span>{c.syncBtn}</span>
                  </>
                )}
              </motion.button>
            </form>

            {syncNotice === 'invalid' && (
              <p className="text-[11px] font-mono text-rose-400 tracking-wider">
                {c.syncInvalid}
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

export default function ArchivePage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#060608] flex items-center justify-center text-zinc-600 font-mono text-xs">
          LOADING ARCHIVE...
        </main>
      }
    >
      <ArchiveContent />
    </Suspense>
  );
}