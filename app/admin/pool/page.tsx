'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { createClient } from '../../../src/lib/supabase';
import {
  ArrowLeft,
  RefreshCw,
  Plus,
  Trash2,
  Loader2,
  Check,
  Image as ImageIcon,
  Music,
  Film,
  Box,
  FileText,
  FolderOpen,
  Clock,
  CheckCircle2,
  Layers,
} from 'lucide-react';

type MediaType = 'image' | 'video' | 'audio' | 'model_3d' | 'text';

type PoolFile = {
  name: string;
  url: string;
  mediaType: MediaType;
  size: number;
  createdAt?: string;
};

type StockItem = {
  id: string;
  title: string;
  author_name: string;
  location: string | null;
  caption: string | null;
  media_type: MediaType;
  media_url: string | null;
  status: 'queued' | 'published';
  created_at: string;
  published_at: string | null;
};

function inferMediaTypeFromName(fileName: string): MediaType {
  const lower = fileName.toLowerCase();
  if (/\.(glb|gltf)$/i.test(lower)) return 'model_3d';
  if (/\.(mp3|wav|m4a|aac|ogg)$/i.test(lower)) return 'audio';
  if (/\.(mp4|mov|webm)$/i.test(lower)) return 'video';
  if (/\.(jpg|jpeg|png|webp|gif|avif)$/i.test(lower)) return 'image';
  return 'image';
}

function MediaIcon({ type, className = 'w-4 h-4' }: { type: MediaType; className?: string }) {
  if (type === 'audio') return <Music className={className} />;
  if (type === 'video') return <Film className={className} />;
  if (type === 'model_3d') return <Box className={className} />;
  if (type === 'text') return <FileText className={className} />;
  return <ImageIcon className={className} />;
}

export default function AdminPoolPage() {
  const supabase = createClient();

  const [poolFiles, setPoolFiles] = useState<PoolFile[]>([]);
  const [stockItems, setStockItems] = useState<StockItem[]>([]);
  const [authorHistory, setAuthorHistory] = useState<string[]>([]);
  const [locationHistory, setLocationHistory] = useState<string[]>([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // フォーム用ステート
  const [selectedFile, setSelectedFile] = useState<PoolFile | null>(null);
  const [isTextMode, setIsTextMode] = useState(false);
  const [title, setTitle] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [location, setLocation] = useState('');
  const [caption, setCaption] = useState('');

  // 表示フィルタ
  const [showAllFiles, setShowAllFiles] = useState(false);
  const [queueFilter, setQueueFilter] = useState<'queued' | 'published' | 'all'>('queued');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      // 1. Storage pool/media/ のファイル一覧を取得
      const { data: filesData, error: filesErr } = await supabase.storage
        .from('zine-media')
        .list('pool/media', {
          limit: 200,
          sortBy: { column: 'created_at', order: 'desc' },
        });

      if (filesErr) throw filesErr;

      const mappedFiles: PoolFile[] = (filesData || [])
        .filter((f) => f.name && !f.name.startsWith('.') && f.name !== '.emptyFolderPlaceholder')
        .map((f) => {
          const fullPath = `pool/media/${f.name}`;
          const { data: pub } = supabase.storage.from('zine-media').getPublicUrl(fullPath);
          return {
            name: f.name,
            url: pub.publicUrl,
            mediaType: inferMediaTypeFromName(f.name),
            size: f.metadata?.size || 0,
            createdAt: f.created_at ?? undefined,
          };
        });

      setPoolFiles(mappedFiles);

      // 2. stock_items を取得
      const { data: stocksData, error: stocksErr } = await supabase
        .from('stock_items')
        .select('*')
        .order('created_at', { ascending: false });

      if (stocksErr) throw stocksErr;
      setStockItems((stocksData as StockItem[]) || []);

      // 3. input_history を取得
      const { data: historyData } = await supabase
        .from('input_history')
        .select('field_type, value')
        .order('use_count', { ascending: false })
        .order('last_used_at', { ascending: false })
        .limit(40);

      if (historyData) {
        setAuthorHistory(
          historyData
            .filter((r) => r.field_type === 'author_name')
            .map((r) => r.value)
            .slice(0, 20)
        );
        setLocationHistory(
          historyData
            .filter((r) => r.field_type === 'location')
            .map((r) => r.value)
            .slice(0, 20)
        );
      }
    } catch (err: any) {
      console.error('Failed to load pool data:', err);
      showToast('読み込みエラー: ' + (err?.message || ''));
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // すでに stock_items に登録済みの URL 一覧
  const registeredUrls = new Set(stockItems.map((s) => s.media_url).filter(Boolean));
  const unregisteredFiles = poolFiles.filter((f) => !registeredUrls.has(f.url));
  const visibleFiles = showAllFiles ? poolFiles : unregisteredFiles;

  const queuedItems = stockItems.filter((s) => s.status === 'queued');
  const publishedItems = stockItems.filter((s) => s.status === 'published');
  const visibleStocks =
    queueFilter === 'queued'
      ? queuedItems
      : queueFilter === 'published'
      ? publishedItems
      : stockItems;

  const handleSelectFile = (file: PoolFile) => {
    setIsTextMode(false);
    setSelectedFile(file);
    // ファイル名の拡張子を除いた文字列を仮タイトルとして入れる（空の場合のみ）
    if (!title.trim()) {
      const baseName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
      setTitle(baseName);
    }
  };

  const handleAddToStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (!isTextMode && !selectedFile) return;
    if (isTextMode && !caption.trim()) return;

    setSubmitting(true);
    try {
      const trimmedTitle = title.trim();
      const trimmedAuthor = authorName.trim();
      const formattedLocation = location.trim() ? location.trim().toUpperCase() : null;

      const { error: insertErr } = await supabase.from('stock_items').insert([
        {
          title: trimmedTitle,
          author_name: trimmedAuthor || 'ANONYMOUS',
          location: formattedLocation,
          caption: caption.trim() || null,
          media_type: isTextMode ? 'text' : selectedFile!.mediaType,
          media_url: isTextMode ? null : selectedFile!.url,
          status: 'queued',
        },
      ]);

      if (insertErr) throw insertErr;

      // 入力履歴を更新
      if (trimmedAuthor && trimmedAuthor.toUpperCase() !== 'ANONYMOUS') {
        await supabase.rpc('upsert_input_history', {
          p_field_type: 'author_name',
          p_value: trimmedAuthor,
        });
      }
      if (formattedLocation) {
        await supabase.rpc('upsert_input_history', {
          p_field_type: 'location',
          p_value: formattedLocation,
        });
      }

      // フォームをリセット（アーティスト名・拠点は連続登録しやすいように維持してもOK。ここではタイトルと選択ファイルだけクリア）
      setTitle('');
      setCaption('');
      setSelectedFile(null);

      await fetchAll();
      showToast(`「${trimmedTitle}」をストックに追加しました`);
    } catch (err: any) {
      console.error('Insert stock failed:', err);
      alert('登録に失敗しました: ' + (err?.message || ''));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteStock = async (item: StockItem) => {
    if (!confirm(`「${item.title}」をストックから削除しますか？`)) return;
    try {
      const { error } = await supabase.from('stock_items').delete().eq('id', item.id);
      if (error) throw error;
      setStockItems((prev) => prev.filter((s) => s.id !== item.id));
      showToast('削除しました');
    } catch (err: any) {
      alert('削除に失敗しました: ' + (err?.message || ''));
    }
  };

  const canSubmit =
    Boolean(title.trim()) &&
    !submitting &&
    (isTextMode ? Boolean(caption.trim()) : Boolean(selectedFile));

  return (
    <main className="min-h-screen bg-[#060608] text-zinc-100 px-6 md:px-10 py-8 selection:bg-[#FACC15] selection:text-zinc-950">
      {/* トースト通知 */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-xl bg-[#FACC15] text-zinc-950 px-4 py-3 text-xs font-mono font-bold tracking-wider shadow-2xl flex items-center gap-2">
          <Check size={14} strokeWidth={2.8} />
          <span>{toast}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto space-y-8">
        {/* ヘッダー */}
        <header className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-zinc-900">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="text-xs font-mono tracking-widest text-zinc-400 border border-zinc-800 bg-zinc-950 hover:border-[#FACC15] hover:text-[#FACC15] px-3 py-2 rounded-lg flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft size={14} /> SHELF
            </Link>
            <div>
              <h1 className="text-lg font-bold tracking-wide text-zinc-100 flex items-center gap-2">
                <Layers size={18} className="text-[#FACC15]" />
                <span>POOL / STOCK MANAGER</span>
              </h1>
              <p className="text-[11px] font-mono text-zinc-500 mt-0.5">
                zine-media/pool/media → stock_items（月10 / 水20 / 金20 自動補充キュー）
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 font-mono text-xs">
            <div className="px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-300">
              未登録: <span className="text-[#FACC15] font-bold">{unregisteredFiles.length}</span>
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-300">
              待機中: <span className="text-emerald-400 font-bold">{queuedItems.length}</span>
            </div>
            <button
              type="button"
              onClick={fetchAll}
              disabled={loading}
              className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 hover:border-[#FACC15] hover:text-[#FACC15] flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
              <span>更新</span>
            </button>
          </div>
        </header>

        {/* メイン 2カラム：左＝pool/media/一覧、右＝メタ情報登録フォーム */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* 左：pool/media/ のファイル一覧 */}
          <section className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-mono tracking-widest text-zinc-300 uppercase">
                <FolderOpen size={14} className="text-[#FACC15]" />
                <span>pool/media ({visibleFiles.length})</span>
              </div>

              <button
                type="button"
                onClick={() => setShowAllFiles((prev) => !prev)}
                className="text-[11px] font-mono text-zinc-400 hover:text-[#FACC15] underline underline-offset-4 cursor-pointer"
              >
                {showAllFiles ? '未登録のみ表示' : `登録済みも含めて全表示 (${poolFiles.length})`}
              </button>
            </div>

            {loading ? (
              <div className="h-56 rounded-xl border border-zinc-900 bg-[#0b0b0f] flex items-center justify-center text-zinc-500">
                <Loader2 size={20} className="animate-spin" />
              </div>
            ) : visibleFiles.length === 0 ? (
              <div className="h-56 rounded-xl border border-dashed border-zinc-800 bg-[#0b0b0f] flex flex-col items-center justify-center text-center p-6 space-y-2 text-xs font-mono text-zinc-500">
                <FolderOpen size={24} className="opacity-40" />
                <p>未登録のファイルはありません</p>
                <p className="text-[10px] text-zinc-600">
                  Supabase Storage の zine-media/pool/media/ にファイルをアップロードしてから「更新」を押してください
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {visibleFiles.map((file) => {
                  const isSelected = !isTextMode && selectedFile?.url === file.url;
                  const isAlreadyRegistered = registeredUrls.has(file.url);

                  return (
                    <button
                      key={file.url}
                      type="button"
                      onClick={() => handleSelectFile(file)}
                      className={`group text-left rounded-xl border p-2 transition-all cursor-pointer relative overflow-hidden ${
                        isSelected
                          ? 'border-[#FACC15] bg-[#FACC15]/10 ring-1 ring-[#FACC15]'
                          : isAlreadyRegistered
                          ? 'border-zinc-900 bg-zinc-950/50 opacity-55 hover:opacity-90'
                          : 'border-zinc-800 bg-[#0d0d11] hover:border-zinc-600'
                      }`}
                    >
                      <div className="aspect-square rounded-lg bg-zinc-950 overflow-hidden flex items-center justify-center relative">
                        {file.mediaType === 'image' ? (
                          <img
                            src={file.url}
                            alt={file.name}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <div className="flex flex-col items-center gap-1.5 text-zinc-400">
                            <MediaIcon type={file.mediaType} className="w-6 h-6" />
                            <span className="text-[9px] font-mono uppercase">{file.mediaType}</span>
                          </div>
                        )}

                        {isAlreadyRegistered && (
                          <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/80 text-[9px] font-mono text-emerald-400 border border-emerald-800/60">
                            登録済
                          </span>
                        )}
                      </div>

                      <div className="mt-2 px-0.5 space-y-0.5">
                        <p className="text-[11px] font-mono text-zinc-200 truncate">
                          {file.name}
                        </p>
                        <p className="text-[9px] font-mono text-zinc-500">
                          {file.size > 0 ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : file.mediaType}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* 右：メタ情報入力＆ストック登録フォーム */}
          <section className="lg:col-span-5 lg:sticky lg:top-8">
            <form
              onSubmit={handleAddToStock}
              className="rounded-2xl border border-zinc-800 bg-[#0d0d11] p-5 sm:p-6 space-y-4 shadow-xl"
            >
              <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
                <span className="text-xs font-mono tracking-widest text-zinc-200 uppercase font-bold">
                  ADD TO QUEUE
                </span>
                <div className="inline-flex rounded-lg bg-zinc-950 border border-zinc-800 p-0.5 font-mono text-[10px]">
                  <button
                    type="button"
                    onClick={() => setIsTextMode(false)}
                    className={`px-2.5 py-1 rounded-md cursor-pointer ${
                      !isTextMode ? 'bg-[#FACC15] text-zinc-950 font-bold' : 'text-zinc-400'
                    }`}
                  >
                    MEDIA
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsTextMode(true);
                      setSelectedFile(null);
                    }}
                    className={`px-2.5 py-1 rounded-md cursor-pointer ${
                      isTextMode ? 'bg-[#FACC15] text-zinc-950 font-bold' : 'text-zinc-400'
                    }`}
                  >
                    TEXT
                  </button>
                </div>
              </div>

              {/* 選択中のファイルプレビュー */}
              {!isTextMode && (
                <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3 flex items-center gap-3 min-h-[68px]">
                  {selectedFile ? (
                    <>
                      <div className="w-12 h-12 rounded-lg bg-zinc-900 overflow-hidden shrink-0 flex items-center justify-center">
                        {selectedFile.mediaType === 'image' ? (
                          <img src={selectedFile.url} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <MediaIcon type={selectedFile.mediaType} className="w-5 h-5 text-[#FACC15]" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-mono text-zinc-100 truncate">{selectedFile.name}</p>
                        <p className="text-[10px] font-mono text-zinc-500 uppercase">
                          {selectedFile.mediaType}
                        </p>
                      </div>
                    </>
                  ) : (
                    <p className="text-[11px] font-mono text-zinc-500 mx-auto">
                      ← 左の pool/media から作品を選択してください
                    </p>
                  )}
                </div>
              )}

              {/* タイトル */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block">
                  TITLE <span className="text-[#FACC15]">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder="作品タイトル"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3.5 py-2.5 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[#FACC15]"
                />
              </div>

              {/* アーティスト名（履歴チップ付き） */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block">
                  ARTIST / CONTRIBUTOR
                </label>
                <input
                  type="text"
                  list="pool-author-history"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="未入力は ANONYMOUS"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3.5 py-2.5 text-xs font-mono text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[#FACC15]"
                />
                <datalist id="pool-author-history">
                  {authorHistory.map((name) => (
                    <option key={name} value={name} />
                  ))}
                </datalist>
                {authorHistory.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {authorHistory.slice(0, 8).map((name) => (
                      <button
                        key={name}
                        type="button"
                        onClick={() => setAuthorName(name)}
                        className={`text-[10px] font-mono px-2 py-0.5 rounded border cursor-pointer ${
                          authorName === name
                            ? 'bg-[#FACC15] text-zinc-950 border-[#FACC15] font-bold'
                            : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-[#FACC15] hover:text-[#FACC15]'
                        }`}
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* 国 / 拠点（履歴チップ付き） */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block">
                  LOCATION / COUNTRY
                </label>
                <input
                  type="text"
                  list="pool-location-history"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="例: TOKYO, SEOUL, LONDON"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3.5 py-2.5 text-xs font-mono text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[#FACC15]"
                />
                <datalist id="pool-location-history">
                  {locationHistory.map((loc) => (
                    <option key={loc} value={loc} />
                  ))}
                </datalist>
                {locationHistory.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {locationHistory.slice(0, 8).map((loc) => (
                      <button
                        key={loc}
                        type="button"
                        onClick={() => setLocation(loc)}
                        className={`text-[10px] font-mono px-2 py-0.5 rounded border cursor-pointer ${
                          location.toUpperCase() === loc.toUpperCase()
                            ? 'bg-[#FACC15] text-zinc-950 border-[#FACC15] font-bold'
                            : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-[#FACC15] hover:text-[#FACC15]'
                        }`}
                      >
                        {loc}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* キャプション / テキスト本文 */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block">
                  {isTextMode ? 'TEXT BODY *' : 'CAPTION (OPTIONAL)'}
                </label>
                <textarea
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  rows={isTextMode ? 5 : 2}
                  required={isTextMode}
                  placeholder={isTextMode ? 'テキスト断片の本文' : 'キャプション・メモ（任意）'}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[#FACC15] resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={!canSubmit}
                className="w-full py-3 rounded-xl bg-[#FACC15] text-zinc-950 font-mono text-xs font-bold tracking-[0.16em] uppercase hover:brightness-105 disabled:opacity-30 disabled:pointer-events-none transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>登録中...</span>
                  </>
                ) : (
                  <>
                    <Plus size={15} strokeWidth={2.5} />
                    <span>STOCK に追加</span>
                  </>
                )}
              </button>
            </form>
          </section>
        </div>

        {/* 下部：ストックキュー一覧 */}
        <section className="pt-8 border-t border-zinc-900 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xs font-mono tracking-widest text-zinc-300 uppercase font-bold">
              STOCK QUEUE ({visibleStocks.length})
            </h2>

            <div className="inline-flex rounded-lg bg-zinc-950 border border-zinc-800 p-0.5 font-mono text-[10px]">
              {(['queued', 'published', 'all'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setQueueFilter(tab)}
                  className={`px-3 py-1 rounded-md uppercase cursor-pointer ${
                    queueFilter === tab
                      ? 'bg-[#FACC15] text-zinc-950 font-bold'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {tab === 'queued'
                    ? `待機中 (${queuedItems.length})`
                    : tab === 'published'
                    ? `補充済 (${publishedItems.length})`
                    : `すべて (${stockItems.length})`}
                </button>
              ))}
            </div>
          </div>

          {visibleStocks.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-900 py-10 text-center text-xs font-mono text-zinc-500">
              該当するストックはありません
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {visibleStocks.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-zinc-800/80 bg-[#0d0d11] p-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-lg bg-zinc-950 border border-zinc-800 overflow-hidden shrink-0 flex items-center justify-center">
                      {item.media_type === 'image' && item.media_url ? (
                        <img src={item.media_url} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <MediaIcon type={item.media_type} className="w-5 h-5 text-zinc-400" />
                      )}
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-xs font-semibold text-zinc-100 truncate">{item.title}</p>
                      <p className="text-[10px] font-mono text-zinc-500 truncate">
                        {item.author_name} {item.location ? `· ${item.location}` : ''}
                      </p>
                      <span
                        className={`inline-flex items-center gap-1 text-[9px] font-mono ${
                          item.status === 'published' ? 'text-emerald-400' : 'text-[#FACC15]'
                        }`}
                      >
                        {item.status === 'published' ? (
                          <>
                            <CheckCircle2 size={10} /> 補充済
                          </>
                        ) : (
                          <>
                            <Clock size={10} /> 待機中
                          </>
                        )}
                      </span>
                    </div>
                  </div>

                  {item.status === 'queued' && (
                    <button
                      type="button"
                      onClick={() => handleDeleteStock(item)}
                      title="削除"
                      className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:border-rose-500 hover:text-rose-400 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}