'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '../src/lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { Plus, BookOpen, Star, Loader2, ArrowRight } from 'lucide-react';

export default function BookshelfPage() {
  const router = useRouter();
  const supabase = createClient();
  const [zines, setZines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSplash, setShowSplash] = useState(true);

  // 本を開く演出中の一時状態
  const [openingZine, setOpeningZine] = useState<any | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 1200);

    const fetchZines = async () => {
      try {
        const { data, error } = await supabase
          .from('zines')
          .select(`
            *,
            posts (
              id,
              title,
              author_name,
              media_url,
              media_type
            )
          `)
          .order('issue_year', { ascending: false })
          .order('issue_week', { ascending: false });

        if (error) throw error;
        setZines(data || []);
      } catch (err) {
        console.error('Failed to fetch zines:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchZines();
    return () => clearTimeout(timer);
  }, []);

  // 本をクリックした時の開本演出シーケンス（中央配置 0.7秒 ＋ 開本 1.6秒 = 計 2.3秒）
  const handleOpenBook = (zine: any) => {
    setOpeningZine(zine);
    setTimeout(() => {
      router.push(`/zine/${zine.id}`);
    }, 2350);
  };

  return (
    <main className="min-h-screen bg-[#060608] text-zinc-100 selection:bg-zinc-800 relative overflow-x-hidden">
      {/* 1. ミニマル・スプラッシュ画面 */}
      <AnimatePresence>
        {showSplash && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 bg-[#050507] flex flex-col items-center justify-center pointer-events-none"
          >
            <motion.div
              initial={{ opacity: 0, y: 15, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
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

      {/* 2. 本を開くインタラクション・オーバーレイ（画面中央真ん中に持ってきて1.6秒で開く） */}
      <AnimatePresence>
        {openingZine && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="fixed inset-0 z-40 bg-[#050507]/95 backdrop-blur-md flex items-center justify-center [perspective:2600px] pointer-events-none"
          >
            {/* 画面中央真ん中にゆっくり吸い寄せて配置する親コンテナ */}
            <motion.div
              initial={{ scale: 0.75, y: 50, opacity: 0.4 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              transition={{
                duration: 0.7,
                ease: [0.16, 1, 0.3, 1], // 中央にピタッと吸い寄せられるイージング
              }}
              className="relative w-full max-w-xl aspect-[3/4] max-h-[72vh] flex items-center justify-center"
            >
              {/* 本の背表紙・厚み */}
              <div className="absolute -left-3 inset-y-1.5 w-3 bg-[#111114] border-l border-zinc-800 rounded-l-md shadow-2xl z-0" />

              {/* 開かれた後の1ページ目（内側：白枠と最初の作品） */}
              <div className="relative w-full h-full bg-[#0f0f13] rounded-r-xl rounded-l-sm p-6 md:p-8 shadow-[30px_35px_80px_rgba(0,0,0,0.98)] flex flex-col justify-between border border-zinc-800/90 z-10 overflow-hidden">
                <div className="absolute left-0 inset-y-0 w-8 bg-gradient-to-r from-black/80 to-transparent pointer-events-none" />

                {/* 白いマット枠 */}
                <div className="relative flex-1 flex items-center justify-center bg-[#ffffff] rounded-lg p-3 md:p-4 shadow-[0_10px_35px_rgba(0,0,0,0.8)] border border-zinc-200/20">
                  {openingZine.posts?.[0]?.media_type === 'image' && (
                    <div className="relative flex items-center justify-center max-h-full max-w-full">
                      <img
                        src={openingZine.posts[0].media_url}
                        alt=""
                        className="max-h-full max-w-full object-contain rounded-[2px] shadow-[0_2px_12px_rgba(0,0,0,0.06)]"
                      />
                      <div className="absolute inset-0 ring-1 ring-black/[0.04]" />
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-zinc-800/80 flex justify-between items-end">
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block">
                      NO. 01
                    </span>
                    <h3 className="text-base font-semibold text-zinc-100 truncate">
                      {openingZine.posts?.[0]?.title || openingZine.title}
                    </h3>
                  </div>
                  <span className="text-xs font-semibold text-zinc-300 font-mono">
                    {openingZine.posts?.[0]?.author_name || 'ANONYMOUS'}
                  </span>
                </div>
              </div>

              {/* 表紙カバー：中央配置完了（0.7s待機）後に 1.6秒 かけてゆっくりとペラッと開く */}
              <motion.div
                initial={{ rotateY: 0 }}
                animate={{ rotateY: -125 }}
                transition={{
                  delay: 0.7, // 中央に到着してからめくり開始
                  duration: 1.6, // 1.6秒かけてじっくり開く
                  ease: [0.25, 1, 0.4, 1], // 指先で紙を重厚に翻す自然なイージング
                }}
                style={{
                  transformOrigin: 'left center',
                  transformStyle: 'preserve-3d',
                  backfaceVisibility: 'hidden',
                }}
                className="absolute inset-0 bg-[#121216] border border-zinc-700 rounded-r-xl rounded-l-sm p-5 flex flex-col justify-between shadow-[25px_30px_70px_rgba(0,0,0,0.98)] z-20 overflow-hidden"
              >
                {/* カバーのアート */}
                {openingZine.posts?.[0]?.media_url && (
                  <div className="absolute inset-0 z-0 opacity-40">
                    <img
                      src={openingZine.posts[0].media_url}
                      alt=""
                      className="w-full h-full object-cover filter grayscale contrast-125"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#121216] via-[#121216]/60 to-transparent" />
                  </div>
                )}
                <div className="relative z-10 flex justify-between">
                  <span className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase bg-black/60 px-2 py-0.5 rounded border border-zinc-800">
                    {openingZine.region}
                  </span>
                </div>
                <div className="relative z-10 space-y-2 pt-6">
                  <div className="text-[10px] font-mono tracking-widest text-amber-400/90 flex items-center gap-1">
                    <Star size={10} className="fill-amber-400" />
                    <span>WEEK {openingZine.issue_week.toString().padStart(2, '0')} / {openingZine.issue_year}</span>
                  </div>
                  <h3 className="text-lg font-medium text-zinc-100">{openingZine.title}</h3>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. メイン本棚画面 */}
      <div className="max-w-6xl w-full mx-auto px-6 py-8 md:py-12 flex flex-col min-h-screen justify-between">
        {/* ヘッダー */}
        <header className="flex justify-between items-center pb-8 border-b border-zinc-900/80">
          <div className="space-y-1">
            <Link href="/" className="text-xl font-light tracking-[0.25em] text-zinc-100 hover:text-white transition">
              MYNE
            </Link>
            <p className="text-[10px] font-mono tracking-wider text-zinc-500">
              WEEKLY DIGITAL ARCHIVE / TOKYO
            </p>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/submit"
              className="inline-flex items-center gap-1.5 text-xs px-3.5 py-1.5 bg-zinc-100 text-zinc-950 font-medium rounded-md hover:bg-white transition shadow-sm"
            >
              <Plus size={13} />
              <span>寄稿する</span>
            </Link>
          </div>
        </header>

        {/* 本棚グリッドエリア */}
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
                const coverImage = zine.posts?.[0]?.media_type === 'image' ? zine.posts[0].media_url : null;

                return (
                  <motion.div
                    key={zine.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                  >
                    <button
                      onClick={() => handleOpenBook(zine)}
                      className="group block relative w-full text-left focus:outline-none cursor-pointer"
                    >
                      {/* マガジンカバー */}
                      <div className="relative aspect-[3/4] w-full rounded-r-xl rounded-l-sm bg-[#121216] border border-zinc-800/80 p-5 flex flex-col justify-between overflow-hidden shadow-[12px_18px_40px_rgba(0,0,0,0.85)] transition-all duration-300 ease-out group-hover:-translate-y-2 group-hover:shadow-[18px_26px_50px_rgba(0,0,0,0.95)] group-hover:border-zinc-700">
                        {/* 背表紙の陰影 */}
                        <div className="absolute left-0 inset-y-0 w-4 bg-gradient-to-r from-black/80 via-black/30 to-transparent pointer-events-none z-20" />
                        <div className="absolute -left-1 inset-y-0 w-1.5 bg-zinc-800 border-r border-zinc-700/50 pointer-events-none z-10" />

                        {/* カバーアート */}
                        {coverImage ? (
                          <div className="absolute inset-0 z-0 opacity-30 group-hover:opacity-45 transition-opacity duration-500 overflow-hidden">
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

                        {/* 表紙ヘッダー */}
                        <div className="relative z-10 flex justify-between items-start">
                          <span className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase bg-black/60 px-2 py-0.5 rounded border border-zinc-800/80 backdrop-blur-sm">
                            {zine.region}
                          </span>
                          <span className="text-[10px] font-mono text-zinc-500 group-hover:text-zinc-300 transition flex items-center gap-1">
                            OPEN <ArrowRight size={11} className="group-hover:translate-x-0.5 transition-transform" />
                          </span>
                        </div>

                        {/* 表紙フッター */}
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

        {/* フッター */}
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