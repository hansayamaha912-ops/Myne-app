'use client';

import { Suspense, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { createClient } from '../../../src/lib/supabase';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import { ChevronLeft, ChevronRight, Plus, Loader2, Maximize2 } from 'lucide-react';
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

  // キーボードの左右キーでもスラスラめくれる操作性
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') nextSlide();
      if (e.key === 'ArrowLeft') prevSlide();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, posts.length]);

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

  if (loading) {
    return (
      <main className="min-h-screen bg-zinc-950 flex items-center justify-center text-zinc-400">
        <Loader2 size={24} className="animate-spin" />
      </main>
    );
  }

  const currentPost = posts[currentIndex];

  // 本から浮かび上がる立体アニメーション定義
  const bookFlipVariants: Variants = {
    enter: (dir: number) => ({
      scale: 0.8,
      rotateY: dir > 0 ? 30 : -30,
      opacity: 0,
      y: 40,
      z: -100,
    }),
    center: {
      scale: 1,
      rotateY: 0,
      opacity: 1,
      y: 0,
      z: 0,
      transition: {
        type: 'spring',
        stiffness: 260,
        damping: 24,
      },
    },
    exit: (dir: number) => ({
      scale: 0.85,
      rotateY: dir > 0 ? -30 : 30,
      opacity: 0,
      y: -20,
      z: -100,
      transition: { duration: 0.25 },
    }),
  };

  return (
    <main className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col justify-between p-4 md:p-6 select-none overflow-hidden">
      {/* 上部ヘッダー */}
      <header className="flex justify-between items-center max-w-5xl w-full mx-auto pb-4 border-b border-zinc-900 z-10">
        <Link
          href="/"
          className="text-xs font-mono tracking-widest text-zinc-500 hover:text-zinc-200 transition"
        >
          ← SHELF
        </Link>
        <div className="text-center font-mono">
          <div className="text-xs uppercase tracking-widest text-zinc-300 font-semibold">{zine?.title}</div>
          <div className="text-[10px] text-zinc-600 tracking-wider">
            PAGE {posts.length > 0 ? currentIndex + 1 : 0} OF {posts.length}
          </div>
        </div>
        <Link
          href="/submit"
          className="inline-flex items-center gap-1 text-xs px-3 py-1.5 bg-zinc-100 text-zinc-900 rounded font-medium hover:bg-white transition"
        >
          <Plus size={13} /> 寄稿する
        </Link>
      </header>

      {/* 本の立体ステージ（中央見開き・ポップアップ領域） */}
      <div className="flex-1 flex items-center justify-center relative w-full max-w-4xl mx-auto py-4 [perspective:1400px]">
        {/* 本の背表紙・台座のシャドウ演出 */}
        <div className="absolute inset-x-8 bottom-8 h-8 bg-black/60 blur-2xl rounded-full pointer-events-none" />

        {posts.length === 0 ? (
          <div className="text-center text-zinc-600 font-mono text-xs">まだ作品が収録されていません</div>
        ) : (
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentPost.id}
              custom={direction}
              variants={bookFlipVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="relative w-full max-w-2xl bg-[#111114] border border-zinc-800/80 rounded-2xl p-5 md:p-7 shadow-[0_30px_70px_rgba(0,0,0,0.85)] flex flex-col justify-between"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* 浮かび上がるアートワーク（額縁レイアウト） */}
              <div className="relative w-full h-[360px] md:h-[440px] flex items-center justify-center bg-black/60 rounded-xl overflow-hidden border border-zinc-800/60 shadow-inner group">
                {currentPost.media_type === 'image' && (
                  <img
                    src={currentPost.media_url}
                    alt={currentPost.title}
                    className="max-h-full max-w-full object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.6)]"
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
                  <div className="w-full px-8 text-center">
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

                {/* 拡大用の薄いアクセントアイコン */}
                <a
                  href={currentPost.media_url}
                  target="_blank"
                  rel="noreferrer"
                  className="absolute top-3 right-3 p-1.5 rounded-lg bg-black/40 text-zinc-400 hover:text-white backdrop-blur opacity-0 group-hover:opacity-100 transition"
                >
                  <Maximize2 size={14} />
                </a>
              </div>

              {/* キャプション・タイポグラフィ（本の奥付・マージン風） */}
              <div className="mt-5 pt-4 border-t border-zinc-800/80 flex justify-between items-end gap-4 font-sans">
                <div className="space-y-1">
                  <h2 className="text-base font-semibold tracking-wide text-zinc-100">{currentPost.title}</h2>
                  {currentPost.caption && (
                    <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                      {currentPost.caption}
                    </p>
                  )}
                </div>
                <div className="text-right flex-shrink-0">
                  <span className="text-[11px] font-mono text-zinc-500 uppercase tracking-widest block">
                    Author
                  </span>
                  <span className="text-xs font-medium text-zinc-300">
                    {currentPost.author_name}
                  </span>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {/* フッターナビゲーション */}
      <footer className="flex justify-between items-center max-w-xs w-full mx-auto pt-2 z-10 font-mono text-xs">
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