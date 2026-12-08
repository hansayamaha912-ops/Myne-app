'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { createClient } from '../../../src/lib/supabase';
import { ChevronLeft, ChevronRight, Plus, BookOpen, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function ZineViewerPage() {
  const { id } = useParams();
  const supabase = createClient();

  const [zine, setZine] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState(0); // 見開きのインデックス (0 = 1〜2ページ目)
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

  if (loading) {
    return (
      <main className="min-h-screen bg-zinc-950 flex items-center justify-center text-zinc-400">
        <Loader2 size={24} className="animate-spin" />
      </main>
    );
  }

  // 1見開きあたり2ページ（左・右）
  const leftPost = posts[currentPage * 2];
  const rightPost = posts[currentPage * 2 + 1];
  const totalSpreads = Math.ceil((posts.length || 1) / 2);

  const renderMedia = (post: any) => {
    if (!post) {
      return (
        <div className="h-full flex flex-col items-center justify-center text-zinc-700 font-mono text-xs border border-dashed border-zinc-800 rounded-lg p-6">
          <BookOpen size={24} className="mb-2 opacity-50" />
          <span>BLANK PAGE</span>
        </div>
      );
    }

    return (
      <div className="h-full flex flex-col justify-between p-6 bg-zinc-900/40 border border-zinc-800 rounded-lg shadow-inner">
        {/* メディア表示エリア */}
        <div className="flex-1 flex items-center justify-center overflow-hidden rounded bg-black/30 border border-zinc-800/80 p-2 min-h-[300px]">
          {post.media_type === 'image' && (
            <img src={post.media_url} alt={post.title} className="max-h-[340px] w-auto object-contain rounded" />
          )}
          {post.media_type === 'video' && (
            <video src={post.media_url} controls className="max-h-[340px] w-auto rounded" />
          )}
          {post.media_type === 'audio' && (
            <div className="w-full px-4 text-center">
              <audio src={post.media_url} controls className="w-full" />
            </div>
          )}
          {post.media_type === 'model_3d' && (
            <div className="text-xs font-mono text-zinc-400 text-center">
              <div className="mb-2">📦 3D Data (.glb)</div>
              <a
                href={post.media_url}
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-white"
              >
                モデルファイルをダウンロード
              </a>
            </div>
          )}
        </div>

        {/* キャプション・作品情報 */}
        <div className="mt-4 pt-3 border-t border-zinc-800 flex justify-between items-end">
          <div>
            <h3 className="font-medium text-sm text-zinc-100">{post.title}</h3>
            {post.caption && <p className="text-xs text-zinc-400 mt-1 line-clamp-2">{post.caption}</p>}
          </div>
          <span className="text-[11px] font-mono text-zinc-500 whitespace-nowrap">
            by {post.author_name}
          </span>
        </div>
      </div>
    );
  };

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col justify-between p-6 selection:bg-zinc-800">
      {/* 上部ヘッダー */}
      <header className="flex justify-between items-center max-w-6xl w-full mx-auto pb-4 border-b border-zinc-800/80">
        <Link href="/" className="text-xs font-mono tracking-widest text-zinc-400 hover:text-white transition">
          ← SHELF
        </Link>
        <div className="text-center font-mono">
          <div className="text-xs uppercase tracking-widest text-zinc-300 font-semibold">{zine?.title}</div>
          <div className="text-[10px] text-zinc-500">SPREAD {currentPage + 1} / {totalSpreads}</div>
        </div>
        <Link
          href="/submit"
          className="inline-flex items-center gap-1 text-xs px-3 py-1.5 bg-zinc-100 text-zinc-900 rounded font-medium hover:bg-white transition"
        >
          <Plus size={13} /> 寄稿する
        </Link>
      </header>

      {/* メイン展示（見開きエリア） */}
      <div className="flex-1 flex items-center justify-center max-w-6xl w-full mx-auto my-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full h-[520px] max-h-[80vh]">
          {/* 左ページ */}
          <div className="h-full">{renderMedia(leftPost)}</div>
          {/* 右ページ */}
          <div className="h-full">{renderMedia(rightPost)}</div>
        </div>
      </div>

      {/* 下部ページめくりナビゲーション */}
      <footer className="flex justify-center items-center gap-4 max-w-6xl w-full mx-auto pt-4 border-t border-zinc-800/80 font-mono text-xs">
        <button
          onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
          disabled={currentPage === 0}
          className="p-2 rounded hover:bg-zinc-900 disabled:opacity-20 transition flex items-center gap-1"
        >
          <ChevronLeft size={16} /> PREV
        </button>
        <span className="text-zinc-500">
          Page {currentPage * 2 + 1} - {currentPage * 2 + 2}
        </span>
        <button
          onClick={() => setCurrentPage((p) => Math.min(totalSpreads - 1, p + 1))}
          disabled={currentPage >= totalSpreads - 1}
          className="p-2 rounded hover:bg-zinc-900 disabled:opacity-20 transition flex items-center gap-1"
        >
          NEXT <ChevronRight size={16} />
        </button>
      </footer>
    </main>
  );
}