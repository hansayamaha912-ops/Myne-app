'use client';

import { Suspense, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { createClient } from '../../../src/lib/supabase';
import { motion, AnimatePresence, type Variants, type PanInfo } from 'framer-motion';
import { ChevronLeft, ChevronRight, Plus, Loader2, Maximize2, Sparkles } from 'lucide-react';
import Link from 'next/link';

function ZineViewerContent() {
  const { id } = useParams();
  const supabase = createClient();

  const [zine, setZine] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0); // -1: 前, 1: 次
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchZineData = async () => {
      try {
        const { data: zineData } = await supabase
          .from('zines')
          .select('*')
          .eq('id', id)
          .single();

        const { data: postsData } = await supabase
          .from('posts')
          .select('*')
          .eq('zine_id', id)
          .order('created_at', { ascending: true });

        setZine(zineData);
        setPosts(postsData || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchZineData();
  }, [id]);

  const nextSlide = () => {
    if (currentIndex < posts.length - 1) {
      setDirection(1);
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const prevSlide = () => {
    if (currentIndex > 0) {
      setDirection(-1);
      setCurrentIndex((prev) => prev - 1);
    }
  };

  // ドラッグ（スワイプ）でめくる
  const handleDragEnd = (_: any, info: PanInfo) => {
    const swipeThreshold = 50;
    if (info.offset.x < -swipeThreshold) {
      nextSlide();
    } else if (info.offset.x > swipeThreshold) {
      prevSlide();
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') nextSlide();
      if (e.key === 'ArrowLeft') prevSlide();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, posts.length]);

  if (loading) {
    return (
      <main className="min-h-screen bg-zinc-950 flex items-center justify-center text-zinc-400">
        <Loader2 size={24} className="animate-spin" />
      </main>
    );
  }

  const currentPost = posts[currentIndex];

  // リアルな紙のページめくりアニメーション
  const paperFlipVariants: Variants = {
    enter: (dir: number) => ({
      rotateY: dir > 0 ? 80 : -80,
      opacity: 0.2,
      scale: 0.94,
      transformOrigin: dir > 0 ? 'left center' : 'right center',
      filter: 'brightness(0.6)',
    }),
    center: {
      rotateY: 0,
      opacity: 1,
      scale: 1,
      transformOrigin: 'left center',
      filter: 'brightness(1)',
      transition: {
        duration: 0.55,
        ease: [0.25, 1, 0.5, 1], // 上品な減速カーブ
      },
    },
    exit: (dir: number) => ({
      rotateY: dir > 0 ? -90 : 90,
      opacity: 0,
      scale: 0.92,
      transformOrigin: dir > 0 ? 'left center' : 'right center',
      filter: 'brightness(0.4)',
      transition: {
        duration: 0.45,
        ease: [0.4, 0, 0.2, 1],
      },
    }),
  };

  return (
    <main className="min-h-screen bg-[#08080a] text-zinc-100 flex flex-col justify-between p-4 md:p-6 select-none overflow-hidden">
      {/* 上部ヘッダー */}
      <header className="flex justify-between items-center max-w-5xl w-full mx-auto pb-4 border-b border-zinc-900 z-20">
        <Link
          href="/"
          className="text-xs font-mono tracking-widest text-zinc-500 hover:text-zinc-200 transition"
        >
          ← SHELF
        </Link>
        <div className="text-center font-mono">
          <div className="text-xs uppercase tracking-widest text-zinc-300 font-semibold">{zine?.title}</div>
          <div className="text-[10px] text-zinc-600 tracking-wider">
            PAGE {posts.length > 0 ? currentIndex + 1 : 0} / {posts.length}
          </div>
        </div>
        <Link
          href="/submit"
          className="inline-flex items-center gap-1 text-xs px-3 py-1.5 bg-zinc-100 text-zinc-900 rounded font-medium hover:bg-white transition"
        >
          <Plus size={13} /> 寄稿する
        </Link>
      </header>

      {/* 本の立体ステージ（マガジン見開き・紙の質感） */}
      <div className="flex-1 flex items-center justify-center relative w-full max-w-3xl mx-auto py-6 [perspective:2000px]">
        {/* 本の厚み・影の演出（台座） */}
        <div className="absolute inset-x-4 bottom-6 h-12 bg-black/80 blur-2xl rounded-[100%] pointer-events-none" />
        <div className="absolute inset-y-10 left-1/2 w-8 -translate-x-1/2 bg-gradient-to-r from-transparent via-black/40 to-transparent blur-md pointer-events-none z-10" />

        {posts.length === 0 ? (
          <div className="text-center text-zinc-600 font-mono text-xs">まだ作品が収録されていません</div>
        ) : (
          <div className="relative w-full max-w-xl aspect-[3/4] max-h-[72vh] flex items-center justify-center">
            {/* 本の綴じ目（背表紙の立体感） */}
            <div className="absolute -left-3 inset-y-2 w-3 bg-gradient-to-r from-zinc-900 via-zinc-800 to-zinc-900 rounded-l-md shadow-2xl z-0" />

            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={currentPost.id}
                custom={direction}
                variants={paperFlipVariants}
                initial="enter"
                animate="center"
                exit="exit"
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.2}
                onDragEnd={handleDragEnd}
                className="relative w-full h-full bg-[#121215] border border-zinc-800/80 rounded-r-xl rounded-l-sm p-6 md:p-8 shadow-[15px_20px_50px_rgba(0,0,0,0.9)] flex flex-col justify-between cursor-grab active:cursor-grabbing overflow-hidden"
                style={{
                  transformStyle: 'preserve-3d',
                  backfaceVisibility: 'hidden',
                }}
              >
                {/* 紙のグラデーション陰影（めくるときの光沢・陰） */}
                <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-white/[0.02] pointer-events-none" />
                <div className="absolute left-0 inset-y-0 w-8 bg-gradient-to-r from-black/50 to-transparent pointer-events-none" />

                {/* アートワーク表示領域（額縁レイアウト） */}
                <div className="relative flex-1 flex items-center justify-center bg-black/50 rounded-lg overflow-hidden border border-zinc-800/60 p-2 shadow-inner group">
                  {currentPost.media_type === 'image' && (
                    <img
                      src={currentPost.media_url}
                      alt={currentPost.title}
                      className="max-h-full max-w-full object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.8)] pointer-events-none"
                    />
                  )}
                  {currentPost.media_type === 'video' && (
                    <video
                      src={currentPost.media_url}
                      controls
                      className="max-h-full max-w-full rounded"
                    />
                  )}
                  {currentPost.media_type === 'audio' && (
                    <div className="w-full px-6 text-center">
                      <audio src={currentPost.media_url} controls className="w-full" />
                    </div>
                  )}
                  {currentPost.media_type === 'model_3d' && (
                    <div className="text-xs font-mono text-zinc-400 text-center">
                      <div className="mb-2 text-base">📦 3D Asset (.glb)</div>
                      <a
                        href={currentPost.media_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-block mt-2 px-3 py-1.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition"
                      >
                        モデルをダウンロード
                      </a>
                    </div>
                  )}

                  <a
                    href={currentPost.media_url}
                    target="_blank"
                    rel="noreferrer"
                    className="absolute top-3 right-3 p-1.5 rounded-lg bg-black/50 text-zinc-400 hover:text-white backdrop-blur opacity-0 group-hover:opacity-100 transition"
                  >
                    <Maximize2 size={13} />
                  </a>
                </div>

                {/* 奥付・タイポグラフィ（雑誌のフッター風） */}
                <div className="mt-5 pt-4 border-t border-zinc-800/80 flex justify-between items-end gap-4">
                  <div className="space-y-1 max-w-[70%]">
                    <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block">
                      NO. {(currentIndex + 1).toString().padStart(2, '0')}
                    </span>
                    <h2 className="text-base font-semibold tracking-wide text-zinc-100 truncate">
                      {currentPost.title}
                    </h2>
                    {currentPost.caption && (
                      <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                        {currentPost.caption}
                      </p>
                    )}
                  </div>
                  <div className="text-right flex-shrink-0 font-mono">
                    <span className="text-[10px] text-zinc-500 uppercase tracking-widest block">
                      CONTRIBUTOR
                    </span>
                    <span className="text-xs font-medium text-zinc-300">
                      {currentPost.author_name}
                    </span>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* ナビゲーションフッター */}
      <footer className="flex justify-between items-center max-w-xs w-full mx-auto pt-2 z-20 font-mono text-xs">
        <button
          onClick={prevSlide}
          disabled={currentIndex === 0}
          className="px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 hover:border-zinc-700 disabled:opacity-20 disabled:hover:bg-zinc-900 transition flex items-center gap-1.5"
        >
          <ChevronLeft size={15} /> PREV
        </button>

        <span className="text-zinc-600 text-[11px] tracking-widest">
          {currentIndex + 1} / {posts.length || 1}
        </span>

        <button
          onClick={nextSlide}
          disabled={currentIndex >= posts.length - 1}
          className="px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 hover:border-zinc-700 disabled:opacity-20 disabled:hover:bg-zinc-900 transition flex items-center gap-1.5"
        >
          NEXT <ChevronRight size={15} />
        </button>
      </footer>
    </main>
  );
}

export default function ZineViewerPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-zinc-950 flex items-center justify-center text-zinc-500 font-mono text-xs">
          Loading ZINE...
        </main>
      }
    >
      <ZineViewerContent />
    </Suspense>
  );
}