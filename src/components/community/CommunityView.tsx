import React, { useEffect, useRef, useState } from 'react';
import {
  Heart,
  MessageSquare,
  Share2,
  Send,
  Award,
  Droplet,
  PlusCircle,
  Image as ImageIcon,
  Sparkles,
  X,
  Trash2,
  Loader2,
} from 'lucide-react';
import { AuthUser, CommunityPost, Donor } from '../../types';
import { uploadMediaFile } from '../../utils/uploadImage';

interface CommunityViewProps {
  posts: CommunityPost[];
  currentDonor: Donor | null;
  authUser: AuthUser | null;
  onLikePost: (postId: string) => void;
  onAddComment: (postId: string, text: string) => void;
  onCreatePost: (post: Omit<CommunityPost, 'id' | 'likesCount' | 'comments' | 'timestamp'>) => void;
  onDeletePost?: (postId: string) => void;
  onRequireAuth: () => void;
  onNotify?: (message: string) => void;
}

export const CommunityView: React.FC<CommunityViewProps> = ({
  posts,
  currentDonor,
  authUser,
  onLikePost,
  onAddComment,
  onCreatePost,
  onDeletePost,
  onRequireAuth,
  onNotify,
}) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [postType, setPostType] = useState<'story' | 'achievement' | 'certificate' | 'general'>('story');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [activeCommentsPostId, setActiveCommentsPostId] = useState<string | null>(null);
  const [confirmDeletePostId, setConfirmDeletePostId] = useState<string | null>(null);
  const [justLikedId, setJustLikedId] = useState<string | null>(null);
  const likeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (likeTimerRef.current) window.clearTimeout(likeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!showCreateModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowCreateModal(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showCreateModal]);

  const triggerLike = (postId: string) => {
    setJustLikedId(postId);
    if (likeTimerRef.current) window.clearTimeout(likeTimerRef.current);
    likeTimerRef.current = window.setTimeout(() => setJustLikedId(null), 380);
    onLikePost(postId);
  };

  const isStaff = authUser?.role === 'admin' || authUser?.role === 'super_admin';

  const handleOpenDonationDraft = () => {
    if (!authUser || !currentDonor) {
      onRequireAuth();
      return;
    }
    setPostType('story');
    setContent(
      `Completed ${currentDonor.donationCount} verified blood donation(s) with Sondhani SZMC! Every drop creates a story. Honored to support our patients in Bogura.`
    );
    setShowCreateModal(true);
  };

  const handleOpenGeneralPost = () => {
    if (!authUser || !currentDonor) {
      onRequireAuth();
      return;
    }
    setPostType('general');
    setContent('');
    setShowCreateModal(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authUser || !currentDonor) {
      onRequireAuth();
      return;
    }
    if (!content.trim()) return;

    onCreatePost({
      authorId: currentDonor.id,
      authorName: currentDonor.fullName,
      authorBatch: currentDonor.batch,
      authorBloodGroup: currentDonor.bloodGroup,
      authorAvatar: currentDonor.avatarUrl,
      postType,
      content: content.trim(),
      imageUrl: imageUrl.trim() || undefined,
      donationNumber: postType === 'story' ? currentDonor.donationCount : undefined,
      achievementTitle:
        postType === 'achievement' && currentDonor.achievements.length > 0
          ? currentDonor.achievements[currentDonor.achievements.length - 1].name
          : undefined,
    });

    setContent('');
    setImageUrl('');
    setUploadError(null);
    setShowCreateModal(false);
  };

  const handleCommentSubmit = (postId: string) => {
    if (!authUser || !currentDonor) {
      onRequireAuth();
      return;
    }
    const text = commentInputs[postId];
    if (!text || !text.trim()) return;
    onAddComment(postId, text.trim());
    setCommentInputs({ ...commentInputs, [postId]: '' });
  };

  return (
    <div className="py-8 sm:py-12 max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-red-400 uppercase tracking-wider mb-1">
            <Sparkles className="w-4 h-4" />
            <span>SZMC Donor Stories &amp; Voices</span>
          </div>
          <h1 className="text-3xl font-black text-white">Sondhani Community</h1>
          <p className="text-xs text-neutral-400 mt-1">
            Real stories, achievement announcements, and donor reflections from Shaheed Ziaur Rahman Medical College.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleOpenDonationDraft}
            className="btn-tactile px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-lg shadow-red-700/30 flex items-center gap-1.5"
          >
            <Droplet className="w-3.5 h-3.5 fill-white" />
            <span>Share Donation Story</span>
          </button>
          <button
            onClick={handleOpenGeneralPost}
            className="btn-tactile p-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white border border-white/10"
            title="Create Post"
            aria-label="Create Post"
          >
            <PlusCircle className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="space-y-5">
        {posts.map((post) => {
          const canDelete = Boolean(
            onDeletePost && authUser && (post.authorId === authUser.donorId || isStaff)
          );
          return (
            <div
              key={post.id}
              className="rounded-3xl bg-neutral-900/60 border border-white/10 p-5 sm:p-6 backdrop-blur-md shadow-xl"
            >
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <img
                    src={post.authorAvatar}
                    alt={post.authorName}
                    className="w-11 h-11 rounded-xl object-cover ring-1 ring-white/20"
                  />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-bold text-sm text-white">{post.authorName}</h3>
                      <span className="px-2 py-0.5 rounded-full bg-red-950/80 border border-red-800/40 text-red-400 font-bold text-[10px]">
                        {post.authorBloodGroup}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-neutral-400 mt-0.5">
                      <span>{post.authorBatch}</span>
                      <span>•</span>
                      <span>{post.timestamp}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {post.postType === 'achievement' && (
                    <div className="px-2.5 py-1 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-bold flex items-center gap-1">
                      <Award className="w-3.5 h-3.5" />
                      <span>{post.achievementTitle || 'MILESTONE'}</span>
                    </div>
                  )}
                  {canDelete &&
                    (confirmDeletePostId === post.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            onDeletePost?.(post.id);
                            setConfirmDeletePostId(null);
                          }}
                          className="px-2 py-1 rounded-lg bg-red-600 text-white text-[11px] font-bold"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => setConfirmDeletePostId(null)}
                          className="px-2 py-1 rounded-lg bg-neutral-800 text-neutral-300 text-[11px]"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setConfirmDeletePostId(post.id)}
                        className="p-1.5 rounded-lg text-neutral-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                        title="Delete post"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    ))}
                </div>
              </div>

              <p className="text-xs sm:text-sm text-neutral-200 leading-relaxed whitespace-pre-line mb-4">
                {post.content}
              </p>

              {post.imageUrl && (
                <div className="mb-4 rounded-2xl overflow-hidden border border-white/10 bg-neutral-950">
                  <img
                    src={post.imageUrl}
                    alt={`${post.authorName} post attachment`}
                    className="w-full max-h-96 object-cover"
                    loading="lazy"
                  />
                </div>
              )}

              {post.donationNumber && post.donationNumber > 0 && (
                <div className="mb-4 p-4 rounded-2xl bg-gradient-to-r from-red-950/50 via-neutral-950 to-neutral-900 border border-red-500/30 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-red-600 text-white flex items-center justify-center font-black text-base shadow-lg shadow-red-700/40">
                      #{post.donationNumber}
                    </div>
                    <div>
                      <h4 className="font-bold text-xs sm:text-sm text-white">
                        Verified Blood Donation Completed
                      </h4>
                      <p className="text-[11px] text-neutral-400">
                        Sondhani SZMC Transfusion Medicine Registry
                      </p>
                    </div>
                  </div>
                  <Droplet className="w-8 h-8 text-red-500/40 fill-red-500/20" />
                </div>
              )}

              <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs text-neutral-400">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => triggerLike(post.id)}
                    className={`btn-tactile flex items-center gap-1.5 transition-colors tabular-nums ${
                      post.hasLiked ? 'text-red-500 font-bold' : 'hover:text-white'
                    }`}
                  >
                    <Heart
                      className={`w-4 h-4 ${post.hasLiked ? 'fill-red-500' : ''} ${
                        justLikedId === post.id ? 'animate-heart-pop' : ''
                      }`}
                    />
                    <span>{post.likesCount} Likes</span>
                  </button>

                  <button
                    onClick={() =>
                      setActiveCommentsPostId(activeCommentsPostId === post.id ? null : post.id)
                    }
                    className="btn-tactile flex items-center gap-1.5 hover:text-white transition-colors tabular-nums"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>{post.comments.length} Comments</span>
                  </button>
                </div>

                <button
                  onClick={async () => {
                    const shareUrl = `${window.location.origin}/?tab=community`;
                    try {
                      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
                      await navigator.clipboard.writeText(shareUrl);
                      onNotify?.('Community feed link copied to clipboard.');
                    } catch {
                      onNotify?.('Clipboard access is blocked in this browser.');
                    }
                  }}
                  className="btn-tactile hover:text-white transition-colors flex items-center gap-1"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share</span>
                </button>
              </div>

              {(activeCommentsPostId === post.id || post.comments.length > 0) && (
                <div className="mt-4 pt-4 border-t border-white/5 space-y-3 animate-fade-in">
                  {post.comments.map((comment) => (
                    <div key={comment.id} className="flex items-start gap-2.5 text-xs">
                      <img
                        src={comment.authorAvatar}
                        alt={comment.authorName}
                        className="w-7 h-7 rounded-lg object-cover ring-1 ring-white/10 shrink-0 mt-0.5"
                      />
                      <div className="p-2.5 rounded-xl bg-neutral-950/80 border border-white/5 flex-1">
                        <div className="flex items-center justify-between gap-2 mb-0.5">
                          <span className="font-bold text-white text-[11px]">{comment.authorName}</span>
                          <span className="text-[9px] text-neutral-500">{comment.timestamp}</span>
                        </div>
                        <p className="text-neutral-300 text-xs">{comment.content}</p>
                      </div>
                    </div>
                  ))}

                  <div className="flex items-center gap-2 pt-2">
                    <input
                      type="text"
                      value={commentInputs[post.id] || ''}
                      onChange={(e) =>
                        setCommentInputs({ ...commentInputs, [post.id]: e.target.value })
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleCommentSubmit(post.id);
                      }}
                      placeholder={
                        authUser
                          ? 'Write an encouraging comment...'
                          : 'Sign in to write a comment...'
                      }
                      className="flex-1 px-3 py-2 rounded-xl bg-neutral-950 border border-white/10 text-white text-xs focus:outline-none focus:border-red-500"
                    />
                    <button
                      onClick={() => handleCommentSubmit(post.id)}
                      className="p-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs transition-colors"
                      aria-label="Send comment"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {showCreateModal && currentDonor && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowCreateModal(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
        >
          <div className="relative w-full max-w-lg rounded-3xl bg-[#0E121B] border border-white/15 p-6 sm:p-8 shadow-2xl space-y-4 animate-scale-up">
            <button
              onClick={() => setShowCreateModal(false)}
              className="btn-tactile absolute top-5 right-5 p-2 rounded-xl text-neutral-400 hover:text-white"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold text-white">Share With Sondhani Community</h3>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setPostType('story')}
                className={`py-2 rounded-xl text-xs font-bold transition-all ${
                  postType === 'story'
                    ? 'bg-red-600 text-white'
                    : 'bg-neutral-900 text-neutral-400 border border-white/10'
                }`}
              >
                Donation Story
              </button>
              <button
                type="button"
                onClick={() => setPostType('achievement')}
                className={`py-2 rounded-xl text-xs font-bold transition-all ${
                  postType === 'achievement'
                    ? 'bg-amber-600 text-white'
                    : 'bg-neutral-900 text-neutral-400 border border-white/10'
                }`}
              >
                Achievement
              </button>
              <button
                type="button"
                onClick={() => setPostType('general')}
                className={`py-2 rounded-xl text-xs font-bold transition-all ${
                  postType === 'general'
                    ? 'bg-purple-600 text-white'
                    : 'bg-neutral-900 text-neutral-400 border border-white/10'
                }`}
              >
                General Post
              </button>
            </div>

            <textarea
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="What would you like to share with SZMC doctors and fellow donors?"
              className="w-full p-3.5 rounded-xl bg-neutral-950 border border-white/10 text-white text-xs focus:outline-none focus:border-red-500"
            />

            {imageUrl && (
              <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-neutral-950">
                <img src={imageUrl} alt="Upload preview" className="w-full max-h-48 object-cover" />
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/70 text-white hover:bg-red-600 transition-colors"
                  aria-label="Remove attached photo"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {uploadError && (
              <p className="text-xs text-red-400">{uploadError}</p>
            )}

            <div className="flex items-center justify-between pt-2">
              <label className="cursor-pointer inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-300 text-xs font-semibold transition-colors">
                {uploadingImage ? (
                  <Loader2 className="w-4 h-4 animate-spin text-red-400" />
                ) : (
                  <ImageIcon className="w-4 h-4 text-red-400" />
                )}
                <span>{uploadingImage ? 'Uploading...' : imageUrl ? 'Replace Photo' : 'Attach Photo'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  disabled={uploadingImage}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (!file) return;
                    setUploadError(null);
                    setUploadingImage(true);
                    try {
                      const uploaded = await uploadMediaFile(file, 'community');
                      setImageUrl(uploaded.url);
                    } catch (err: any) {
                      setUploadError(err?.message || 'Unable to upload photo.');
                    } finally {
                      setUploadingImage(false);
                    }
                  }}
                />
              </label>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="btn-tactile px-4 py-2 rounded-xl bg-neutral-800 text-white text-xs"
                >
                  Cancel
                </button>
                <button
                  onClick={handleFormSubmit}
                  disabled={!content.trim() || uploadingImage}
                  className="btn-tactile px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold shadow-md shadow-red-700/30"
                >
                  Publish Post
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
