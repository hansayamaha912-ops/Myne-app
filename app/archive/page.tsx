'use client';

import { useEffect, useState, useRef } from 'react';
import { createClient } from '../../src/lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import {
  ArrowLeft,
  Star,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  Loader2,
  Check,
  X,
  Image as ImageIcon,
  ExternalLink,
  Mail,
  Clock,
  Sparkles,
} from 'lucide-react';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export default function MyArchivePage() {
  const supabase = createClient();
  const [clientId, setClientId] = useState<string>('');
  const [nowMs, setNowMs] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<'posts' | 'starred'>('posts');

  const [myPosts, setMyPosts] = useState<any[]>([]);
  const [starredPosts, setStarredPosts] = useState<any[]>([]);
  const [starCounts, setStarCounts] = useState<{ [postId: string]: number }>({});
  const [loading, setLoading] = useState(true);

  const [isDigestOpen, setIsDigestOpen] = useState(false);

  // 編集モーダル用ステート
  const [editingPost, setEditingPost] = useState<any | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editAuthor, setEditAuthor] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editCaption, setEditCaption] = useState('');
  const [newCoverFile, setNewCoverFile] = useState<File | null>(null);
  const [newCoverPreview, setNewCoverPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const coverInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const currentNow = Date.now();
    setNowMs(currentNow);

    let storedId = localStorage.getItem('zine_client_id');
    if (!storedId) {
      storedId = 'client_' + Math.random().toString(36).substring(2) + currentNow.toString(36);
      localStorage.setItem('zine_client_id', storedId);
    }
    setClientId(storedId);
    fetchArchiveData(storedId, currentNow);
  }, []);

  const fetchArchiveData = async (cid: string, currentTimeMs: number) => {
    setLoading(true);
    try {
      const { data: ownData } = await supabase
        .from('posts')
        .select('*, zines(title, issue_week, issue_year, volume)')
        .eq('client_id', cid)
        .order('created_at', { ascending: false });

      const postsList = ownData || [];
      setMyPosts(postsList);

      const maturedPostIds = postsList
        .filter((p) => currentTimeMs - new Date(p.created_at).getTime() >= SEVEN_DAYS_MS)
        .map((p) => p.id);

      if (maturedPostIds.length > 0) {
        const { data: likesForOwn } = await supabase
          .from('post_likes')
          .select('post_id')
          .in('post_id', maturedPostIds);

        const counts: { [postId: string]: number } = {};
        maturedPostIds.forEach((id) => (counts[id] = 0));
        (likesForOwn || []).forEach((row) => {
          counts[row.post_id] = (counts[row.post_id] || 0) + 1;
        });
        setStarCounts(counts);
      } else {
        setStarCounts({});
      }

      const { data: likesData } = await supabase
        .from('post_likes')
        .select('post_id')
        .eq('client_id', cid);

      if (likesData && likesData.length > 0) {
        const postIds = likesData.map((l) => l.post_id);
        const { data: starredData } = await supabase
          .from('posts')
          .select('*, zines(title, issue_week, issue_year, volume)')
          .in('id', postIds)
          .eq('is_hidden', false)
          .order('created_at', { ascending: false });

        setStarredPosts(starredData || []);
      } else {
        setStarredPosts([]);
      }
    } catch (err) {
      console.error('Archive fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const maturedPosts =
    nowMs > 0
      ? myPosts.filter((p) => nowMs - new Date(p.created_at).getTime() >= SEVEN_DAYS_MS)
      : [];
  const unreadDigestPosts = maturedPosts.filter((p) => !p.digest_read_at);
  const totalMaturedStars = maturedPosts.reduce(
    (sum, p) => sum + (starCounts[p.id] || 0),
    0
  );

  const handleOpenDigest = async () => {
    setIsDigestOpen(true);

    if (unreadDigestPosts.length > 0) {
      const unreadIds = unreadDigestPosts.map((p) => p.id);
      const readTimestamp = new Date().toISOString();

      setMyPosts((prev) =>
        prev.map((p) =>
          unreadIds.includes(p.id) ? { ...p, digest_read_at: readTimestamp } : p
        )
      );

      await supabase
        .from('posts')
        .update({ digest_read_at: readTimestamp })
        .in('id', unreadIds)
        .eq('client_id', clientId);
    }
  };

  const handleToggleVisibility = async (post: any) => {
    const nextHidden = !post.is_hidden;
    setMyPosts((prev) =>
      prev.map((p) => (p.id === post.id ? { ...p, is_hidden: nextHidden } : p))
    );

    const { error } = await supabase
      .from('posts')
      .update({ is_hidden: nextHidden })
      .eq('id', post.id)
      .eq('client_id', clientId);

    if (error) {
      alert('状態の更新に失敗しました');
      fetchArchiveData(clientId, Date.now());
    }
  };

  const handleDeletePost = async (post: any) => {
    if (!confirm(`「${post.title}」を完全に削除しますか？この操作は取り消せません。`)) return;

    setMyPosts((prev) => prev.filter((p) => p.id !== post.id));

    const { error } = await supabase
      .from('posts')
      .delete()
      .eq('id', post.id)
      .eq('client_id', clientId);

    if (error) {
      alert('削除に失敗しました');
      fetchArchiveData(clientId, Date.now());
    }
  };

  const openEditModal = (post: any) => {
    setEditingPost(post);
    setEditTitle(post.title);
    setEditAuthor(post.author_name || '');
    setEditLocation(post.location || '');
    setEditCaption(post.caption || '');
    setNewCoverFile(null);
    setNewCoverPreview(post.cover_url || null);
  };

  const handleCoverSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setNewCoverFile(file);
      setNewCoverPreview(URL.createObjectURL(file));
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost || !editTitle.trim()) return;
    setSaving(true);

    try {
      let updatedCoverUrl = editingPost.cover_url;

      if (editingPost.media_type === 'audio' && newCoverFile) {
        const ext = newCoverFile.name.split('.').pop() || 'jpg';
        const fileName = `cover_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${ext}`;
        const filePath = `contributions/${fileName}`;

        const { error: uploadErr } = await supabase.storage
          .from('zine-media')
          .upload(filePath, newCoverFile, { cacheControl: '3600', upsert: false });

        if (uploadErr) throw uploadErr;

        const { data: urlData } = supabase.storage
          .from('zine-media')
          .getPublicUrl(filePath);

        updatedCoverUrl = urlData.publicUrl;
      } else if (editingPost.media_type === 'audio' && newCoverPreview === null) {
        updatedCoverUrl = null;
      }

      const { error } = await supabase
        .from('posts')
        .update({
          title: editTitle.trim(),
          author_name: editAuthor.trim() || 'ANONYMOUS',
          location: editLocation.trim() ? editLocation.trim().toUpperCase() : null,
          caption: editCaption.trim() || null,
          cover_url: updatedCoverUrl,
        })
        .eq('id', editingPost.id)
        .eq('client_id', clientId);

      if (error) throw error;

      setEditingPost(null);
      fetchArchiveData(clientId, Date.now());
    } catch (err: any) {
      alert('更新に失敗しました: ' + (err.message || ''));
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#060608] text-zinc-100 flex flex-col justify-between p-6 md:p-12 relative selection:bg-zinc-800">
      <div className="max-w-4xl w-full mx-auto flex-1">
        <header className="flex items-center justify-between pb-8 border-b border-zinc-900/90">
          <Link
            href="/"
            className="text-xs font-mono tracking-widest text-zinc-400 hover:text-white transition flex items-center gap-1.5 py-1.5 px-3 rounded hover:bg-zinc-900"
          >
            <ArrowLeft size={14} /> SHELF
          </Link>
          <span className="text-[11px] font-mono tracking-widest text-zinc-500 uppercase">
            PERSONAL ARCHIVE
          </span>
        </header>

        {!loading && maturedPosts.length > 0 && (
          <div className="mt-8">
            {!isDigestOpen ? (
              <motion.button
                type="button"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={handleOpenDigest}
                className={`w-full text-left p-5 rounded-xl border transition flex items-center justify-between gap-4 cursor-pointer ${
                  unreadDigestPosts.length > 0
                    ? 'bg-gradient-to-r from-[#141310] to-[#0e0e12] border-amber-500/40 hover:border-amber-400/80 shadow-[0_8px_30px_rgba(245,158,11,0.08)]'
                    : 'bg-[#0c0c10] border-zinc-800/80 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center border ${
                      unreadDigestPosts.length > 0
                        ? 'bg-amber-400/10 border-amber-400/40 text-amber-300'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-400'
                    }`}
                  >
                    <Mail size={16} />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono tracking-widest text-zinc-200 uppercase">
                        1-WEEK STARRED DIGEST
                      </span>
                      {unreadDigestPosts.length > 0 && (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-400 text-zinc-950 font-semibold">
                          NEW ({unreadDigestPosts.length})
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-400 font-sans">
                      寄稿から1週間が経過した作品の、静かな反響のまとめが届いています
                    </p>
                  </div>
                </div>
                <span className="text-xs font-mono text-zinc-400 flex-shrink-0">
                  OPEN →
                </span>
              </motion.button>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 rounded-xl bg-[#0e0e12] border border-zinc-800 space-y-5"
              >
                <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
                  <div className="flex items-center gap-2 text-xs font-mono tracking-widest text-amber-400 uppercase">
                    <Sparkles size={13} />
                    <span>STARRED SUMMARY (7+ DAYS PASSED)</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsDigestOpen(false)}
                    className="text-xs font-mono text-zinc-500 hover:text-zinc-300 cursor-pointer"
                  >
                    CLOSE
                  </button>
                </div>

                <div className="flex items-baseline justify-between">
                  <p className="text-xs text-zinc-400">
                    1週間を経過した {maturedPosts.length} 作品に寄せられた累計 STARRED
                  </p>
                  <div className="flex items-center gap-1.5 font-mono text-lg text-zinc-100">
                    <Star size={15} className="text-amber-400 fill-amber-400" />
                    <span>{totalMaturedStars}</span>
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  {maturedPosts.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between py-2 px-3 rounded-lg bg-[#09090c] border border-zinc-900 text-xs"
                    >
                      <span className="text-zinc-200 truncate max-w-[70%]">{p.title}</span>
                      <span className="font-mono text-amber-400/90 flex items-center gap-1">
                        <Star size={11} className="fill-amber-400" />
                        {starCounts[p.id] || 0} STARRED
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        )}

        <div className="mt-8 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-light tracking-wide text-zinc-100">個人の保管庫</h1>
            <p className="text-xs text-zinc-500 font-mono">
              自分の断片の管理と、自分の感性だけで選んだ作品の記録
            </p>
          </div>

          <div className="flex bg-[#0d0d11] p-1 rounded-lg border border-zinc-800/90 font-mono text-xs self-start">
            <button
              type="button"
              onClick={() => setActiveTab('posts')}
              className={`px-4 py-1.5 rounded-md transition cursor-pointer ${
                activeTab === 'posts'
                  ? 'bg-zinc-100 text-zinc-950 font-semibold'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              MY WORKS ({myPosts.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('starred')}
              className={`px-4 py-1.5 rounded-md transition flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'starred'
                  ? 'bg-zinc-100 text-zinc-950 font-semibold'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Star size={11} className={activeTab === 'starred' ? 'fill-zinc-950' : ''} />
              STARRED ({starredPosts.length})
            </button>
          </div>
        </div>

        {loading ? (
          <div className="h-64 flex items-center justify-center text-zinc-600">
            <Loader2 size={20} className="animate-spin" />
          </div>
        ) : activeTab === 'posts' ? (
          myPosts.length === 0 ? (
            <div className="h-60 border border-dashed border-zinc-900 rounded-xl flex flex-col items-center justify-center text-zinc-600 font-mono text-xs space-y-3">
              <p>この端末から寄稿された作品はまだありません</p>
              <Link href="/submit" className="text-zinc-400 underline underline-offset-4 hover:text-white">
                最初の断片を寄稿する
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {myPosts.map((post) => {
                const elapsedMs = nowMs > 0 ? nowMs - new Date(post.created_at).getTime() : 0;
                const isMatured = elapsedMs >= SEVEN_DAYS_MS;
                const remainingDays = Math.max(
                  1,
                  Math.ceil((SEVEN_DAYS_MS - elapsedMs) / (24 * 60 * 60 * 1000))
                );

                return (
                  <div
                    key={post.id}
                    className={`p-4 rounded-xl border transition flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      post.is_hidden
                        ? 'bg-[#09090b] border-zinc-900 opacity-60'
                        : 'bg-[#0d0d11] border-zinc-800/90'
                    }`}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-16 h-16 rounded-lg bg-white flex-shrink-0 overflow-hidden flex items-center justify-center border border-zinc-800">
                        {post.media_type === 'image' ? (
                          <img src={post.media_url} alt="" className="w-full h-full object-cover" />
                        ) : post.media_type === 'audio' && post.cover_url ? (
                          <img src={post.cover_url} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-[9px] font-mono font-bold text-zinc-900 uppercase">
                            {post.media_type === 'model_3d' ? '3D' : post.media_type}
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 uppercase">
                            {post.media_type}
                          </span>
                          {post.location && (
                            <span className="text-[10px] font-mono text-zinc-400">
                              {post.location}
                            </span>
                          )}
                          {post.is_hidden && (
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-950/60 text-amber-400 border border-amber-800/50">
                              HIDDEN
                            </span>
                          )}
                          {nowMs > 0 && (
                            isMatured ? (
                              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-400/10 text-amber-300 border border-amber-400/30 flex items-center gap-1">
                                <Star size={9} className="fill-amber-300" />
                                {starCounts[post.id] || 0} STARRED
                              </span>
                            ) : (
                              <span className="text-[10px] font-mono text-zinc-500 flex items-center gap-1">
                                <Clock size={10} /> まとめ通知まであと{remainingDays}日
                              </span>
                            )
                          )}
                        </div>
                        <h3 className="text-sm font-medium text-zinc-100 truncate">{post.title}</h3>
                        {post.caption && (
                          <p className="text-xs text-zinc-500 truncate">{post.caption}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center flex-shrink-0 font-mono text-xs">
                      <Link
                        href={`/zine/${post.zine_id}`}
                        className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition"
                        title="掲載ページを見る"
                      >
                        <ExternalLink size={14} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => openEditModal(post)}
                        className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-700 transition flex items-center gap-1.5 cursor-pointer"
                      >
                        <Edit3 size={13} /> 編集
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleVisibility(post)}
                        className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition cursor-pointer"
                        title={post.is_hidden ? '公開に戻す' : '非表示にする'}
                      >
                        {post.is_hidden ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePost(post)}
                        className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-500 hover:text-red-400 hover:border-red-900/60 transition cursor-pointer"
                        title="完全に削除"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : starredPosts.length === 0 ? (
          <div className="h-60 border border-dashed border-zinc-900 rounded-xl flex flex-col items-center justify-center text-zinc-600 font-mono text-xs space-y-2">
            <Star size={20} className="opacity-30" />
            <p>STARRED に登録した作品はまだありません</p>
            <p className="text-[10px] text-zinc-700">ZINEの作品をダブルタップすると記録されます</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {starredPosts.map((post) => (
              <Link
                key={post.id}
                href={`/zine/${post.zine_id}`}
                className="group block rounded-xl bg-[#0d0d11] border border-zinc-800/90 p-4 hover:border-zinc-600 transition space-y-3"
              >
                <div className="aspect-square w-full rounded-lg bg-white overflow-hidden flex items-center justify-center p-2">
                  {post.media_type === 'image' ? (
                    <img src={post.media_url} alt="" className="max-h-full max-w-full object-contain" />
                  ) : post.media_type === 'audio' && post.cover_url ? (
                    <img src={post.cover_url} alt="" className="w-full h-full object-cover rounded" />
                  ) : (
                    <span className="text-xs font-mono font-semibold text-zinc-900 uppercase">
                      {post.media_type === 'model_3d' ? '3D MODEL' : post.media_type}
                    </span>
                  )}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-mono text-amber-400">
                    <span className="flex items-center gap-1">
                      <Star size={10} className="fill-amber-400" /> STARRED
                    </span>
                    <span className="text-zinc-500">{post.author_name}</span>
                  </div>
                  <h3 className="text-sm font-medium text-zinc-100 truncate group-hover:text-white">
                    {post.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* 編集モーダル */}
      <AnimatePresence>
        {editingPost && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.form
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onSubmit={handleSaveEdit}
              className="w-full max-w-md bg-[#111115] border border-zinc-800 rounded-xl p-6 space-y-5 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <span className="text-xs font-mono tracking-widest text-zinc-300 uppercase">
                  EDIT FRAGMENT
                </span>
                <button
                  type="button"
                  onClick={() => setEditingPost(null)}
                  className="text-zinc-500 hover:text-white cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-mono text-zinc-400 uppercase">TITLE</label>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    required
                    className="w-full bg-[#09090c] border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:border-zinc-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-mono text-zinc-400 uppercase">CONTRIBUTOR</label>
                    <input
                      type="text"
                      value={editAuthor}
                      onChange={(e) => setEditAuthor(e.target.value)}
                      className="w-full bg-[#09090c] border border-zinc-800 rounded-lg px-3 py-2 text-xs font-mono text-zinc-100 focus:outline-none focus:border-zinc-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-mono text-zinc-400 uppercase">LOCATION</label>
                    <input
                      type="text"
                      value={editLocation}
                      onChange={(e) => setEditLocation(e.target.value)}
                      placeholder="TOKYO, AICHI..."
                      className="w-full bg-[#09090c] border border-zinc-800 rounded-lg px-3 py-2 text-xs font-mono text-zinc-100 focus:outline-none focus:border-zinc-500"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-mono text-zinc-400 uppercase">CAPTION</label>
                  <textarea
                    value={editCaption}
                    onChange={(e) => setEditCaption(e.target.value)}
                    rows={3}
                    className="w-full bg-[#09090c] border border-zinc-800 rounded-lg p-3 text-xs text-zinc-100 focus:outline-none focus:border-zinc-500 resize-none"
                  />
                </div>

                {editingPost.media_type === 'audio' && (
                  <div className="space-y-2 pt-1">
                    <label className="text-[11px] font-mono text-zinc-400 uppercase block">
                      JACKET COVER ART / ジャケ写の変更
                    </label>
                    <input
                      ref={coverInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleCoverSelect}
                      className="hidden"
                    />
                    <div className="flex items-center gap-3">
                      {newCoverPreview ? (
                        <div className="relative w-16 h-16 rounded border border-zinc-700 overflow-hidden bg-black">
                          <img src={newCoverPreview} alt="" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => {
                              setNewCoverFile(null);
                              setNewCoverPreview(null);
                            }}
                            className="absolute top-0.5 right-0.5 p-0.5 rounded-full bg-black/80 text-zinc-300 hover:text-white"
                          >
                            <X size={10} />
                          </button>
                        </div>
                      ) : (
                        <div className="w-16 h-16 rounded border border-dashed border-zinc-800 flex items-center justify-center text-[9px] font-mono text-zinc-600">
                          NO COVER
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => coverInputRef.current?.click()}
                        className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs font-mono text-zinc-300 hover:text-white transition flex items-center gap-1.5 cursor-pointer"
                      >
                        <ImageIcon size={13} /> 画像を選択
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingPost(null)}
                  className="px-4 py-2 rounded-lg text-xs font-mono text-zinc-400 hover:text-white cursor-pointer"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-lg bg-zinc-100 text-zinc-950 text-xs font-mono font-semibold hover:bg-white transition flex items-center gap-1.5 cursor-pointer"
                >
                  {saving ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />}
                  SAVE CHANGES
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="max-w-4xl w-full mx-auto pt-8 mt-12 border-t border-zinc-900/90 text-center text-[10px] font-mono text-zinc-600">
        MYNE PERSONAL ARCHIVE · 2026
      </footer>
    </main>
  );
}