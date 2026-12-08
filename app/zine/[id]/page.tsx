'use client';

import { Suspense, useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import { createClient } from '../../../src/lib/supabase';
import { motion, AnimatePresence, type Variants, type PanInfo } from 'framer-motion';
import { ChevronLeft, ChevronRight, Plus, Loader2, Maximize2, Heart } from 'lucide-react';
import Link from 'next/link';

function ZineViewerContent() {
  const { id } = useParams();
  const supabase = createClient();

  const [zine, setZine] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [loading, setLoading] = useState(true);

  // いいね機能（クライアント端末単位で保存）
  const [clientId, setClientId] = useState<string>('');
  const [likedPosts, setLikedPosts] = useState<{ [postId: string]: boolean }>({});
  const [showHeartAnim, setShowHeartAnim] = useState(false);
  const lastTapRef = useRef<number>(0);

  // 端末の匿名ID生成または取得
  useEffect(() => {
    let storedId = localStorage.getItem('zine_client_id');
    if (!storedId) {
      storedId = 'client_' + Math.random().toString(36).substring(2) + Date.now().toString(36);
      localStorage.setItem('zine_client_id', storedId);
    }
    setClientId(storedId);
  }, []);

  // データ取得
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

        // 自分のいいね状況を取得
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

  // いいねトグル処理（数字は画面に一切出さず、心に届ける）
  const toggleLike = async () => {
    if (!currentPost || !clientId) return;
    const postId = currentPost.id;
    const nextState = !likedPosts[postId];

    // 楽観的UI更新
    setLikedPosts((prev) => ({ ...prev, [postId]: nextState }));
    if (nextState) {
      setShowHeartAnim(true);
      setTimeout(() => setShowHeartAnim(false), 900);
    }

    try {
      if (nextState) {
        await supabase.from('post_likes').insert([{ post_id: postId, client_id: clientId }]);
      } else {
        await supabase.from('post_likes').delete().eq('post_id', postId).eq('client_id', clientId);
      }
    } catch (e) {
      console.error('Like toggle error', e);
    }
  };

  // ダブルタップ・クリック判定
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
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, posts.length]);

  if (loading) {
    return (
      <main className="min-h-screen bg-black flex items-center justify-center text-zinc-500 font-mono text-xs">
        <Loader2 size={24} className="animate-spin" />
      </main>
    );
  }

  // 白い紙が翻るアニメーション
  const paperFlipVariants: Variants = {
    enter: (dir: number) => ({
      rotateY: dir > 0 ? 80 : -80,
      opacity: 0.15,
      scale: 0.94,
      transformOrigin: dir > 0 ? 'left center' : 'right center',
      boxShadow: '0 0 0 rgba(0,0,0,0)',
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
    <main className="min-h-screen bg-[#070709] text-zinc-100 flex flex-col justify-between p-4 md:p-6 select-none overflow-hidden">
      {/* 上部ヘッダー */}
      <header className="flex justify-between items-center max-w-5xl w-full mx-auto pb-4 border-b border-zinc-900 z-20">
        <Link
          href="/"
          className="text-xs font-mono tracking-widest text-zinc-500 hover:text-zinc-200 transition"
        >
          ← SHELF
        </Link>
        <div className="text-center font-mono">
          <div className="text-xs uppercase tracking-widest text-zinc-200 font-semibold">{zine?.title}</div>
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

      {/* 本の立体ステージ */}
      <div className="flex-1 flex items-center justify-center relative w-full max-w-3xl mx-auto py-6 [perspective:2200px]">
        {/* 背景の柔らかな環境光と接地シャドウ */}
        <div className="absolute inset-x-8 bottom-4 h-14 bg-black/90 blur-2xl rounded-[100%] pointer-events-none" />

        {posts.length === 0 ? (
          <div className="text-center text-zinc-600 font-mono text-xs">まだ作品が収録されていません</div>
        ) : (
          <div className="relative w-full max-w-xl aspect-[3/4] max-h-[72vh] flex items-center justify-center">
            {/* 本の厚み・束の表現 */}
            <div className="absolute -left-3 inset-y-1.5 w-3 bg-[#e2e2df] border-l border-zinc-500/30 rounded-l-md shadow-2xl z-0" />
            <div className="absolute -left-1.5 inset-y-0.5 w-2 bg-[#ededeb] z-0" />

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
                className="relative w-full h-full bg-[#fafaf9] text-zinc-900 rounded-r-xl rounded-l-sm p-6 md:p-8 shadow-[25px_30px_70px_rgba(0,0,0,0.95)] flex flex-col justify-between cursor-grab active:cursor-grabbing overflow-hidden border-r border-t border-b border-zinc-200/80"
                style={{
                  transformStyle: 'preserve-3d',
                  backfaceVisibility: 'hidden',
                }}
              >
                {/* 紙の綴じ目（左側）のリアルな谷折りグラデーション */}
                <div className="absolute left-0 inset-y-0 w-10 bg-gradient-to-r from-black/25 via-black/5 to-transparent pointer-events-none z-10" />
                {/* ページ全体の質感光彩 */}
                <div className="absolute inset-0 bg-gradient-to-tr from-black/[0.03] to-white/60 pointer-events-none z-10" />

                {/* アートワーク表示領域（ダブルタップでいいね） */}
                <div
                  onClick={handleArtClick}
                  className="relative flex-1 flex items-center justify-center bg-[#f0f0ed] rounded-lg overflow-hidden border border-zinc-300/80 p-2 shadow-inner group z-0"
                >
                  {currentPost.media_type === 'image' && (
                    <img
                      src={currentPost.media_url}
                      alt={currentPost.title}
                      className="max-h-full max-w-full object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.15)] pointer-events-none"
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
                    <div className="text-xs font-mono text-zinc-700 text-center">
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

                  {/* ダブルタップ時のハートポップアップアニメーション */}
                  <AnimatePresence>
                    {showHeartAnim && (
                      <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1.25, opacity: 1 }}
                        exit={{ scale: 1.6, opacity: 0 }}
                        transition={{ duration: 0.5, ease: 'easeOut' }}
                        className="absolute inset-0 flex items-center justify-center pointer-events-none z-30"
                      >
                        <Heart className="w-20 h-20 text-rose-500 fill-rose-500 drop-shadow-[0_8px_20px_rgba(244,63,94,0.4)]" />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <a
                    href={currentPost.media_url}
                    target="_blank"
                    rel="noreferrer"
                    className="absolute top-3 right-3 p-1.5 rounded-lg bg-white/80 hover:bg-white text-zinc-700 hover:text-black shadow-sm backdrop-blur opacity-0 group-hover:opacity-100 transition z-20"
                  >
                    <Maximize2 size={13} />
                  </a>
                </div>

                {/* 奥付・タイポグラフィ（雑誌の紙面レイアウト） */}
                <div className="mt-5 pt-4 border-t border-zinc-300/80 flex justify-between items-end gap-4 z-10">
                  <div className="space-y-1 max-w-[70%]">
                    <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block">
                      NO. {(currentIndex + 1).toString().padStart(2, '0')}
                    </span>
                    <h2 className="text-base font-semibold tracking-tight text-zinc-900 truncate">
                      {currentPost.title}
                    </h2>
                    {currentPost.caption && (
                      <p className="text-xs text-zinc-600 line-clamp-2 leading-relaxed font-sans">
                        {currentPost.caption}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-2 flex-shrink-0 font-mono">
                    {/* 心のこもった静かないいねボタン（クリックでも切替可能） */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleLike();
                      }}
                      className={`p-1.5 rounded-full border transition flex items-center gap-1 ${
                        isLiked
                          ? 'border-rose-400 bg-rose-50 text-rose-500'
                          : 'border-zinc-300 bg-white/80 text-zinc-400 hover:text-zinc-600'
                      }`}
                      title={isLiked ? 'いいねを取り消す' : '作者に届ける（ダブルタップでも可）'}
                    >
                      <Heart
                        size={14}
                        className={isLiked ? 'fill-rose-500 text-rose-500' : ''}
                      />
                    </button>

                    <div className="text-right">
                      <span className="text-[9px] text-zinc-500 uppercase tracking-wider block">
                        CONTRIBUTOR
                      </span>
                      <span className="text-xs font-semibold text-zinc-800">
                        {currentPost.author_name}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* ナビゲーションフッター */}
      <footer className="flex flex-col items-center gap-2 max-w-xs w-full mx-auto pt-2 z-20 font-mono text-xs">
        <div className="flex justify-between items-center w-full">
          <button
            onClick={prevSlide}
            disabled={currentIndex === 0}
            className="px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 hover:border-zinc-700 disabled:opacity-20 transition flex items-center gap-1.5 text-zinc-300"
          >
            <ChevronLeft size={15} /> PREV
          </button>

          <span className="text-zinc-600 text-[11px] tracking-widest">
            {currentIndex + 1} / {posts.length || 1}
          </span>

          <button
            onClick={nextSlide}
            disabled={currentIndex >= posts.length - 1}
            className="px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 hover:border-zinc-700 disabled:opacity-20 transition flex items-center gap-1.5 text-zinc-300"
          >
            NEXT <ChevronRight size={15} />
          </button>
        </div>
        <p className="text-[10px] text-zinc-600">
          作品をダブルタップでリアクション（数字は非公開 / 1週間後に作者へ）
        </p>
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