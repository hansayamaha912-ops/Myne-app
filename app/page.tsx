'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '../src/lib/supabase';
import { ensureCurrentWeeklyZine, getCurrentJstWeekInfo, MAX_POSTS_PER_ZINE } from '../src/lib/zine-auto';
import { triggerPageFlipHaptic } from '../src/lib/native';
import { useLanguage } from '../src/components/LanguageProvider';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { Plus, BookOpen, Star, Loader2, ArrowRight, ArrowLeft } from 'lucide-react';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

const VOLUME_THEMES = [
  {
    badge: 'text-emerald-300 bg-emerald-950/85 border-emerald-700/60',
    coverTint: 'from-emerald-950/35 via-zinc-900/50 to-black/90',
    spine: 'bg-emerald-950/80 border-emerald-800/50',
    hoverBorder: 'group-hover:border-emerald-700/70 group-active:border-[#FACC15]',
  },
  {
    badge: 'text-sky-300 bg-sky-950/85 border-sky-700/60',
    coverTint: 'from-sky-950/40 via-zinc-900/50 to-black/90',
    spine: 'bg-sky-950/80 border-sky-800/50',
    hoverBorder: 'group-hover:border-sky-700/70 group-active:border-[#FACC15]',
  },
  {
    badge: 'text-rose-300 bg-rose-950/85 border-rose-700/60',
    coverTint: 'from-rose-950/40 via-zinc-900/50 to-black/90',
    spine: 'bg-rose-950/80 border-rose-800/50',
    hoverBorder: 'group-hover:border-rose-700/70 group-active:border-[#FACC15]',
  },
  {
    badge: 'text-violet-300 bg-violet-950/85 border-violet-700/60',
    coverTint: 'from-violet-950/40 via-zinc-900/50 to-black/90',
    spine: 'bg-violet-950/80 border-violet-800/50',
    hoverBorder: 'group-hover:border-violet-700/70 group-active:border-[#FACC15]',
  },
  {
    badge: 'text-amber-300 bg-amber-950/85 border-amber-700/60',
    coverTint: 'from-amber-950/35 via-zinc-900/50 to-black/90',
    spine: 'bg-amber-950/80 border-amber-800/50',
    hoverBorder: 'group-hover:border-amber-700/70 group-active:border-[#FACC15]',
  },
];

function getVolumeTheme(volume?: number | null) {
  const index = Math.max(0, (volume || 1) - 1) % VOLUME_THEMES.length;
  return VOLUME_THEMES[index];
}

function MyneMark({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="100" height="100" rx="22" fill="#FACC15" />
      <path
        d="M21 25C31 25 41 28 47.5 33V67C41 62 31 60 21 60V25Z"
        fill="#0A0A0A"
      />
      <path
        d="M15 29H18.5V62.5C28 62.5 37 64 44.5 68.5L42 71.5C34 67.5 25 66 15 66V29Z"
        fill="#0A0A0A"
      />
      <path
        d="M79 25C69 25 59 28 52.5 33V67C59 62 69 60 79 60V25Z"
        fill="#0A0A0A"
      />
      <path
        d="M85 29H81.5V62.5C72 62.5 63 64 55.5 68.5L58 71.5C66 67.5 75 66 85 66V29Z"
        fill="#0A0A0A"
      />
      <path
        d="M23 100L31 82C28 76 27 69 29 62L33 49C34.5 44.5 39.5 44 41.5 48C43 51 41.5 56 39.5 61L37.5 66C41.5 68.5 46 71.5 51 71.5C56.5 71.5 61 69.5 65.5 68L57 81C54 85.5 50 88.5 47 93L43 100H23Z"
        fill="#0A0A0A"
        stroke="#FACC15"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function BookshelfPage() {
  const router = useRouter();
  const supabase = createClient();
  const { t, lang, toggleLang } = useLanguage();
  const [zines, setZines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasUnreadDigest, setHasUnreadDigest] = useState(false);
  const [currentWeekInfo, setCurrentWeekInfo] = useState<{ issueYear: number; issueWeek: number } | null>(null);

  const [showSplash, setShowSplash] = useState(false);
  const [selectedZine, setSelectedZine] = useState<any | null>(null);
  const [isOpening, setIsOpening] = useState(false);

  useEffect(() => {
    setSelectedZine(null);
    setIsOpening(false);
    setCurrentWeekInfo(getCurrentJstWeekInfo());

    if (typeof window !== 'undefined') {
      const hasSeen = sessionStorage.getItem('myne_splash_seen');
      if (!hasSeen) {
        setShowSplash(true);
        sessionStorage.setItem('myne_splash_seen', 'true');
        const timer = setTimeout(() => setShowSplash(false), 1200);
        return () => clearTimeout(timer);
      }
    }
  }, []);

  useEffect(() => {
    const fetchZines = async () => {
      try {
        await ensureCurrentWeeklyZine(supabase);

        const { data: zineList, error: zineError } = await supabase
          .from('zines')
          .select('*')
          .order('issue_year', { ascending: false })
          .order('issue_week', { ascending: false })
          .order('volume', { ascending: false });

        if (zineError) throw zineError;

        const fullZines = await Promise.all(
          (zineList || []).map(async (zine) => {
            const { data: posts } = await supabase
              .from('posts')
              .select('id, title, author_name, media_url, media_type, created_at')
              .eq('zine_id', zine.id)
              .eq('is_hidden', false)
              .order('created_at', { ascending: true });

            return {
              ...zine,
              posts: posts || [],
              firstPost: posts && posts.length > 0 ? posts[0] : null,
            };
          })
        );

        setZines(fullZines);

        const cid = localStorage.getItem('zine_client_id');
        if (cid) {
          const sevenDaysAgoIso = new Date(Date.now() - SEVEN_DAYS_MS).toISOString();
          const { count } = await supabase
            .from('posts')
            .select('*', { count: 'exact', head: true })
            .eq('client_id', cid)
            .is('digest_read_at', null)
            .lte('created_at', sevenDaysAgoIso);

          setHasUnreadDigest((count || 0) > 0);
        }
      } catch (err) {
        console.error('Failed to fetch zines:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchZines();
  }, []);

  const handleSelectBook = (zine: any) => {
    triggerPageFlipHaptic();
    setSelectedZine(zine);
    setIsOpening(false);
    router.prefetch(`/zine/${zine.id}`);
  };

  const handleStartOpening = () => {
    if (isOpening || !selectedZine) return;
    triggerPageFlipHaptic();
    setIsOpening(true);

    const targetId = selectedZine.id;

    setTimeout(() => {
      router.push(`/zine/${targetId}`);
      setTimeout(() => {
        setIsOpening(false);
        setSelectedZine(null);
      }, 400);
    }, 1500);
  };

  const handleCloseModal = useCallback(() => {
    triggerPageFlipHaptic();
    setIsOpening(false);
    setSelectedZine(null);
  }, []);

  const selectedTheme = selectedZine ? getVolumeTheme(selectedZine.volume) : VOLUME_THEMES[0];

  return (
    <main className="min-h-screen bg-[#060608] text-zinc-100 selection:bg-zinc-800 relative overflow-x-hidden">
      <AnimatePresence>
        {showSplash && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="fixed inset-0 z-[100] bg-[#050507] flex flex-col items-center justify-center pointer-events-none"
          >
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center text-center space-y-4"
            >
              <MyneMark className="w-14 h-14 shadow-[0_12px_32px_rgba(250,204,21,0.18)]" />
              <div className="space-y-2">
                <h1
                  style={{ fontFamily: 'var(--font-unbounded), sans-serif' }}
                  className="text-3xl md:text-4xl font-bold tracking-[0.22em] text-zinc-100 pl-[0.22em]"
                >
                  MYNE
                </h1>
                <p className="text-[11px] font-mono tracking-widest text-zinc-500 uppercase">
                  {t.tagline}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedZine && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 bg-[#050507]/95 backdrop-blur-md flex flex-col items-center justify-center [perspective:2600px] px-6 pt-[calc(4.5rem+env(safe-area-inset-top))] pb-[calc(1.5rem+env(safe-area-inset-bottom))] cursor-default"
          >
            <button
              type="button"
              onClick={handleCloseModal}
              className="fixed top-[calc(1rem+env(safe-area-inset-top))] left-5 text-xs font-mono tracking-widest text-zinc-400 hover:text-zinc-950 hover:bg-[#FACC15] hover:border-[#FACC15] active:text-zinc-950 active:bg-[#FACC15] active:border-[#FACC15] active:scale-95 transition-all duration-150 py-2.5 px-3.5 rounded-lg bg-zinc-900/90 border border-zinc-800 z-[100] flex items-center gap-2 cursor-pointer shadow-lg select-none"
            >
              <ArrowLeft size={14} /> {t.shelf}
            </button>

            <motion.div
              whileTap={!isOpening ? { scale: 0.98 } : undefined}
              onClick={handleStartOpening}
              className="relative w-full max-w-xl aspect-[3/4] max-h-[68vh] flex items-center justify-center cursor-pointer select-none group"
            >
              <div className="absolute inset-x-4 -bottom-6 h-14 bg-black/95 blur-2xl rounded-[100%] pointer-events-none" />

              <div className="absolute -left-3 inset-y-1.5 w-3 bg-[#111114] border-l border-zinc-800 rounded-l-md shadow-2xl z-0" />
              <div className="absolute -left-1 inset-y-0.5 w-1.5 bg-[#18181c] z-0" />

              <div className="relative w-full h-full bg-[#0e0e12] rounded-r-xl rounded-l-sm p-6 md:p-8 shadow-[25px_30px_70px_rgba(0,0,0,0.98)] border border-zinc-800/80 z-10 overflow-hidden flex flex-col justify-between">
                <div className="absolute left-0 inset-y-0 w-12 bg-gradient-to-r from-black via-black/40 to-transparent pointer-events-none" />
                <div className="absolute inset-0 bg-gradient-to-br from-transparent to-black/50 pointer-events-none" />
              </div>

              <motion.div
                initial={{ rotateY: 0 }}
                animate={{ rotateY: isOpening ? -140 : 0 }}
                transition={{
                  duration: 1.6,
                  ease: [0.18, 1, 0.22, 1],
                }}
                style={{
                  transformOrigin: 'left center',
                  transformStyle: 'preserve-3d',
                }}
                className={`absolute inset-0 bg-[#121216] border border-zinc-700/80 rounded-r-xl rounded-l-sm p-6 md:p-8 flex flex-col justify-between shadow-[25px_30px_70px_rgba(0,0,0,0.98)] z-30 overflow-hidden transition-colors duration-150 ${
                  !isOpening ? 'group-hover:border-zinc-500 group-active:border-[#FACC15]' : ''
                }`}
              >
                {selectedZine.firstPost?.media_url && selectedZine.firstPost?.media_type === 'image' ? (
                  <div className="absolute inset-0 z-0 opacity-35 overflow-hidden pointer-events-none">
                    <img
                      src={selectedZine.firstPost.media_url}
                      alt=""
                      className="w-full h-full object-cover filter grayscale contrast-125"
                    />
                    <div className={`absolute inset-0 bg-gradient-to-t ${selectedTheme.coverTint}`} />
                  </div>
                ) : (
                  <div className={`absolute inset-0 bg-gradient-to-br ${selectedTheme.coverTint} z-0`} />
                )}

                <div className="relative z-10 flex justify-between items-start">
                  <span className={`text-[10px] font-mono tracking-widest uppercase px-2.5 py-1 rounded border ${selectedTheme.badge}`}>
                    VOL.{(selectedZine.volume || 1).toString().padStart(2, '0')}
                  </span>
                  {!isOpening && (
                    <span className="text-[10px] font-mono text-zinc-300 group-hover:text-zinc-950 group-hover:bg-[#FACC15] group-hover:border-[#FACC15] group-active:text-zinc-950 group-active:bg-[#FACC15] group-active:border-[#FACC15] transition-colors duration-150 animate-pulse bg-zinc-900/90 px-3 py-1 rounded-full border border-zinc-700">
                      {t.tapToOpen}
                    </span>
                  )}
                </div>

                <div className="relative z-10 space-y-2 pt-6">
                  <div className="text-[10px] font-mono tracking-widest text-amber-400 flex items-center gap-1">
                    <Star size={10} className="fill-amber-400" />
                    <span>WEEK {selectedZine.issue_week.toString().padStart(2, '0')} / {selectedZine.issue_year}</span>
                  </div>
                  <h3
                    style={{ fontFamily: 'var(--font-unbounded), var(--font-ibm-plex-sans-jp), sans-serif' }}
                    className="text-lg sm:text-xl font-bold tracking-wide text-zinc-100"
                  >
                    {selectedZine.title}
                  </h3>
                  <p className="text-xs text-zinc-500 font-mono">
                    {selectedZine.posts?.length || 0} / {MAX_POSTS_PER_ZINE} {t.fragmentsLabel}
                  </p>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-6xl w-full mx-auto px-6 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-[calc(2rem+env(safe-area-inset-bottom))] md:py-12 flex flex-col min-h-screen justify-between">
        <header className="flex justify-between items-center pb-8 border-b border-zinc-900/80">
          <Link
            href="/"
            onClick={() => triggerPageFlipHaptic()}
            className="group flex items-center gap-3.5 active:scale-95 transition-transform duration-150 select-none"
          >
            <MyneMark className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 transition-transform duration-200 group-hover:scale-105 group-active:scale-95 shadow-md" />
            <div className="flex flex-col">
              <span
                style={{ fontFamily: 'var(--font-unbounded), sans-serif' }}
                className="text-xl sm:text-2xl font-bold tracking-[0.2em] text-white group-hover:text-[#FACC15] group-active:text-[#FACC15] transition-colors duration-150 leading-none"
              >
                MYNE
              </span>
              <p className="mt-1.5 text-[9px] font-mono tracking-[0.2em] text-zinc-500 uppercase">
                DIGITAL ZINE ARCHIVE
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                triggerPageFlipHaptic();
                toggleLang();
              }}
              aria-label="言語を切り替え"
              className="text-[10px] font-mono tracking-widest text-zinc-400 hover:text-zinc-100 border border-zinc-800 px-2.5 py-2 rounded-lg cursor-pointer transition-colors select-none"
            >
              {lang === 'ja' ? 'EN' : 'JA'}
            </button>
            <Link
              href="/archive"
              onClick={() => triggerPageFlipHaptic()}
              className="relative text-xs font-mono tracking-widest text-zinc-400 bg-zinc-950/60 hover:text-zinc-950 hover:bg-[#FACC15] hover:border-[#FACC15] active:text-zinc-950 active:bg-[#FACC15] active:border-[#FACC15] active:scale-95 px-3.5 py-2 rounded-lg border border-zinc-800 transition-all duration-150 select-none"
            >
              {t.archive}
              {hasUnreadDigest && (
                <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-[#FACC15] shadow-[0_0_8px_rgba(250,204,21,0.9)]" />
              )}
            </Link>
            <Link
              href="/submit"
              onClick={() => triggerPageFlipHaptic()}
              aria-label={t.submit}
              className="w-9 h-9 rounded-lg bg-zinc-100 text-zinc-950 flex items-center justify-center hover:bg-[#FACC15] hover:shadow-[0_0_16px_rgba(250,204,21,0.45)] active:bg-[#FACC15] active:shadow-[0_0_16px_rgba(250,204,21,0.55)] active:scale-90 transition-all duration-150 shadow-sm select-none"
            >
              <Plus size={17} strokeWidth={2.4} />
            </Link>
          </div>
        </header>

        <section className="my-12 flex-1">
          <div className="flex items-baseline justify-between mb-8">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/80 animate-pulse" />
              <h2 className="text-xs font-mono tracking-widest text-zinc-400 uppercase">
                {t.bookshelf}
              </h2>
            </div>
            <span className="text-[11px] font-mono text-zinc-600">
              {zines.length} {t.issuesPublished}
            </span>
          </div>

          {loading ? (
            <div className="h-64 flex items-center justify-center text-zinc-600">
              <Loader2 size={20} className="animate-spin" />
            </div>
          ) : zines.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center border border-dashed border-zinc-900 rounded-xl p-8 text-center text-zinc-600 font-mono text-xs space-y-3">
              <BookOpen size={24} className="opacity-40" />
              <p className="tracking-widest uppercase">{t.noIssuesYet}</p>
              <Link
                href="/submit"
                onClick={() => triggerPageFlipHaptic()}
                className="text-zinc-400 underline underline-offset-4 hover:text-[#FACC15] active:text-[#FACC15] transition-colors tracking-wider uppercase"
              >
                {t.contributeFirst}
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
              {zines.map((zine, index) => {
                const postCount = zine.posts?.length || 0;
                const coverImage =
                  zine.firstPost?.media_type === 'image' ? zine.firstPost?.media_url : null;
                const isCurrentWeek =
                  currentWeekInfo &&
                  zine.issue_year === currentWeekInfo.issueYear &&
                  zine.issue_week === currentWeekInfo.issueWeek;
                const isFull = postCount >= MAX_POSTS_PER_ZINE;
                const theme = getVolumeTheme(zine.volume);

                return (
                  <motion.div
                    key={zine.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectBook(zine)}
                      className="group block relative w-full text-left focus:outline-none cursor-pointer select-none"
                    >
                      <div className={`relative aspect-[3/4] w-full rounded-r-xl rounded-l-sm bg-[#121216] border border-zinc-800/80 p-5 flex flex-col justify-between overflow-hidden shadow-[12px_18px_40px_rgba(0,0,0,0.85)] transition-all duration-200 ease-out group-hover:-translate-y-2 group-hover:shadow-[18px_26px_50px_rgba(0,0,0,0.95)] group-active:shadow-[0_0_24px_rgba(250,204,21,0.18)] ${theme.hoverBorder}`}>
                        <div className="absolute left-0 inset-y-0 w-4 bg-gradient-to-r from-black/85 via-black/35 to-transparent pointer-events-none z-20" />
                        <div className={`absolute -left-1 inset-y-0 w-1.5 border-r pointer-events-none z-10 ${theme.spine}`} />

                        {coverImage ? (
                          <div className="absolute inset-0 z-0 opacity-35 group-hover:opacity-45 group-active:opacity-55 transition-opacity duration-200 overflow-hidden">
                            <img
                              src={coverImage}
                              alt=""
                              className="w-full h-full object-cover filter grayscale contrast-125 group-hover:scale-105 transition-transform duration-700"
                            />
                            <div className={`absolute inset-0 bg-gradient-to-t ${theme.coverTint}`} />
                          </div>
                        ) : (
                          <div className={`absolute inset-0 bg-gradient-to-br ${theme.coverTint} z-0`} />
                        )}

                        <div className="relative z-10 flex justify-between items-start">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-mono tracking-widest text-zinc-300 uppercase bg-black/70 px-2 py-0.5 rounded border border-zinc-800/90 backdrop-blur-sm">
                              VOL.{(zine.volume || 1).toString().padStart(2, '0')}
                            </span>
                            {isCurrentWeek && !isFull && (
                              <span className={`text-[9px] font-mono tracking-widest uppercase px-2 py-0.5 rounded border ${theme.badge}`}>
                                {t.nowOpen}
                              </span>
                            )}
                            {isFull && (
                              <span className="text-[9px] font-mono tracking-widest text-zinc-400 uppercase bg-zinc-900/90 px-2 py-0.5 rounded border border-zinc-700/60">
                                {t.full}
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] font-mono text-zinc-500 px-2 py-0.5 rounded-full border border-transparent group-hover:text-zinc-950 group-hover:bg-[#FACC15] group-active:text-zinc-950 group-active:bg-[#FACC15] transition-all duration-150 flex items-center gap-1">
                            {t.take} <ArrowRight size={11} className="group-hover:translate-x-0.5 transition-transform" />
                          </span>
                        </div>

                        <div className="relative z-10 space-y-2 pt-6">
                          <div className="text-[10px] font-mono tracking-widest text-amber-400/90 flex items-center gap-1">
                            <Star size={10} className="fill-amber-400" />
                            <span>WEEK {zine.issue_week.toString().padStart(2, '0')} / {zine.issue_year}</span>
                          </div>
                          <h3
                            style={{ fontFamily: 'var(--font-unbounded), var(--font-ibm-plex-sans-jp), sans-serif' }}
                            className="text-base sm:text-lg font-bold text-zinc-100 tracking-wide line-clamp-1 group-hover:text-white group-active:text-[#FACC15] transition-colors duration-150"
                          >
                            {zine.title}
                          </h3>
                          <div className="flex items-center justify-between pt-3 border-t border-zinc-800/60 text-[10px] font-mono text-zinc-500">
                            <span>{postCount} / {MAX_POSTS_PER_ZINE} {t.fragmentsLabel}</span>
                            <span className="text-zinc-600">ISSUE #{zines.length - index}</span>
                          </div>
                        </div>
                      </div>
                    </button>
                  </motion.div>
                );
              })}
            </div>
          )}
        </section>

        <footer className="pt-8 border-t border-zinc-900/80 flex flex-col sm:flex-row justify-between items-center gap-4 text-[11px] font-mono text-zinc-600">
          <div>
            <span>MYNE © 2026</span>
            <span className="mx-2">·</span>
            <span>Serotonin Archive</span>
          </div>
          <div className="flex items-center gap-6">
            <span>50 {t.fragmentsLabel} / Vol</span>
            <span>{t.weeklyRelease}</span>
            <Link
              href="/about"
              onClick={() => triggerPageFlipHaptic()}
              className="hover:text-[#FACC15] active:text-[#FACC15] transition-colors underline underline-offset-4"
            >
              {t.about}
            </Link>
            <Link
              href="/privacy"
              onClick={() => triggerPageFlipHaptic()}
              className="hover:text-[#FACC15] active:text-[#FACC15] transition-colors underline underline-offset-4"
            >
              {t.privacy}
            </Link>
          </div>
        </footer>
      </div>
    </main>
  );
}