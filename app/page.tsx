'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '../src/lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { Plus, BookOpen, Star, Loader2, ArrowRight, ArrowLeft } from 'lucide-react';

export default function BookshelfPage() {
  const router = useRouter();
  const supabase = createClient();
  const [zines, setZines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // 初回のみスプラッシュ表示
  const [showSplash, setShowSplash] = useState(false);

  // 本の選択・開本ステート
  const [selectedZine, setSelectedZine] = useState<any | null>(null);
  const [isOpening, setIsOpening] = useState(false);

  // 本棚画面に復帰したときは必ず状態をクリアして本棚を表示
  useEffect(() => {
    setSelectedZine(null);
    setIsOpening(false);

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
        const { data: zineList, error: zineError } = await supabase
          .from('zines')
          .select('*')
          .order('issue_year', { ascending: false })
          .order('issue_week', { ascending: false });

        if (zineError) throw zineError;

        // 各ZINEの1枚目の作品を取得してバインド
        const fullZines = await Promise.all(
          (zineList || []).map(async (zine) => {
            const { data: posts } = await supabase
              .from('posts')
              .select('id, title, author_name, media_url, media_type, created_at')
              .eq('zine_id', zine.id)
              .order('created_at', { ascending: true });

            return {
              ...zine,
              posts: posts || [],
              firstPost: posts && posts.length > 0 ? posts[0] : null,
            };
          })
        );

        setZines(fullZines);
      } catch (err) {
        console.error('Failed to fetch zines:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchZines();
  }, []);

  // 本棚から選んで画面中央に持ってくる（静止）
  const handleSelectBook = (zine: any) => {
    setSelectedZine(zine);
    setIsOpening(false);
    router.prefetch(`/zine/${zine.id}`);
  };

  // 表紙タップで1.6秒かけて開き、ページ遷移
  const handleStartOpening = () => {
    if (isOpening || !selectedZine) return;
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

  // 本棚に戻す
  const handleCloseModal = useCallback(() => {
    setIsOpening(false);
    setSelectedZine(null);
  }, []);

  return (
    <main className="min-h-screen bg-[#060608] text-zinc-100 selection:bg-zinc-800 relative overflow-x-hidden">
      {/* 1. スプラッシュ */}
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
              className="text-center space-y-3"
            >
              <h1 className="text-3xl md:text-4xl font-light tracking-[0.3em] text-zinc-100 font-sans">
                MYNE
              </h1>
              <p className="text-[11px] font-mono tracking-widest text-zinc-500 uppercase">
                Where fragments become starred
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. 中央フォーカス ＆ タップ開本ステージ */}
      <AnimatePresence>
        {selectedZine && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 bg-[#050507]/95 backdrop-blur-md flex flex-col items-center justify-center [perspective:2600px] p-6 cursor-default"
          >
            {/* 常時表示のSHELFボタン */}
            <button
              type="button"
              onClick={handleCloseModal}
              className="absolute top-6 left-6 text-xs font-mono tracking-widest text-zinc-400 hover:text-white transition py-2 px-3 rounded-lg bg-zinc-900/90 border border-zinc-800 hover:bg-zinc-800 z-[100] flex items-center gap-2 cursor-pointer shadow-lg"
            >
              <ArrowLeft size={14} /> SHELF
            </button>

            {/* 本の立体ユニット */}
            <div
              onClick={handleStartOpening}
              className="relative w-full max-w-xl aspect-[3/4] max-h-[70vh] flex items-center justify-center cursor-pointer select-none group"
            >
              <div className="absolute inset-x-4 -bottom-6 h-14 bg-black/95 blur-2xl rounded-[100%] pointer-events-none" />

              {/* 背表紙 */}
              <div className="absolute -left-3 inset-y-1.5 w-3 bg-[#111114] border-l border-zinc-800 rounded-l-md shadow-2xl z-0" />
              <div className="absolute -left-1 inset-y-0.5 w-1.5 bg-[#18181c] z-0" />

              {/* 開いた際に見える1ページ目（白いマット枠 ＋ 最初の作品） */}
              <div className="relative w-full h-full bg-[#0f0f13] rounded-r-xl rounded-l-sm p-6 md:p-8 shadow-[25px_30px_70px_rgba(0,0,0,0.98)] flex flex-col justify-between border border-zinc-800/90 z-10 overflow-hidden">
                <div className="absolute left-0 inset-y-0 w-8 bg-gradient-to-r from-black/80 to-transparent pointer-events-none" />

                {/* 白いマット台紙 */}
                <div className="relative flex-1 flex items-center justify-center bg-[#ffffff] rounded-lg p-3 md:p-4 shadow-[0_10px_35px_rgba(0,0,0,0.8)] border border-zinc-200/20">
                  {selectedZine.firstPost?.media_url && selectedZine.firstPost?.media_type === 'image' && (
                    <div className="relative flex items-center justify-center max-h-full max-w-full">
                      <img
                        src={selectedZine.firstPost.media_url}
                        alt=""
                        className="max-h-full max-w-full object-contain rounded-[2px] shadow-[0_2px_12px_rgba(0,0,0,0.06)]"
                      />
                      <div className="absolute inset-0 ring-1 ring-black/[0.04]" />
                    </div>
                  )}
                </div>

                {/* 1ページ目の奥付情報 */}
                <div className="mt-5 pt-4 border-t border-zinc-800/80 flex justify-between items-end">
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block">
                      NO. 01
                    </span>
                    <h3 className="text-base font-semibold text-zinc-100 truncate">
                      {selectedZine.firstPost?.title || selectedZine.title}
                    </h3>
                  </div>
                  <span className="text-xs font-semibold text-zinc-300 font-mono">
                    {selectedZine.firstPost?.author_name || 'ANONYMOUS'}
                  </span>
                </div>
              </div>

              {/* 表紙カバー（1.6秒かけて左へめくれる） */}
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
                className={`absolute inset-0 bg-[#121216] border border-zinc-700/80 rounded-r-xl rounded-l-sm p-6 md:p-8 flex flex-col justify-between shadow-[25px_30px_70px_rgba(0,0,0,0.98)] z-30 overflow-hidden ${
                  !isOpening ? 'group-hover:border-zinc-500' : ''
                }`}
              >
                {/* 表紙のモノクロアート（不透明な黒ベースの上に重ねて透過を防ぐ） */}
                {selectedZine.firstPost?.media_url ? (
                  <div className="absolute inset-0 z-0 opacity-35 overflow-hidden pointer-events-none">
                    <img
                      src={selectedZine.firstPost.media_url}
                      alt=""
                      className="w-full h-full object-cover filter grayscale contrast-125"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#121216] via-[#121216]/60 to-transparent" />
                  </div>
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-zinc-900/60 to-black/80 z-0" />
                )}

                {/* めくった裏側の遮光黒装丁（鏡文字を防止） */}
                <div
                  className="absolute inset-0 bg-[#0d0d10] border-r border-zinc-800 pointer-events-none"
                  style={{
                    transform: 'rotateY(180deg)',
                    backfaceVisibility: 'hidden',
                  }}
                />

                <div className="relative z-10 flex justify-between items-start">
                  <span className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase bg-black/70 px-2.5 py-1 rounded border border-zinc-800">
                    {selectedZine.region}
                  </span>
                  {!isOpening && (
                    <span className="text-[10px] font-mono text-zinc-300 animate-pulse bg-zinc-900/90 px-3 py-1 rounded-full border border-zinc-700">
                      TAP TO OPEN →
                    </span>
                  )}
                </div>

                <div className="relative z-10 space-y-2 pt-6">
                  <div className="text-[10px] font-mono tracking-widest text-amber-400 flex items-center gap-1">
                    <Star size={10} className="fill-amber-400" />
                    <span>WEEK {selectedZine.issue_week.toString().padStart(2, '0')} / {selectedZine.issue_year}</span>
                  </div>
                  <h3 className="text-xl font-medium text-zinc-100">{selectedZine.title}</h3>
                  <p className="text-xs text-zinc-500 font-mono">
                    {selectedZine.posts?.length || 0} FRAGMENTS INSIDE
                  </p>
                </div>
              </motion.div>
            </div>

            {!isOpening && (
              <p className="mt-8 text-xs font-mono text-zinc-500 tracking-wider text-center">
                表紙をタップして、ページをめくる
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. メイン本棚画面 */}
      <div className="max-w-6xl w-full mx-auto px-6 py-8 md:py-12 flex flex-col min-h-screen justify-between">
        <header className="flex justify-between items-center pb-8 border-b border-zinc-900/80">
          <div className="space-y-1">
            <Link href="/" className="text-xl font-light tracking-[0.25em] text-zinc-100 hover:text-white transition">
              MYNE
            </Link>
            <p className="text-[10px] font-mono tracking-wider text-zinc-500">
              WEEKLY DIGITAL ARCHIVE / TOKYO
            </p>
          </div>

          <Link
            href="/submit"
            className="inline-flex items-center gap-1.5 text-xs px-3.5 py-1.5 bg-zinc-100 text-zinc-950 font-medium rounded-md hover:bg-white transition shadow-sm"
          >
            <Plus size={13} />
            <span>寄稿する</span>
          </Link>
        </header>

        <section className="my-12 flex-1">
          <div className="flex items-baseline justify-between mb-8">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/80 animate-pulse" />
              <h2 className="text-xs font-mono tracking-widest text-zinc-400 uppercase">
                The Bookshelf
              </h2>
            </div>
            <span className="text-[11px] font-mono text-zinc-600">
              {zines.length} {zines.length === 1 ? 'ISSUE' : 'ISSUES'} PUBLISHED
            </span>
          </div>

          {loading ? (
            <div className="h-64 flex items-center justify-center text-zinc-600">
              <Loader2 size={20} className="animate-spin" />
            </div>
          ) : zines.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center border border-dashed border-zinc-900 rounded-xl p-8 text-center text-zinc-600 font-mono text-xs space-y-3">
              <BookOpen size={24} className="opacity-40" />
              <p>現在公開されているZINEはありません</p>
              <Link
                href="/submit"
                className="text-zinc-400 underline underline-offset-4 hover:text-zinc-200"
              >
                最初の作品を投稿してZINEを創刊する
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
              {zines.map((zine, index) => {
                const postCount = zine.posts?.length || 0;
                const coverImage = zine.firstPost?.media_url || null;

                return (
                  <motion.div
                    key={zine.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectBook(zine)}
                      className="group block relative w-full text-left focus:outline-none cursor-pointer"
                    >
                      <div className="relative aspect-[3/4] w-full rounded-r-xl rounded-l-sm bg-[#121216] border border-zinc-800/80 p-5 flex flex-col justify-between overflow-hidden shadow-[12px_18px_40px_rgba(0,0,0,0.85)] transition-all duration-300 ease-out group-hover:-translate-y-2 group-hover:shadow-[18px_26px_50px_rgba(0,0,0,0.95)] group-hover:border-zinc-700">
                        <div className="absolute left-0 inset-y-0 w-4 bg-gradient-to-r from-black/80 via-black/30 to-transparent pointer-events-none z-20" />
                        <div className="absolute -left-1 inset-y-0 w-1.5 bg-zinc-800 border-r border-zinc-700/50 pointer-events-none z-10" />

                        {coverImage ? (
                          <div className="absolute inset-0 z-0 opacity-35 group-hover:opacity-45 transition-opacity duration-500 overflow-hidden">
                            <img
                              src={coverImage}
                              alt=""
                              className="w-full h-full object-cover filter grayscale contrast-125 group-hover:scale-105 transition-transform duration-700"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#121216] via-[#121216]/60 to-transparent" />
                          </div>
                        ) : (
                          <div className="absolute inset-0 bg-gradient-to-br from-zinc-900/60 to-black/80 z-0" />
                        )}

                        <div className="relative z-10 flex justify-between items-start">
                          <span className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase bg-black/60 px-2 py-0.5 rounded border border-zinc-800/80 backdrop-blur-sm">
                            {zine.region}
                          </span>
                          <span className="text-[10px] font-mono text-zinc-500 group-hover:text-zinc-300 transition flex items-center gap-1">
                            TAKE <ArrowRight size={11} className="group-hover:translate-x-0.5 transition-transform" />
                          </span>
                        </div>

                        <div className="relative z-10 space-y-2 pt-6">
                          <div className="text-[10px] font-mono tracking-widest text-amber-400/90 flex items-center gap-1">
                            <Star size={10} className="fill-amber-400" />
                            <span>WEEK {zine.issue_week.toString().padStart(2, '0')} / {zine.issue_year}</span>
                          </div>
                          <h3 className="text-lg font-medium text-zinc-100 tracking-wide line-clamp-1 group-hover:text-white transition">
                            {zine.title}
                          </h3>
                          <div className="flex items-center justify-between pt-3 border-t border-zinc-800/60 text-[10px] font-mono text-zinc-500">
                            <span>{postCount} {postCount === 1 ? 'FRAGMENT' : 'FRAGMENTS'}</span>
                            <span className="text-zinc-600">VOL.{index + 1}</span>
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
            <span>Unfinished Works & Serotonin Archive</span>
          </div>
          <div className="flex items-center gap-6">
            <span>Tokyo Issue</span>
            <span>Weekly Release</span>
          </div>
        </footer>
      </div>
    </main>
  );
}