'use client';

import { Suspense, useEffect, useState, useRef } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '../../../src/lib/supabase';
import { triggerStarHaptic, triggerPageFlipHaptic } from '../../../src/lib/native';
import { useLanguage } from '../../../src/components/LanguageProvider';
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
  EyeOff,
  Share2,
  Link2,
  Check,
  Download,
  X,
} from 'lucide-react';

// 秒数を 0:00 形式にフォーマット
function formatTime(sec: number) {
  if (!isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

// 3D Model Viewer
function ModelViewerComponent({ src }: { src: string }) {
  const { t } = useLanguage();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    import('@google/model-viewer');
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 text-zinc-400 font-mono text-xs">
        <Loader2 size={18} className="animate-spin" />
        <span>{t.loadingScene}</span>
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

// オーディオプレイヤー（シークバー＆秒数表示付き）
function AudioPlayerComponent({ src, coverUrl }: { src: string; coverUrl?: string | null }) {
  const { t } = useLanguage();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isSeeking, setIsSeeking] = useState(false);

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    triggerPageFlipHaptic();
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleLoadedMetadata = () => {
    if (!audioRef.current) return;
    setDuration(audioRef.current.duration || 0);
  };

  const handleTimeUpdate = () => {
    if (!audioRef.current || isSeeking) return;
    setCurrentTime(audioRef.current.currentTime || 0);
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextTime = Number(e.target.value);
    setCurrentTime(nextTime);
    if (audioRef.current) {
      audioRef.current.currentTime = nextTime;
    }
  };

  return (
    <div className="relative flex flex-col items-center justify-center w-full h-full p-4 select-none bg-[#ffffff]">
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onLoadedMetadata={handleLoadedMetadata}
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
              className="absolute bottom-2.5 right-2.5 w-10 h-10 rounded-full bg-zinc-950/90 text-white hover:bg-[#FACC15] hover:text-zinc-950 active:bg-[#FACC15] active:text-zinc-950 hover:scale-105 active:scale-90 transition-all duration-150 flex items-center justify-center shadow-lg backdrop-blur-sm cursor-pointer z-30"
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
            className="absolute z-20 w-12 h-12 rounded-full bg-zinc-950 text-white hover:bg-[#FACC15] hover:text-zinc-950 active:bg-[#FACC15] active:text-zinc-950 hover:scale-105 active:scale-90 transition-all duration-150 flex items-center justify-center shadow-[0_6px_20px_rgba(0,0,0,0.35)] cursor-pointer"
          >
            {isPlaying ? <Pause size={17} /> : <Play size={17} className="translate-x-0.5" />}
          </button>
        </div>
      )}

      {/* クリック＆ドラッグ操作できるシークバー ＋ 秒数表示 */}
      <div
        className="w-48 md:w-60 mt-6 space-y-1.5 text-center"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      >
        <input
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={Math.min(currentTime, duration || 0)}
          onChange={handleSeek}
          onPointerDown={() => setIsSeeking(true)}
          onPointerUp={() => setIsSeeking(false)}
          onPointerCancel={() => setIsSeeking(false)}
          aria-label="Audio progress"
          className="w-full h-1.5 bg-zinc-200 rounded-full appearance-none cursor-pointer accent-zinc-900"
        />
        <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 tabular-nums">
          <span>{formatTime(currentTime)}</span>
          <span className="tracking-widest text-[9px]">
            {isPlaying ? t.playingAudio : t.tapToListen}
          </span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>
    </div>
  );
}

// 動画プレイヤー（カスタムシークバー＆秒数表示付き）
function VideoPlayerComponent({
  src,
  onDoubleTapLike,
}: {
  src: string;
  onDoubleTapLike: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isSeeking, setIsSeeking] = useState(false);

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    triggerPageFlipHaptic();
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextTime = Number(e.target.value);
    setCurrentTime(nextTime);
    if (videoRef.current) {
      videoRef.current.currentTime = nextTime;
    }
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-2.5 overflow-hidden rounded bg-[#ffffff]">
      <div className="relative flex-1 w-full min-h-0 flex items-center justify-center">
        <video
          ref={videoRef}
          src={src}
          playsInline
          preload="metadata"
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
          onTimeUpdate={(e) => {
            if (!isSeeking) setCurrentTime(e.currentTarget.currentTime || 0);
          }}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => {
            setIsPlaying(false);
            setCurrentTime(0);
          }}
          onClick={togglePlay}
          onDoubleClick={(e) => {
            e.stopPropagation();
            onDoubleTapLike();
          }}
          className="max-h-full max-w-full rounded-[2px] shadow-[0_4px_16px_rgba(0,0,0,0.12)] bg-black cursor-pointer"
        />

        {!isPlaying && (
          <button
            type="button"
            onClick={togglePlay}
            className="absolute w-12 h-12 rounded-full bg-zinc-950/85 text-white hover:bg-[#FACC15] hover:text-zinc-950 active:scale-90 transition-all duration-150 flex items-center justify-center shadow-xl backdrop-blur-sm cursor-pointer"
          >
            <Play size={18} className="translate-x-0.5" />
          </button>
        )}
      </div>

      {/* 下部シークバー */}
      <div
        className="w-full px-2 pb-1 flex items-center gap-2.5 select-none"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={togglePlay}
          className="w-6 h-6 rounded-full bg-zinc-900 text-white hover:bg-[#FACC15] hover:text-zinc-950 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
        >
          {isPlaying ? <Pause size={11} /> : <Play size={11} className="translate-x-0.5" />}
        </button>

        <input
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={Math.min(currentTime, duration || 0)}
          onChange={handleSeek}
          onPointerDown={() => setIsSeeking(true)}
          onPointerUp={() => setIsSeeking(false)}
          onPointerCancel={() => setIsSeeking(false)}
          aria-label="Video progress"
          className="flex-1 h-1.5 bg-zinc-200 rounded-full appearance-none cursor-pointer accent-zinc-900"
        />

        <span className="text-[10px] font-mono text-zinc-500 tabular-nums shrink-0">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>
      </div>
    </div>
  );
}

// 9:16 ストーリーズ用シェアカード画像を生成するヘルパー
async function generateStoryCardBlob(post: any, zineTitle: string, pageNum: number): Promise<Blob | null> {
  const width = 1080;
  const height = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#050507';
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = '#f4f4f5';
  ctx.font = '300 42px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('M Y N E', width / 2, 210);

  ctx.fillStyle = '#71717a';
  ctx.font = '24px monospace';
  ctx.fillText(zineTitle || 'WEEKLY DIGITAL ZINE', width / 2, 265);

  const cardX = 110;
  const cardY = 340;
  const cardW = 860;
  const cardH = 1160;
  ctx.fillStyle = '#0d0d10';
  ctx.strokeStyle = '#27272a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 24);
  ctx.fill();
  ctx.stroke();

  const matX = cardX + 44;
  const matY = cardY + 44;
  const matW = cardW - 88;
  const matH = 880;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(matX, matY, matW, matH, 14);
  ctx.fill();

  const previewSrc =
    post.media_type === 'image'
      ? post.media_url
      : post.media_type === 'audio' && post.cover_url
      ? post.cover_url
      : null;

  let drewImage = false;
  if (previewSrc) {
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.crossOrigin = 'anonymous';
        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = previewSrc;
      });

      const pad = 48;
      const maxW = matW - pad * 2;
      const maxH = matH - pad * 2;
      const scale = Math.min(maxW / img.width, maxH / img.height);
      const drawW = img.width * scale;
      const drawH = img.height * scale;
      const drawX = matX + (matW - drawW) / 2;
      const drawY = matY + (matH - drawH) / 2;

      ctx.drawImage(img, drawX, drawY, drawW, drawH);
      drewImage = true;
    } catch {
      drewImage = false;
    }
  }

  if (!drewImage) {
    const cx = matX + matW / 2;
    const cy = matY + matH / 2;

    if (post.media_type === 'text') {
      ctx.fillStyle = '#18181b';
      ctx.font = '32px sans-serif';
      ctx.textAlign = 'left';
      const rawText = String(post.caption || '');
      const lines: string[] = [];
      let line = '';
      for (const ch of rawText) {
        if (ch === '\n') {
          lines.push(line);
          line = '';
          continue;
        }
        const testLine = line + ch;
        if (ctx.measureText(testLine).width > matW - 120) {
          lines.push(line);
          line = ch;
        } else {
          line = testLine;
        }
      }
      if (line) lines.push(line);

      const visibleLines = lines.slice(0, 12);
      const lineHeight = 56;
      const startY = matY + (matH - visibleLines.length * lineHeight) / 2 + 24;
      visibleLines.forEach((l, idx) => {
        ctx.fillText(l, matX + 60, startY + idx * lineHeight);
      });
    } else if (post.media_type === 'audio') {
      ctx.fillStyle = '#111115';
      ctx.beginPath();
      ctx.arc(cx, cy, 210, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f4f4f5';
      ctx.beginPath();
      ctx.arc(cx, cy, 68, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#111115';
      ctx.beginPath();
      ctx.arc(cx, cy, 16, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#18181b';
      ctx.font = 'bold 34px monospace';
      ctx.textAlign = 'center';
      const label =
        post.media_type === 'model_3d'
          ? '3D SCULPTURE (.GLB)'
          : post.media_type === 'video'
          ? 'MOTION FRAGMENT'
          : 'FRAGMENT';
      ctx.fillText(label, cx, cy);
    }
  }

  const metaY = matY + matH + 68;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#71717a';
  ctx.font = '22px monospace';
  ctx.fillText(`NO. ${pageNum.toString().padStart(2, '0')}`, matX, metaY);

  ctx.fillStyle = '#f4f4f5';
  ctx.font = 'bold 36px sans-serif';
  const safeTitle = (post.title || '').slice(0, 24);
  ctx.fillText(safeTitle, matX, metaY + 52);

  if (post.caption && post.media_type !== 'text') {
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '24px sans-serif';
    ctx.fillText(post.caption.slice(0, 32), matX, metaY + 98);
  }

  ctx.textAlign = 'right';
  ctx.fillStyle = '#71717a';
  ctx.font = '20px monospace';
  ctx.fillText(post.location || 'CONTRIBUTOR', matX + matW, metaY + 12);

  ctx.fillStyle = '#e4e4e7';
  ctx.font = 'bold 28px monospace';
  ctx.fillText((post.author_name || 'ANONYMOUS').slice(0, 18), matX + matW, metaY + 54);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#52525b';
  ctx.font = '22px monospace';
  ctx.fillText('Where fragments become starred', width / 2, 1620);

  return await new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}

function ZineViewerContent() {
  const { id } = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();
  const { t, lang, toggleLang } = useLanguage();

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

  const [showCaptionSheet, setShowCaptionSheet] = useState(false);

  const [showShareModal, setShowShareModal] = useState(false);
  const [storyPreviewUrl, setStoryPreviewUrl] = useState<string | null>(null);
  const [storyBlob, setStoryBlob] = useState<Blob | null>(null);
  const [generatingCard, setGeneratingCard] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    let storedId = localStorage.getItem('zine_client_id');
    if (!storedId) {
      storedId = 'client_' + Math.random().toString(36).substring(2) + Date.now().toString(36);
      localStorage.setItem('zine_client_id', storedId);
    }
    setClientId(storedId);
  }, []);

  useEffect(() => {
    setShowCaptionSheet(false);
  }, [currentIndex]);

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
          .select('id, zine_id, title, author_name, location, caption, media_type, media_url, cover_url, is_hidden, created_at')
          .eq('zine_id', id)
          .eq('is_hidden', false)
          .order('created_at', { ascending: true });

        const hiddenPostIds: string[] = JSON.parse(localStorage.getItem('myne_hidden_posts') || '[]');
        const blockedAuthors: string[] = JSON.parse(localStorage.getItem('myne_blocked_authors') || '[]');

        const list = (postsData || []).filter(
          (p) =>
            !hiddenPostIds.includes(p.id) &&
            !(p.author_name && p.author_name !== 'ANONYMOUS' && blockedAuthors.includes(p.author_name))
        );

        setZine(zineData);
        setPosts(list);

        const pageParam = searchParams.get('p');
        if (pageParam && list.length > 0) {
          const parsedIndex = Math.max(0, Math.min(list.length - 1, parseInt(pageParam, 10) - 1));
          if (!isNaN(parsedIndex)) {
            setCurrentIndex(parsedIndex);
          }
        }

        const currentClientId = localStorage.getItem('zine_client_id') || '';
        if (currentClientId && list.length > 0) {
          const postIds = list.map((p) => p.id);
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
  }, [id, searchParams]);

  const currentPost = posts[currentIndex];
  const isLiked = currentPost ? !!likedPosts[currentPost.id] : false;

  const getShareUrl = () => {
    if (typeof window === 'undefined') return '';
    const base = `${window.location.origin}/zine/${id}`;
    return `${base}?p=${currentIndex + 1}`;
  };

  const handleOpenShare = async () => {
    if (!currentPost) return;
    triggerPageFlipHaptic();
    setShowCaptionSheet(false);
    setShowShareModal(true);
    setCopiedLink(false);
    setGeneratingCard(true);

    if (storyPreviewUrl) {
      URL.revokeObjectURL(storyPreviewUrl);
      setStoryPreviewUrl(null);
    }

    const blob = await generateStoryCardBlob(
      currentPost,
      zine?.title || 'MYNE',
      currentIndex + 1
    );
    if (blob) {
      setStoryBlob(blob);
      setStoryPreviewUrl(URL.createObjectURL(blob));
    }
    setGeneratingCard(false);
  };

  const handleNativeStoryShare = async () => {
    triggerPageFlipHaptic();
    const shareUrl = getShareUrl();
    const shareTitle = `${currentPost?.title} — MYNE`;
    const shareText = `${currentPost?.title} (${zine?.title || 'MYNE'})`;

    try {
      if (storyBlob && typeof navigator !== 'undefined' && navigator.share) {
        const storyFile = new File([storyBlob], `myne-story-${currentIndex + 1}.png`, {
          type: 'image/png',
        });

        if (navigator.canShare && navigator.canShare({ files: [storyFile] })) {
          await navigator.share({
            files: [storyFile],
            title: shareTitle,
            text: shareText,
          });
          return;
        }
      }

      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
        return;
      }

      handleDownloadStoryCard();
      handleCopyLink();
    } catch (err: any) {
      if (err?.name !== 'AbortError') {
        console.error('Share failed:', err);
      }
    }
  };

  const handleDownloadStoryCard = () => {
    if (!storyPreviewUrl) return;
    triggerPageFlipHaptic();
    const a = document.createElement('a');
    a.href = storyPreviewUrl;
    a.download = `MYNE_${zine?.issue_week || 'ZINE'}_NO${currentIndex + 1}.png`;
    a.click();
  };

  const handleCopyLink = async () => {
    triggerPageFlipHaptic();
    const url = getShareUrl();
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      alert(url);
    }
  };

  const toggleLike = async () => {
    if (!currentPost || !clientId) return;
    triggerStarHaptic();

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

  const handleHidePostLocally = () => {
    if (!currentPost) return;
    triggerPageFlipHaptic();
    const targetAuthor = currentPost.author_name;
    const isNamedAuthor = targetAuthor && targetAuthor !== 'ANONYMOUS';

    const confirmMessage = isNamedAuthor
      ? lang === 'ja'
        ? `この作品と「${targetAuthor}」の投稿を自分の画面から即座に非表示にしますか？`
        : `Hide this fragment and posts by "${targetAuthor}" from your view?`
      : lang === 'ja'
      ? 'この作品を自分の画面から即座に非表示にしますか？'
      : 'Hide this fragment from your view?';

    if (!confirm(confirmMessage)) return;

    const hiddenPostIds: string[] = JSON.parse(localStorage.getItem('myne_hidden_posts') || '[]');
    if (!hiddenPostIds.includes(currentPost.id)) {
      hiddenPostIds.push(currentPost.id);
      localStorage.setItem('myne_hidden_posts', JSON.stringify(hiddenPostIds));
    }

    if (isNamedAuthor) {
      const blockedAuthors: string[] = JSON.parse(localStorage.getItem('myne_blocked_authors') || '[]');
      if (!blockedAuthors.includes(targetAuthor)) {
        blockedAuthors.push(targetAuthor);
        localStorage.setItem('myne_blocked_authors', JSON.stringify(blockedAuthors));
      }
    }

    const updated = posts.filter(
      (p) =>
        p.id !== currentPost.id &&
        !(isNamedAuthor && p.author_name === targetAuthor)
    );
    setPosts(updated);
    setCurrentIndex((prev) => Math.max(0, Math.min(prev, updated.length - 1)));
  };

  const handleReportPost = async () => {
    if (!currentPost || !clientId) return;
    triggerPageFlipHaptic();
    const postId = currentPost.id;

    if (reportedPosts[postId]) {
      alert(t.alreadyReported);
      return;
    }

    if (!confirm(t.reportConfirm)) return;

    try {
      setReportedPosts((prev) => ({ ...prev, [postId]: true }));

      const hiddenPostIds: string[] = JSON.parse(localStorage.getItem('myne_hidden_posts') || '[]');
      if (!hiddenPostIds.includes(postId)) {
        hiddenPostIds.push(postId);
        localStorage.setItem('myne_hidden_posts', JSON.stringify(hiddenPostIds));
      }

      await supabase.from('post_reports').insert([
        {
          post_id: postId,
          client_id: clientId,
        },
      ]);

      const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const { count } = await supabase
        .from('post_reports')
        .select('*', { count: 'exact', head: true })
        .eq('post_id', postId)
        .gte('created_at', twentyFourHoursAgo);

      if (count !== null && count >= 3) {
        await supabase
          .from('posts')
          .update({ is_hidden: true })
          .eq('id', postId);
      }

      const updated = posts.filter((p) => p.id !== postId);
      setPosts(updated);
      setCurrentIndex((prev) => Math.max(0, Math.min(prev, updated.length - 1)));
      alert(t.reportDone);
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
      triggerPageFlipHaptic();
      setDirection(1);
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const prevSlide = () => {
    if (currentIndex > 0) {
      triggerPageFlipHaptic();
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
      if (showShareModal) {
        if (e.key === 'Escape') setShowShareModal(false);
        return;
      }
      if (showCaptionSheet) {
        if (e.key === 'Escape') setShowCaptionSheet(false);
        return;
      }
      if (e.key === 'ArrowRight') nextSlide();
      if (e.key === 'ArrowLeft') prevSlide();
      if (e.key === 'Escape') router.push('/');
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, posts.length, router, showShareModal, showCaptionSheet]);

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
    <main className="h-screen w-screen bg-[#050507] text-zinc-100 flex flex-col justify-center items-center select-none overflow-hidden relative pt-[calc(4rem+env(safe-area-inset-top))] pb-[calc(4rem+env(safe-area-inset-bottom))]">
      <header className="fixed top-0 inset-x-0 pt-[env(safe-area-inset-top)] h-[calc(4rem+env(safe-area-inset-top))] z-[999] bg-[#050507]/95 backdrop-blur-md border-b border-zinc-900/90 px-4 grid grid-cols-[88px_1fr_88px] items-center pointer-events-auto">
        <div className="flex justify-start">
          <button
            type="button"
            onClick={() => {
              triggerPageFlipHaptic();
              router.push('/');
            }}
            className="text-xs font-mono tracking-widest text-zinc-400 border border-transparent hover:bg-[#FACC15] hover:text-zinc-950 hover:border-[#FACC15] active:bg-[#FACC15] active:text-zinc-950 active:border-[#FACC15] active:scale-95 transition-all duration-150 flex items-center gap-1 py-2 px-2.5 rounded-lg cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft size={14} /> {t.shelf}
          </button>
        </div>

        <div className="text-center font-mono pointer-events-none px-1 min-w-0">
          <div className="text-xs uppercase tracking-widest text-zinc-200 font-semibold truncate">
            {zine?.title}
          </div>
          <div className="text-[10px] text-zinc-500 tracking-wider mt-0.5">
            PAGE {posts.length > 0 ? currentIndex + 1 : 0} / {posts.length}
          </div>
        </div>

        <div className="flex justify-end items-center gap-2">
          <button
            type="button"
            onClick={() => {
              triggerPageFlipHaptic();
              toggleLang();
            }}
            aria-label="言語を切り替え"
            className="text-[10px] font-mono tracking-widest text-zinc-400 hover:text-zinc-100 border border-zinc-800 px-2 py-1 rounded-md cursor-pointer transition-colors"
          >
            {lang === 'ja' ? 'EN' : 'JA'}
          </button>

          <button
            type="button"
            onClick={() => {
              triggerPageFlipHaptic();
              router.push('/submit');
            }}
            aria-label={t.submit}
            className="w-8 h-8 rounded-lg bg-zinc-100 text-zinc-950 flex items-center justify-center hover:bg-[#FACC15] hover:shadow-[0_0_16px_rgba(250,204,21,0.45)] active:bg-[#FACC15] active:shadow-[0_0_16px_rgba(250,204,21,0.55)] active:scale-90 transition-all duration-150 cursor-pointer"
          >
            <Plus size={16} strokeWidth={2.4} />
          </button>
        </div>
      </header>

      <div className="relative w-full max-w-xl aspect-[3/4] max-h-[64vh] flex items-center justify-center [perspective:2200px] z-10 my-auto px-4">
        <div className="absolute inset-x-8 -bottom-6 h-12 bg-black/95 blur-2xl rounded-[100%] pointer-events-none" />

        {posts.length === 0 ? (
          <div className="text-center text-zinc-600 font-mono text-xs">{t.noWorks}</div>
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
                drag={showCaptionSheet ? false : 'x'}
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
                    <VideoPlayerComponent
                      src={currentPost.media_url}
                      onDoubleTapLike={toggleLike}
                    />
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
                        {t.dragToRotate}
                      </div>
                    </div>
                  )}

                  {currentPost.media_type === 'text' && (
                    <div className="w-full h-full flex flex-col justify-center px-5 sm:px-8 py-4 overflow-y-auto rounded bg-[#ffffff] text-zinc-900">
                      <div className="border-t border-zinc-200 pt-4 space-y-3">
                        <span className="text-[9px] font-mono tracking-[0.22em] text-zinc-400 uppercase block">
                          TEXT FRAGMENT
                        </span>
                        <div
                          className={`whitespace-pre-wrap break-words font-sans text-zinc-900 ${
                            (currentPost.caption || '').length <= 140
                              ? 'text-base sm:text-xl font-medium leading-relaxed tracking-wide text-center py-5'
                              : 'text-xs sm:text-sm font-normal leading-[1.9] text-left'
                          }`}
                        >
                          {currentPost.caption}
                        </div>
                        <div className="border-b border-zinc-200 pt-3" />
                      </div>
                    </div>
                  )}

                  <AnimatePresence>
                    {showStarAnim && (
                      <motion.div
                        initial={{ scale: 0.3, opacity: 0, rotate: -25 }}
                        animate={{ scale: [0.3, 1.25, 1], opacity: [0, 1, 0], rotate: 0 }}
                        exit={{ opacity: 0, scale: 1.1 }}
                        transition={{ duration: 0.85, ease: 'easeOut' }}
                        className="absolute inset-0 flex items-center justify-center pointer-events-none z-30"
                      >
                        <div className="relative flex items-center justify-center">
                          <motion.div
                            initial={{ scale: 0.5, opacity: 0.9 }}
                            animate={{ scale: 2.2, opacity: 0 }}
                            transition={{ duration: 0.75, ease: 'easeOut' }}
                            className="absolute w-24 h-24 rounded-full border-2 border-[#FACC15]"
                          />
                          <div className="absolute w-28 h-28 bg-[#FACC15]/35 rounded-full blur-xl" />
                          <Star className="w-16 h-16 text-[#FACC15] fill-[#FACC15] drop-shadow-[0_4px_20px_rgba(250,204,21,0.75)]" />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {currentPost.media_url && currentPost.media_type !== 'text' && (
                    <a
                      href={currentPost.media_url}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => {
                        e.stopPropagation();
                        triggerPageFlipHaptic();
                      }}
                      className="absolute top-3 right-3 p-1.5 rounded-lg bg-black/60 hover:bg-[#FACC15] hover:text-zinc-950 active:bg-[#FACC15] active:text-zinc-950 active:scale-90 text-white shadow backdrop-blur opacity-0 group-hover:opacity-100 transition-all duration-150 z-20"
                    >
                      <Maximize2 size={13} />
                    </a>
                  )}
                </motion.div>

                {/* 奥付・タイポグラフィ（シェア・非表示・通報） */}
                <div className="mt-4 pt-3 border-t border-zinc-800/80 flex justify-between items-end gap-2 z-10">
                  <div className="space-y-0.5 max-w-[52%] min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block">
                        NO. {(currentIndex + 1).toString().padStart(2, '0')}
                      </span>
                      {isLiked && (
                        <span className="text-[10px] font-mono font-bold text-[#FACC15] tracking-widest uppercase">
                          ★ {t.starred}
                        </span>
                      )}
                    </div>
                    <h2 className="text-sm font-semibold tracking-wide text-zinc-100 truncate">
                      {currentPost.title}
                    </h2>
                    {currentPost.caption && currentPost.media_type !== 'text' && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          triggerPageFlipHaptic();
                          setShowCaptionSheet(true);
                        }}
                        className="w-full text-left flex items-center gap-1.5 group/caption cursor-pointer"
                      >
                        <p className="text-xs text-zinc-400 group-hover/caption:text-zinc-200 transition-colors line-clamp-1 font-sans">
                          {currentPost.caption}
                        </p>
                        {currentPost.caption.length > 26 && (
                          <span className="text-[9px] font-mono text-[#FACC15]/80 group-hover/caption:text-[#FACC15] shrink-0 tracking-wider">
                            {t.more}
                          </span>
                        )}
                      </button>
                    )}
                  </div>

                  <div className="flex items-end gap-1.5 flex-shrink-0 font-mono">
                    <div className="text-right mr-1">
                      <span className="text-[9px] text-zinc-500 uppercase tracking-wider block">
                        {currentPost.location ? `${currentPost.location}` : t.contributor}
                      </span>
                      <span className="text-xs font-semibold text-zinc-300">
                        {currentPost.author_name}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={handleOpenShare}
                      title={t.shareTitle}
                      className="p-1.5 rounded bg-zinc-900/90 border border-zinc-800 text-zinc-300 hover:bg-[#FACC15] hover:text-zinc-950 hover:border-[#FACC15] active:bg-[#FACC15] active:text-zinc-950 active:border-[#FACC15] active:scale-90 transition-all duration-150 cursor-pointer"
                    >
                      <Share2 size={13} />
                    </button>

                    <button
                      type="button"
                      onClick={handleHidePostLocally}
                      title={t.hideTitle}
                      className="p-1.5 rounded text-zinc-600 hover:text-[#FACC15] active:text-[#FACC15] active:scale-90 transition-all duration-150 cursor-pointer"
                    >
                      <EyeOff size={12} />
                    </button>

                    <button
                      type="button"
                      onClick={handleReportPost}
                      title={t.reportTitle}
                      className={`p-1.5 rounded active:scale-90 transition-all duration-150 cursor-pointer ${
                        reportedPosts[currentPost.id]
                          ? 'text-red-400'
                          : 'text-zinc-600 hover:text-[#FACC15] active:text-[#FACC15]'
                      }`}
                    >
                      <Flag size={12} />
                    </button>
                  </div>
                </div>

                {/* キャプション全文オーバーレイシート */}
                <AnimatePresence>
                  {showCaptionSheet && currentPost.caption && currentPost.media_type !== 'text' && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        triggerPageFlipHaptic();
                        setShowCaptionSheet(false);
                      }}
                      className="absolute inset-0 z-40 bg-black/80 backdrop-blur-sm flex items-end p-4 sm:p-5 cursor-pointer"
                    >
                      <motion.div
                        initial={{ y: 28, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 28, opacity: 0 }}
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-h-[75%] overflow-y-auto rounded-xl border border-zinc-800 bg-[#0d0d11] p-5 space-y-3 shadow-2xl cursor-auto select-text"
                      >
                        <div className="flex items-start justify-between gap-3 border-b border-zinc-800/80 pb-3">
                          <div className="min-w-0">
                            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block">
                              NO. {(currentIndex + 1).toString().padStart(2, '0')} · {currentPost.author_name}
                            </span>
                            <h3 className="text-sm font-semibold text-zinc-100 mt-0.5 break-words">
                              {currentPost.title}
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              triggerPageFlipHaptic();
                              setShowCaptionSheet(false);
                            }}
                            className="p-1.5 rounded-lg border border-zinc-800 text-zinc-400 hover:bg-[#FACC15] hover:text-zinc-950 hover:border-[#FACC15] transition-colors shrink-0 cursor-pointer"
                            aria-label={t.close}
                          >
                            <X size={14} />
                          </button>
                        </div>

                        <p className="text-xs sm:text-sm text-zinc-200 leading-[1.85] whitespace-pre-wrap break-words font-sans">
                          {currentPost.caption}
                        </p>
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* ストーリーズ＆リンク共有モーダル */}
      <AnimatePresence>
        {showShareModal && currentPost && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowShareModal(false)}
            className="fixed inset-0 z-[1200] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-[#111115] border border-zinc-800 rounded-2xl p-6 space-y-5 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
                <span className="text-xs font-mono tracking-widest text-zinc-300 uppercase">
                  {t.shareTitle}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    triggerPageFlipHaptic();
                    setShowShareModal(false);
                  }}
                  className="p-1 rounded-lg text-zinc-500 hover:text-zinc-950 hover:bg-[#FACC15] active:bg-[#FACC15] active:text-zinc-950 active:scale-90 transition-all duration-150 cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="flex flex-col items-center">
                <div className="relative w-36 aspect-[9/16] rounded-xl overflow-hidden border border-zinc-800 bg-[#050507] shadow-xl flex items-center justify-center">
                  {generatingCard ? (
                    <Loader2 size={18} className="animate-spin text-zinc-500" />
                  ) : storyPreviewUrl ? (
                    <img
                      src={storyPreviewUrl}
                      alt="Story Card Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : null}
                </div>
                <p className="mt-2.5 text-[10px] font-mono text-zinc-500 text-center">
                  {t.shareHint}
                </p>
              </div>

              <div className="space-y-2.5 font-mono text-xs">
                <button
                  type="button"
                  onClick={handleNativeStoryShare}
                  disabled={generatingCard}
                  className="w-full py-3 px-4 rounded-xl bg-zinc-100 text-zinc-950 font-semibold hover:bg-[#FACC15] hover:shadow-[0_0_20px_rgba(250,204,21,0.45)] active:bg-[#FACC15] active:scale-95 transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Share2 size={15} />
                  <span>{t.shareStory}</span>
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="py-2.5 px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200 hover:border-[#FACC15] hover:text-[#FACC15] active:bg-[#FACC15] active:text-zinc-950 active:border-[#FACC15] active:scale-95 transition-all duration-150 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {copiedLink ? (
                      <>
                        <Check size={13} className="text-[#FACC15]" />
                        <span className="text-[#FACC15]">{t.copied}</span>
                      </>
                    ) : (
                      <>
                        <Link2 size={13} />
                        <span>{t.copyLink}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadStoryCard}
                    disabled={!storyPreviewUrl}
                    className="py-2.5 px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200 hover:border-[#FACC15] hover:text-[#FACC15] active:bg-[#FACC15] active:text-zinc-950 active:border-[#FACC15] active:scale-95 transition-all duration-150 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Download size={13} />
                    <span>{t.saveCard}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* フッター：PREV / ワンタップ STARRED 弾けボタン / NEXT */}
      <footer className="fixed bottom-0 inset-x-0 pb-[env(safe-area-inset-bottom)] h-[calc(4rem+env(safe-area-inset-bottom))] z-[999] bg-[#050507]/95 backdrop-blur-md border-t border-zinc-900/90 px-4 flex items-center justify-between gap-2 font-mono text-xs max-w-xl mx-auto pointer-events-auto">
        <motion.button
          type="button"
          whileTap={currentIndex > 0 ? { scale: 0.9 } : undefined}
          onClick={prevSlide}
          disabled={currentIndex === 0}
          className="px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 hover:border-[#FACC15] hover:text-[#FACC15] active:bg-[#FACC15] active:text-zinc-950 active:border-[#FACC15] disabled:opacity-20 disabled:pointer-events-none transition-all duration-150 flex items-center gap-1 cursor-pointer select-none"
        >
          <ChevronLeft size={15} /> {t.prev}
        </motion.button>

        {currentPost ? (
          <div className="relative flex items-center justify-center">
            <AnimatePresence>
              {showStarAnim && (
                <motion.span
                  initial={{ scale: 0.85, opacity: 0.95 }}
                  animate={{ scale: 1.5, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.55, ease: 'easeOut' }}
                  className="absolute inset-0 rounded-xl border-2 border-[#FACC15] pointer-events-none"
                />
              )}
            </AnimatePresence>

            <motion.button
              type="button"
              whileTap={{ scale: 0.88 }}
              animate={isLiked ? { scale: [1, 1.12, 1] } : { scale: 1 }}
              transition={{ duration: 0.25 }}
              onClick={toggleLike}
              className={`px-4 py-2.5 rounded-xl border font-bold tracking-[0.16em] uppercase flex items-center gap-2 transition-all duration-150 cursor-pointer select-none ${
                isLiked
                  ? 'bg-[#FACC15] text-zinc-950 border-[#FACC15] shadow-[0_0_22px_rgba(250,204,21,0.5)]'
                  : 'bg-zinc-900 border-zinc-700 text-zinc-200 hover:border-[#FACC15] hover:text-[#FACC15] active:bg-[#FACC15] active:text-zinc-950 active:border-[#FACC15]'
              }`}
            >
              <Star
                size={14}
                className={isLiked ? 'fill-zinc-950 text-zinc-950' : 'text-current'}
              />
              <span>{isLiked ? t.starred : t.star}</span>
            </motion.button>
          </div>
        ) : (
          <span className="text-zinc-500 text-[11px] tracking-widest">
            {currentIndex + 1} / {posts.length || 1}
          </span>
        )}

        <motion.button
          type="button"
          whileTap={currentIndex < posts.length - 1 ? { scale: 0.9 } : undefined}
          onClick={nextSlide}
          disabled={currentIndex >= posts.length - 1}
          className="px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 hover:border-[#FACC15] hover:text-[#FACC15] active:bg-[#FACC15] active:text-zinc-950 active:border-[#FACC15] disabled:opacity-20 disabled:pointer-events-none transition-all duration-150 flex items-center gap-1 cursor-pointer select-none"
        >
          {t.next} <ChevronRight size={15} />
        </motion.button>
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