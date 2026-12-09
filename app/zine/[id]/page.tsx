'use client';

import { Suspense, useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { createClient } from '../../../src/lib/supabase';
import { motion, AnimatePresence, type Variants, type PanInfo } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Loader2,
  Maximize2,
  Star,
  ArrowLeft,
  Play,
  Pause,
  Flag,
} from 'lucide-react';

// 3D Model Viewer
function ModelViewerComponent({ src }: { src: string }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    import('@google/model-viewer');
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 text-zinc-400 font-mono text-xs">
        <Loader2 size={18} className="animate-spin" />
        <span>LOADING 3D SCENE...</span>
      </div>
    );
  }

  return (
    <div className="w-full h-full [&_*]:outline-none [&_*]:focus:outline-none">
      {/* @ts-ignore */}
      <model-viewer
        src={src}
        auto-rotate
        camera-controls
        rotation-per-second="25deg"
        shadow-intensity="1.2"
        shadow-softness="0.8"
        environment-image="neutral"
        style={{
          width: '100%',
          height: '100%',
          backgroundColor: 'transparent',
          outline: 'none',
          '--poster-color': 'transparent',
        } as any}
      />
    </div>
  );
}

// オーディオプレイヤー
function AudioPlayerComponent({ src, coverUrl }: { src: string; coverUrl?: string | null }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleTimeUpdate = () => {
    if (!audioRef.current) return;
    const p = (audioRef.current.currentTime / audioRef.current.duration) * 100;
    setProgress(p || 0);
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setProgress(0);
  };

  return (
    <div className="relative flex flex-col items-center justify-center w-full h-full p-4 select-none bg-[#ffffff]">
      <audio
        ref={audioRef}
        src={src}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />

      {coverUrl ? (
        <div className="relative flex items-center justify-center pr-12 sm:pr-16">
          <div className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-[3px] bg-zinc-900 shadow-[0_14px_32px_rgba(0,0,0,0.28)] border border-zinc-200 overflow-hidden z-20 flex-shrink-0">
            <img
              src={coverUrl}
              alt="Cover Art"
              className="w-full h-full object-cover pointer-events-none"
            />
            <div className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-r from-white/30 to-transparent pointer-events-none" />

            <button
              type="button"
              onClick={togglePlay}
              className="absolute bottom-2.5 right-2.5 w-10 h-10 rounded-full bg-zinc-950/90 text-white flex items-center justify-center hover:scale-105 active:scale-95 transition shadow-lg backdrop-blur-sm cursor-pointer z-30"
            >
              {isPlaying ? <Pause size={15} /> : <Play size={15} className="translate-x-0.5" />}
            </button>
          </div>

          <motion.div
            animate={
              isPlaying
                ? { rotate: 360, x: 14 }
                : { rotate: 0, x: 0 }
            }
            transition={
              isPlaying
                ? {
                    rotate: { repeat: Infinity, duration: 7, ease: 'linear' },
                    x: { duration: 0.4, ease: 'easeOut' },
                  }
                : { duration: 0.4, ease: 'easeOut' }
            }
            className="absolute right-0 w-32 h-32 sm:w-40 sm:h-40 rounded-full bg-[#111115] border border-zinc-800 shadow-[0_10px_25px_rgba(0,0,0,0.25)] flex items-center justify-center z-10 pointer-events-none"
          >
            <div className="absolute inset-2.5 rounded-full border border-zinc-800/80" />
            <div className="absolute inset-6 rounded-full border border-zinc-800/50" />
            <div className="absolute inset-9 rounded-full border border-zinc-800/30" />
            <div className="w-11 h-11 rounded-full bg-zinc-100 border border-zinc-300 flex items-center justify-center">
              <div className="w-2.5 h-2.5 rounded-full bg-zinc-900" />
            </div>
          </motion.div>
        </div>
      ) : (
        <div className="relative flex items-center justify-center">
          <motion.div
            animate={isPlaying ? { rotate: 360 } : { rotate: 0 }}
            transition={isPlaying ? { repeat: Infinity, duration: 8, ease: 'linear' } : { duration: 0.5 }}
            className="relative w-40 h-40 md:w-52 md:h-52 rounded-full bg-[#111115] border border-zinc-800 shadow-[0_18px_40px_rgba(0,0,0,0.28)] flex items-center justify-center overflow-hidden pointer-events-none"
          >
            <div className="absolute inset-3 rounded-full border border-zinc-800/80" />
            <div className="absolute inset-7 rounded-full border border-zinc-800/60" />
            <div className="absolute inset-11 rounded-full border border-zinc-800/40" />
            <div className="absolute inset-15 rounded-full border border-zinc-800/30" />

            <div className="relative w-16 h-16 rounded-full bg-zinc-100 border border-zinc-300 flex items-center justify-center shadow-inner">
              <div className="w-3.5 h-3.5 rounded-full bg-zinc-900" />
            </div>
          </motion.div>

          <button
            type="button"
            onClick={togglePlay}
            className="absolute z-20 w-12 h-12 rounded-full bg-zinc-950 text-white flex items-center justify-center hover:scale-105 active:scale-95 transition shadow-[0_6px_20px_rgba(0,0,0,0.35)] cursor-pointer"
          >
            {isPlaying ? <Pause size={17} /> : <Play size={17} className="translate-x-0.5" />}
          </button>
        </div>
      )}

      <div className="w-44 md:w-56 mt-6 space-y-1.5 text-center pointer-events-none">
        <div className="w-full bg-zinc-200 h-1 rounded-full overflow-hidden">
          <div
            className="bg-zinc-900 h-full rounded-full transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="text-[10px] font-mono text-zinc-500 tracking-widest block">
          {isPlaying ? 'PLAYING AUDIO FRAGMENT' : 'TAP TO LISTEN'}
        </span>
      </div>
    </div>
  );
}

function ZineViewerContent() {
  const { id } = useParams();
  const router = useRouter();
  const supabase = createClient();

  const [zine, setZine] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [loading, setLoading] = useState(true);

  const [clientId, setClientId] = useState<string>('');
  const [likedPosts, setLikedPosts] = useState<{ [postId: string]: boolean }>({});
  const [reportedPosts, setReportedPosts] = useState<{ [postId: string]: boolean }>({});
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

        // 非表示（is_hidden = true）の作品を除外して取得
        const { data: postsData } = await supabase
          .from('posts')
          .select('id, zine_id, title, author_name, caption, media_type, media_url, cover_url, is_hidden, created_at')
          .eq('zine_id', id)
          .eq('is_hidden', false)
          .order('created_at', { ascending: true });

        setZine(zineData);
        setPosts(postsData || []);

        const currentClientId = localStorage.getItem('zine_client_id') || '';
        if (currentClientId && postsData && postsData.length > 0) {
          const postIds = postsData.map((p) => p.id);
          const { data: likesData } = await supabase
            .from('post_likes')
            .select('post_id')
            .in('post_id', postIds)
            .eq('client_id', currentClientId);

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

  // 通報処理（24時間以内に3回通報されたら自動非表示）
  const handleReportPost = async () => {
    if (!currentPost || !clientId) return;
    const postId = currentPost.id;

    if (reportedPosts[postId]) {
      alert('この作品はすでに通報済みです。');
      return;
    }

    if (!confirm('不適切なコンテンツとして運営に通報しますか？')) return;

    try {
      setReportedPosts((prev) => ({ ...prev, [postId]: true }));

      // 1. 通報レコードを記録
      await supabase.from('post_reports').insert([
        {
          post_id: postId,
          client_id: clientId,
        },
      ]);

      // 2. 直近24時間の通報件数を集計
      const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const { count } = await supabase
        .from('post_reports')
        .select('*', { count: 'exact', head: true })
        .eq('post_id', postId)
        .gte('created_at', twentyFourHoursAgo);

      // 3. 3回以上に達したら自動で非表示化
      if (count !== null && count >= 3) {
        await supabase
          .from('posts')
          .update({ is_hidden: true })
          .eq('id', postId);

        const updated = posts.filter((p) => p.id !== postId);
        setPosts(updated);
        setCurrentIndex((prev) => Math.max(0, Math.min(prev, updated.length - 1)));
      } else {
        alert('通報を受け付けました。一定数に達すると自動的に非表示となります。');
      }
    } catch (err) {
      console.error('Report error:', err);
    }
  };

  const handleArtClick = () => {
    const now = Date.now();
    const DOUBLE_TAP_DELAY = 350;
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

      <div className="relative w-full max-w-xl aspect-[3/4] max-h-[66vh] flex items-center justify-center [perspective:2200px] z-10 my-auto">
        <div className="absolute inset-x-8 -bottom-6 h-12 bg-black/95 blur-2xl rounded-[100%] pointer-events-none" />

        {posts.length === 0 ? (
          <div className="text-center text-zinc-600 font-mono text-xs">まだ作品が収録されていません</div>
        ) : (
          <div className="relative w-full h-full flex items-center justify-center">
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
                className="relative w-full h-full bg-[#0d0d10] text-zinc-100 rounded-r-xl rounded-l-sm p-5 md:p-7 shadow-[25px_30px_70px_rgba(0,0,0,0.98)] flex flex-col justify-between cursor-grab active:cursor-grabbing overflow-hidden border border-zinc-800/90"
                style={{
                  transformStyle: 'preserve-3d',
                  backfaceVisibility: 'hidden',
                }}
              >
                <div className="absolute left-0 inset-y-0 w-8 bg-gradient-to-r from-black/80 via-black/30 to-transparent pointer-events-none z-10" />

                <motion.div
                  onClick={handleArtClick}
                  animate={
                    isBreathing
                      ? {
                          scale: [1, 1.12, 1.12, 1],
                          z: [0, 40, 40, 0],
                        }
                      : { scale: 1, z: 0 }
                  }
                  transition={{
                    duration: 0.9,
                    times: [0, 0.35, 0.55, 1],
                    ease: ['easeOut', 'linear', 'easeInOut'],
                  }}
                  className="relative flex-1 flex items-center justify-center overflow-hidden rounded-lg group z-0 cursor-pointer bg-[#ffffff] p-3 border border-zinc-200/20 shadow-[0_10px_35px_rgba(0,0,0,0.8)]"
                >
                  {currentPost.media_type === 'image' && (
                    <div className="relative w-full h-full flex items-center justify-center overflow-hidden rounded bg-[#ffffff]">
                      <img
                        src={currentPost.media_url}
                        alt={currentPost.title}
                        className="max-h-full max-w-full object-contain rounded-[2px] shadow-[0_2px_12px_rgba(0,0,0,0.06)] pointer-events-none"
                      />
                      <div className="absolute inset-0 rounded-[2px] ring-1 ring-black/[0.04] pointer-events-none" />
                    </div>
                  )}

                  {currentPost.media_type === 'video' && (
                    <div className="w-full h-full flex items-center justify-center overflow-hidden rounded bg-[#ffffff]">
                      <video
                        src={currentPost.media_url}
                        controls
                        playsInline
                        onDoubleClick={(e) => {
                          e.stopPropagation();
                          toggleLike();
                        }}
                        className="max-h-full max-w-full rounded-[2px] shadow-[0_4px_16px_rgba(0,0,0,0.12)] bg-black"
                      />
                    </div>
                  )}

                  {currentPost.media_type === 'audio' && (
                    <AudioPlayerComponent
                      src={currentPost.media_url}
                      coverUrl={currentPost.cover_url}
                    />
                  )}

                  {currentPost.media_type === 'model_3d' && (
                    <div className="w-full h-full flex items-center justify-center relative rounded bg-[#ffffff] cursor-move">
                      <ModelViewerComponent src={currentPost.media_url} />
                      <div className="absolute bottom-2 right-2 px-2 py-1 rounded bg-zinc-900/75 text-[9px] font-mono text-zinc-100 pointer-events-none backdrop-blur-sm">
                        DRAG TO ROTATE
                      </div>
                    </div>
                  )}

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
                    onClick={(e) => e.stopPropagation()}
                    className="absolute top-3 right-3 p-1.5 rounded-lg bg-black/60 hover:bg-black text-white shadow backdrop-blur opacity-0 group-hover:opacity-100 transition z-20"
                  >
                    <Maximize2 size={13} />
                  </a>
                </motion.div>

                {/* 奥付・タイポグラフィ ＋ 控えめな通報フラグ */}
                <div className="mt-4 pt-3 border-t border-zinc-800/80 flex justify-between items-end gap-4 z-10">
                  <div className="space-y-0.5 max-w-[65%]">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block">
                        NO. {(currentIndex + 1).toString().padStart(2, '0')}
                      </span>
                      {isLiked && (
                        <span className="text-[10px] font-mono text-amber-400/90 tracking-widest uppercase">
                          STARRED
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

                  <div className="flex items-end gap-3 flex-shrink-0 font-mono">
                    <div className="text-right">
                      <span className="text-[9px] text-zinc-500 uppercase tracking-wider block">
                        CONTRIBUTOR
                      </span>
                      <span className="text-xs font-semibold text-zinc-300">
                        {currentPost.author_name}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={handleReportPost}
                      title="不適切な作品を報告"
                      className={`p-1.5 rounded transition cursor-pointer ${
                        reportedPosts[currentPost.id]
                          ? 'text-red-400'
                          : 'text-zinc-600 hover:text-zinc-400'
                      }`}
                    >
                      <Flag size={12} />
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </div>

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