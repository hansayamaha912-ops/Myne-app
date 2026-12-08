'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '../../src/lib/supabase';
import { Upload, ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function SubmitPage() {
  const router = useRouter();
  const supabase = createClient();

  const [file, setFile] = useState<File | null>(null);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !title.trim() || !authorName.trim()) {
      alert('タイトル、作者名、ファイルは必須です');
      return;
    }

    setIsSubmitting(true);

    try {
      // 1. 最新のZINEのIDを取得
      const { data: latestZine } = await supabase
        .from('zines')
        .select('id')
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (!latestZine) throw new Error('投稿先のZINEが見つかりません');

      // 2. Supabase Storage へファイルをアップロード
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `uploads/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('zine-media')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // 3. 公開URLを取得
      const { data: { publicUrl } } = supabase.storage
        .from('zine-media')
        .getPublicUrl(filePath);

      // 4. posts テーブルにレコード登録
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

      router.push('/');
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
          <p className="text-xs text-zinc-400 mb-6 font-mono">Tokyo / Week 50 に追加されます</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">ファイル選択</label>
              <label className="flex flex-col items-center justify-center w-full h-32 border border-dashed border-zinc-700 rounded-lg cursor-pointer hover:border-zinc-500 bg-zinc-900 transition">
                <Upload size={20} className="text-zinc-500 mb-2" />
                <span className="text-xs text-zinc-400 text-center px-4 truncate max-w-full">
                  {file ? file.name : '画像・動画・音楽・3D (.glb) を選択'}
                </span>
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">タイトル</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="作品のタイトル"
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
              <label className="block text-xs font-medium text-zinc-400 mb-1">ひとこと / キャプション</label>
              <textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="制作意図やボツ理由など（任意）"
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
                  アップロード中...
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