'use client';

import { Suspense, useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { createClient } from '../../../src/lib/supabase';
import { motion, AnimatePresence, type Variants, type PanInfo } from 'framer-motion';
import { ChevronLeft, ChevronRight, Plus, Loader2, Maximize2, Star, ArrowLeft } from 'lucide-react';

function ZineViewerContent() {
  const { id } = useParams();
  const router = useRouter();
  const supabase = createClient();

  const [zine, setZine] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [loading, setLoading] = useState(true);

  // スター（いいね）管理
  const [clientId, setClientId] = useState<string>('');
  const [likedPosts, setLikedPosts] = useState<{ [postId: string]: boolean }>({});
  const [isBreathing, setIsBreathing] = useState(false);
  const [showStarAnim, setShowStarAnim] = useState(false);
  const lastTapRef = useRef<number>(0);

  useEffect(() => {
    let storedId = localStorage.getItem('zine_client_id');
    if (!storedId) {
      storedId = 'client_' + Math.random().toString(36).substring(2) + Date.now().toString(36);
      localStorage.setItem('zine_client_id', storedId);
    }
    setClientId(storedId);
  }, []);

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

        if (storedClientId() && postsData && postsData.length > 0) {
          const postIds = postsData.map((p) => p.id);
          const { data: likesData } = await supabase
            .from('post_likes')
            .select('post_id')
            .in('post_id', postIds)
            .eq('client_id', storedClientId());

          if (likesData) {
            const map: { [postId: string]: boolean } = {};
            likesData.forEach((l) => (map[l.post_id] = true));
            setLikedPosts(map);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    const storedClientId = () => localStorage.getItem('zine_client_id') || '';
    if (id) fetchZineData();
  }, [id]);

  const currentPost = posts[currentIndex];
  const isLiked = currentPost ? !!likedPosts[currentPost.id] : false;

  const toggleLike = async () => {
    if (!currentPost || !clientId) return;
    const postId = currentPost.id;
    const nextState = !likedPosts[postId];

    setLikedPosts((prev) => ({ ...prev, [postId]: nextState }));

    setIsBreathing(true);
    if (nextState) {
      setShowStarAnim(true);
      setTimeout(() => setShowStarAnim(false), 900);
    }
    setTimeout(() => setIsBreathing(false), 950);

    try {
      if (nextState) {
        await supabase.from('post_likes').insert([{ post_id: postId, client_id: clientId }]);
      } else {
        await supabase.from('post_likes').delete().eq('post_id', postId).eq('client_id', clientId);
      }
    } catch (e) {
      console.error('Star toggle error', e);
    }
  };

  const handleArtClick = () => {
    const now = Date.now();
    const DOUBLE_TAP_DELAY = 300;
    if (now - lastTapRef.current < DOUBLE_TAP_DELAY) {
      toggleLike();
      lastTapRef.current = 0;
    } else {
      lastTapRef.current = now;
    }
  };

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

  const handleDragEnd = (_: any, info: PanInfo) => {
    const swipeThreshold = 50;
    if (info.offset.x < -swipeThreshold) nextSlide();
    else if (info.offset.x > swipeThreshold) prevSlide();
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') nextSlide();
      if (e.key === 'ArrowLeft') prevSlide();
      if (e.key === 'Escape') router.push('/');
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, posts.length, router]);

  if (loading) {
    return (
      <main className="min-h-screen bg-black flex items-center justify-center text-zinc-500 font-mono text-xs">
        <Loader2 size={24} className="animate-spin" />
      </main>
    );
  }

  const paperFlipVariants: Variants = {
    enter: (dir: number) => ({
      rotateY: dir > 0 ? 80 : -80,
      opacity: 0.1,
      scale: 0.94,
      transformOrigin: dir > 0 ? 'left center' : 'right center',
    }),
    center: {
      rotateY: 0,
      opacity: 1,
      scale: 1,
      transformOrigin: 'left center',
      transition: {
        duration: 0.55,
        ease: [0.25, 1, 0.5, 1],
      },
    },
    exit: (dir: number) => ({
      rotateY: dir > 0 ? -90 : 90,
      opacity: 0,
      scale: 0.92,
      transformOrigin: dir > 0 ? 'left center' : 'right center',
      transition: {
        duration: 0.45,
        ease: [0.4, 0, 0.2, 1],
      },
    }),
  };

  return (
    <main className="h-screen w-screen bg-[#050507] text-zinc-100 flex flex-col justify-center items-center select-none overflow-hidden relative">
      {/* 画面上部ヘッダー（最前面固定・router.pushで本棚へ） */}
      <header className="fixed top-0 inset-x-0 h-16 z-[999] bg-[#050507]/95 backdrop-blur-md border-b border-zinc-900/90 px-6 flex items-center justify-between pointer-events-auto">
        <button
          type="button"
          onClick={() => router.push('/')}
          className="text-xs font-mono tracking-widest text-zinc-400 hover:text-white transition flex items-center gap-1.5 py-2 px-3 rounded hover:bg-zinc-900 cursor-pointer"
        >
          <ArrowLeft size={14} /> SHELF
        </button>

        <div className="text-center font-mono pointer-events-none">
          <div className="text-xs uppercase tracking-widest text-zinc-200 font-semibold">{zine?.title}</div>
          <div className="text-[10px] text-zinc-500 tracking-wider">
            PAGE {posts.length > 0 ? currentIndex + 1 : 0} / {posts.length}
          </div>
        </div>

        <button
          type="button"
          onClick={() => router.push('/submit')}
          className="inline-flex items-center gap-1 text-xs px-3.5 py-1.5 bg-zinc-100 text-zinc-900 rounded font-medium hover:bg-white transition cursor-pointer"
        >
          <Plus size={13} /> 寄稿する
        </button>
      </header>

      {/* 本の立体ステージ */}
      <div className="relative w-full max-w-xl aspect-[3/4] max-h-[64vh] flex items-center justify-center [perspective:2200px] z-10 my-auto">
        <div className="absolute inset-x-8 -bottom-6 h-12 bg-black/95 blur-2xl rounded-[100%] pointer-events-none" />

        {posts.length === 0 ? (
          <div className="text-center text-zinc-600 font-mono text-xs">まだ作品が収録されていません</div>
        ) : (
          <div className="relative w-full h-full flex items-center justify-center">
            {/* 本の背表紙 */}
            <div className="absolute -left-3 inset-y-1.5 w-3 bg-[#111114] border-l border-zinc-800 rounded-l-md shadow-2xl z-0" />
            <div className="absolute -left-1.5 inset-y-0.5 w-2 bg-[#18181c] z-0" />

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
                className="relative w-full h-full bg-[#0f0f13] text-zinc-100 rounded-r-xl rounded-l-sm p-5 md:p-7 shadow-[25px_30px_70px_rgba(0,0,0,0.98)] flex flex-col justify-between cursor-grab active:cursor-grabbing overflow-hidden border border-zinc-800/90"
                style={{
                  transformStyle: 'preserve-3d',
                  backfaceVisibility: 'hidden',
                }}
              >
                <div className="absolute left-0 inset-y-0 w-8 bg-gradient-to-r from-black/80 via-black/30 to-transparent pointer-events-none z-10" />

                {/* 白枠マット台紙 & 作品（呼吸バウンス・ダブルタップ対応） */}
                <motion.div
                  onClick={handleArtClick}
                  animate={
                    isBreathing
                      ? {
                          scale: [1, 1.14, 1.14, 1],
                          z: [0, 48, 48, 0],
                          boxShadow: [
                            '0 10px 35px rgba(0,0,0,0.8)',
                            '0 24px 50px rgba(0,0,0,0.95)',
                            '0 24px 50px rgba(0,0,0,0.95)',
                            '0 10px 35px rgba(0,0,0,0.8)',
                          ],
                        }
                      : { scale: 1, z: 0 }
                  }
                  transition={{
                    duration: 0.9,
                    times: [0, 0.35, 0.55, 1],
                    ease: ['easeOut', 'linear', 'easeInOut'],
                  }}
                  className="relative flex-1 flex items-center justify-center bg-[#ffffff] rounded-lg overflow-hidden p-3 border border-zinc-200/20 group z-0 cursor-pointer"
                >
                  <div className="relative w-full h-full flex items-center justify-center overflow-hidden rounded bg-[#ffffff]">
                    {currentPost.media_type === 'image' && (
                      <div className="relative flex items-center justify-center max-h-full max-w-full">
                        <img
                          src={currentPost.media_url}
                          alt={currentPost.title}
                          className="max-h-full max-w-full object-contain rounded-[2px] shadow-[0_2px_12px_rgba(0,0,0,0.06)] pointer-events-none"
                        />
                        <div className="absolute inset-0 rounded-[2px] ring-1 ring-black/[0.04] pointer-events-none" />
                      </div>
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
                      <div className="text-xs font-mono text-zinc-800 text-center">
                        <div className="mb-2 text-base">📦 3D Asset (.glb)</div>
                        <a
                          href={currentPost.media_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-block mt-2 px-3 py-1.5 rounded bg-zinc-900 text-zinc-100 hover:bg-black transition"
                        >
                          モデルをダウンロード
                        </a>
                      </div>
                    )}
                  </div>

                  {/* 星（Star）の静かな光彩 */}
                  <AnimatePresence>
                    {showStarAnim && (
                      <motion.div
                        initial={{ scale: 0.3, opacity: 0, rotate: -25 }}
                        animate={{ scale: [0.3, 1.2, 1], opacity: [0, 0.95, 0], rotate: 0 }}
                        exit={{ opacity: 0, scale: 1.1 }}
                        transition={{ duration: 0.85, ease: 'easeOut' }}
                        className="absolute inset-0 flex items-center justify-center pointer-events-none z-30"
                      >
                        <div className="relative flex items-center justify-center">
                          <div className="absolute w-28 h-28 bg-amber-200/30 rounded-full blur-xl" />
                          <Star className="w-16 h-16 text-amber-300 fill-amber-300 drop-shadow-[0_4px_16px_rgba(251,191,36,0.6)]" />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <a
                    href={currentPost.media_url}
                    target="_blank"
                    rel="noreferrer"
                    className="absolute top-3 right-3 p-1.5 rounded-lg bg-black/60 hover:bg-black text-white shadow backdrop-blur opacity-0 group-hover:opacity-100 transition z-20"
                  >
                    <Maximize2 size={13} />
                  </a>
                </motion.div>

                {/* 奥付・タイポグラフィ */}
                <div className="mt-4 pt-3 border-t border-zinc-800/80 flex justify-between items-end gap-4 z-10">
                  <div className="space-y-0.5 max-w-[70%]">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block">
                        NO. {(currentIndex + 1).toString().padStart(2, '0')}
                      </span>
                      {isLiked && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-mono text-amber-400/90 tracking-wider">
                          <Star size={10} className="fill-amber-400" /> STARRED
                        </span>
                      )}
                    </div>
                    <h2 className="text-sm font-semibold tracking-wide text-zinc-100 truncate">
                      {currentPost.title}
                    </h2>
                    {currentPost.caption && (
                      <p className="text-xs text-zinc-400 line-clamp-1 font-sans">
                        {currentPost.caption}
                      </p>
                    )}
                  </div>

                  <div className="text-right flex-shrink-0 font-mono">
                    <span className="text-[9px] text-zinc-500 uppercase tracking-wider block">
                      CONTRIBUTOR
                    </span>
                    <span className="text-xs font-semibold text-zinc-300">
                      {currentPost.author_name}
                    </span>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* 画面下部フッター（最前面固定） */}
      <footer className="fixed bottom-0 inset-x-0 h-16 z-[999] bg-[#050507]/95 backdrop-blur-md border-t border-zinc-900/90 px-6 flex items-center justify-between font-mono text-xs max-w-xl mx-auto pointer-events-auto">
        <button
          type="button"
          onClick={prevSlide}
          disabled={currentIndex === 0}
          className="px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 hover:border-zinc-700 disabled:opacity-20 transition flex items-center gap-1.5 text-zinc-300 cursor-pointer"
        >
          <ChevronLeft size={15} /> PREV
        </button>

        <span className="text-zinc-500 text-[11px] tracking-widest">
          {currentIndex + 1} / {posts.length || 1}
        </span>

        <button
          type="button"
          onClick={nextSlide}
          disabled={currentIndex >= posts.length - 1}
          className="px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 hover:border-zinc-700 disabled:opacity-20 transition flex items-center gap-1.5 text-zinc-300 cursor-pointer"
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
        <main className="min-h-screen bg-black flex items-center justify-center text-zinc-600 font-mono text-xs">
          Loading ZINE...
        </main>
      }
    >
      <ZineViewerContent />
    </Suspense>
  );
}