'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '../../src/lib/supabase';
import { Upload, ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

export default function SubmitPage() {
  const router = useRouter();
  const supabase = createClient();

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [title, setTitle] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [caption, setCaption] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 拡張子からmedia_typeを自動判別
  const detectMediaType = (filename: string): 'image' | 'video' | 'audio' | 'model_3d' => {
    const ext = filename.split('.').pop()?.toLowerCase() || '';
    if (['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg'].includes(ext)) return 'image';
    if (['mp4', 'webm', 'mov'].includes(ext)) return 'video';
    if (['mp3', 'wav', 'ogg', 'm4a'].includes(ext)) return 'audio';
    if (['glb', 'gltf', 'obj'].includes(ext)) return 'model_3d';
    return 'image';
  };

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    if (selectedFile.type.startsWith('image/')) {
      setPreviewUrl(URL.createObjectURL(selectedFile));
    } else {
      setPreviewUrl(null);
    }
  };

  // ドラッグ＆ドロップ処理
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !title.trim() || !authorName.trim()) {
      alert('タイトル、作者名、ファイルは必須です');
      return;
    }

    setIsSubmitting(true);

    try {
      const { data: latestZine } = await supabase
        .from('zines')
        .select('id')
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (!latestZine) throw new Error('投稿先のZINEが見つかりません');

      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `uploads/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('zine-media')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('zine-media')
        .getPublicUrl(filePath);

      const mediaType = detectMediaType(file.name);

      const { error: insertError } = await supabase.from('posts').insert([
        {
          zine_id: latestZine.id,
          title,
          author_name: authorName,
          caption,
          media_type: mediaType,
          media_url: publicUrl,
        },
      ]);

      if (insertError) throw insertError;

      router.push(`/zine/${latestZine.id}`);
      router.refresh();
    } catch (err: any) {
      alert(`エラー: ${err.message || '投稿に失敗しました'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 p-6 flex flex-col items-center justify-center">
      <div className="max-w-md w-full">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 transition mb-6"
        >
          <ArrowLeft size={14} /> 戻る
        </Link>

        <div className="border border-zinc-800 rounded-xl p-6 bg-zinc-900/60 backdrop-blur">
          <h1 className="text-xl font-semibold mb-1">作品を寄稿する</h1>
          <p className="text-xs text-zinc-400 mb-6 font-mono">Tokyo / Week 50 に自動製本されます</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">作品ファイル</label>
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`relative flex flex-col items-center justify-center w-full min-h-[160px] border border-dashed rounded-lg transition overflow-hidden ${
                  isDragging
                    ? 'border-indigo-400 bg-indigo-500/10'
                    : 'border-zinc-700 bg-zinc-900/80 hover:border-zinc-500'
                }`}
              >
                {previewUrl ? (
                  <div className="relative w-full h-44 flex items-center justify-center bg-black/40">
                    <img src={previewUrl} alt="Preview" className="max-h-full object-contain p-2" />
                    <span className="absolute bottom-2 right-2 bg-black/70 text-[10px] px-2 py-0.5 rounded text-zinc-300">
                      変更するにはクリックまたは再投下
                    </span>
                  </div>
                ) : (
                  <div className="p-4 text-center">
                    <Upload size={24} className="mx-auto text-zinc-500 mb-2" />
                    <p className="text-xs text-zinc-300 font-medium mb-1">
                      ここにファイルをドラッグ＆投下
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      画像・動画・音楽・3D (.glb) またはクリックして選択
                    </p>
                  </div>
                )}
                <input
                  type="file"
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                />
              </div>
              {file && (
                <div className="flex items-center gap-1.5 mt-2 text-xs text-emerald-400">
                  <CheckCircle2 size={13} />
                  <span className="truncate">{file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)</span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">タイトル</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="作品タイトル"
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-zinc-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">作者名 / ニックネーム</label>
              <input
                type="text"
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Name"
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-zinc-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">キャプション / ボツ理由など</label>
              <textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="制作背景や断片的なメモ（任意）"
                rows={2}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-zinc-500 resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 bg-zinc-100 text-zinc-900 font-medium rounded-lg text-sm hover:bg-white transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  ZINEを製本中...
                </>
              ) : (
                'ZINEに追加する'
              )}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}