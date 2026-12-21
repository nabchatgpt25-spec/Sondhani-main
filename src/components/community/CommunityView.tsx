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
import { DonorAvatar } from '../common/DonorAvatar';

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
  accessToken?: string | null;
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
  accessToken,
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
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2DDD5] dark:border-[#232B33] pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#761D32] dark:text-[#F4A5B5] uppercase tracking-wider mb-1">
            <Sparkles className="w-4 h-4" />
            <span>SZMC Donor Stories &amp; Voices</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#202A29] dark:text-[#F4F2ED]">
            Sondhani Community
          </h1>
          <p className="text-xs sm:text-sm text-[#525E5C] dark:text-[#9BA6A3] mt-1">
            Real stories, achievement announcements, and donor reflections from Shaheed Ziaur Rahman Medical College.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleOpenDonationDraft}
            className="btn-tactile px-4 py-2.5 rounded-xl bg-[#761D32] hover:bg-[#5E1628] text-white font-semibold text-xs shadow-sm flex items-center gap-1.5"
          >
            <Droplet className="w-3.5 h-3.5 fill-white" />
            <span>Share Donation Story</span>
          </button>
          <button
            onClick={handleOpenGeneralPost}
            className="btn-tactile p-2.5 rounded-xl bg-[#FFFFFF] dark:bg-[#12171E] hover:bg-[#EFECE5] dark:hover:bg-[#192029] text-[#202A29] dark:text-[#F4F2ED] border border-[#E2DDD5] dark:border-[#232B33]"
            title="Create Post"
            aria-label="Create Post"
          >
            <PlusCircle className="w-4 h-4" />
          </button>
        </div>
      </div>

      {posts.length === 0 ? (
        <div className="rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] p-12 text-center space-y-2.5">
          <Sparkles className="w-8 h-8 text-[#761D32] dark:text-[#F4A5B5] mx-auto" />
          <h2 className="text-base font-semibold text-[#202A29] dark:text-[#F4F2ED]">
            No Community Stories Published Yet
          </h2>
          <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3] max-w-md mx-auto">
            Be the first SZMC donor to share a blood donation journey or milestone reflection with the campus community.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {posts.map((post) => {
            const canDelete = Boolean(
              onDeletePost && authUser && (post.authorId === authUser.donorId || isStaff)
            );
            return (
              <article
                key={post.id}
                className="rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] p-5 sm:p-6 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <DonorAvatar
                      src={post.authorAvatar}
                      name={post.authorName}
                      className="w-11 h-11 rounded-xl shrink-0"
                    />
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-sm text-[#202A29] dark:text-[#F4F2ED]">
                          {post.authorName}
                        </h3>
                        <span className="font-mono px-2 py-0.5 rounded-md bg-[#761D32]/10 dark:bg-[#761D32]/30 border border-[#761D32]/20 text-[#761D32] dark:text-[#F4A5B5] font-bold text-[10px]">
                          {post.authorBloodGroup}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-[#525E5C] dark:text-[#9BA6A3] mt-0.5">
                        <span>{post.authorBatch}</span>
                        <span>•</span>
                        <span>{post.timestamp}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {post.postType === 'achievement' && (
                      <div className="px-2.5 py-1 rounded-md bg-[#FEF7E6] dark:bg-amber-950/40 border border-[#E5C98B] dark:border-amber-700/40 text-[#92621A] dark:text-amber-300 text-[11px] font-semibold flex items-center gap-1">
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
                            className="px-2.5 py-1 rounded-lg bg-[#B92F45] text-white text-[11px] font-semibold"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => setConfirmDeletePostId(null)}
                            className="px-2.5 py-1 rounded-lg bg-[#EFECE5] dark:bg-[#192029] text-[#202A29] dark:text-[#F4F2ED] text-[11px]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmDeletePostId(post.id)}
                          className="p-1.5 rounded-lg text-[#525E5C] dark:text-[#9BA6A3] hover:text-[#B92F45] hover:bg-[#B92F45]/10 transition-colors"
                          title="Delete post"
                          aria-label="Delete post"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      ))}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-[#202A29] dark:text-[#E2E6E4] leading-relaxed whitespace-pre-line mb-4">
                  {post.content}
                </p>

                {post.imageUrl && (
                  <div className="mb-4 rounded-xl overflow-hidden border border-[#E2DDD5] dark:border-[#232B33] bg-[#F7F5F1] dark:bg-[#0B0E11]">
                    <img
                      src={post.imageUrl}
                      alt={`${post.authorName} post attachment`}
                      className="w-full max-h-96 object-cover"
                      loading="lazy"
                    />
                  </div>
                )}

                {post.donationNumber && post.donationNumber > 0 && (
                  <div className="mb-4 p-4 rounded-xl bg-[#F7F5F1] dark:bg-[#0B0E11] border border-[#761D32]/25 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-[#761D32] text-white flex items-center justify-center font-mono font-bold text-sm tabular-nums shrink-0">
                        #{post.donationNumber}
                      </div>
                      <div>
                        <h4 className="font-semibold text-xs sm:text-sm text-[#202A29] dark:text-[#F4F2ED]">
                          Verified Blood Donation Completed
                        </h4>
                        <p className="text-[11px] text-[#525E5C] dark:text-[#9BA6A3]">
                          Sondhani SZMC Transfusion Medicine Registry
                        </p>
                      </div>
                    </div>
                    <Droplet className="w-6 h-6 text-[#761D32]/40 dark:text-[#F4A5B5]/40 fill-[#761D32]/15 shrink-0" />
                  </div>
                )}

                <div className="pt-4 border-t border-[#E2DDD5] dark:border-[#232B33] flex items-center justify-between text-xs text-[#525E5C] dark:text-[#9BA6A3]">
                  <div className="flex items-center gap-5">
                    <button
                      onClick={() => triggerLike(post.id)}
                      className={`btn-tactile flex items-center gap-1.5 transition-colors tabular-nums ${
                        post.hasLiked
                          ? 'text-[#B92F45] font-semibold'
                          : 'hover:text-[#202A29] dark:hover:text-[#F4F2ED]'
                      }`}
                    >
                      <Heart
                        className={`w-4 h-4 ${post.hasLiked ? 'fill-[#B92F45]' : ''} ${
                          justLikedId === post.id ? 'animate-heart-pop' : ''
                        }`}
                      />
                      <span>{post.likesCount} Likes</span>
                    </button>

                    <button
                      onClick={() =>
                        setActiveCommentsPostId(activeCommentsPostId === post.id ? null : post.id)
                      }
                      className="btn-tactile flex items-center gap-1.5 hover:text-[#202A29] dark:hover:text-[#F4F2ED] transition-colors tabular-nums"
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
                    className="btn-tactile hover:text-[#202A29] dark:hover:text-[#F4F2ED] transition-colors flex items-center gap-1"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share</span>
                  </button>
                </div>

                {(activeCommentsPostId === post.id || post.comments.length > 0) && (
                  <div className="mt-4 pt-4 border-t border-[#E2DDD5] dark:border-[#232B33] space-y-3 animate-fade-in">
                    {post.comments.map((comment) => (
                      <div key={comment.id} className="flex items-start gap-2.5 text-xs">
                        <DonorAvatar
                          src={comment.authorAvatar}
                          name={comment.authorName}
                          className="w-7 h-7 rounded-lg text-[10px] shrink-0 mt-0.5"
                        />
                        <div className="p-2.5 rounded-xl bg-[#F7F5F1] dark:bg-[#0B0E11] border border-[#E2DDD5] dark:border-[#232B33] flex-1">
                          <div className="flex items-center justify-between gap-2 mb-0.5">
                            <span className="font-semibold text-[#202A29] dark:text-[#F4F2ED] text-[11px]">
                              {comment.authorName}
                            </span>
                            <span className="text-[10px] text-[#525E5C] dark:text-[#9BA6A3]">
                              {comment.timestamp}
                            </span>
                          </div>
                          <p className="text-[#202A29] dark:text-[#D9DEDB] text-xs">{comment.content}</p>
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
                        className="flex-1 px-3 py-2 rounded-xl bg-[#F7F5F1] dark:bg-[#0B0E11] border border-[#E2DDD5] dark:border-[#232B33] text-[#202A29] dark:text-[#F4F2ED] placeholder:text-[#525E5C]/70 text-xs focus:outline-none focus:border-[#761D32]"
                      />
                      <button
                        onClick={() => handleCommentSubmit(post.id)}
                        className="p-2.5 rounded-xl bg-[#761D32] hover:bg-[#5E1628] text-white text-xs transition-colors"
                        aria-label="Send comment"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {showCreateModal && currentDonor && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowCreateModal(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="Share With Sondhani Community"
        >
          <div className="relative w-full max-w-lg rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] p-6 sm:p-8 shadow-2xl space-y-4 animate-scale-up">
            <button
              onClick={() => setShowCreateModal(false)}
              className="btn-tactile absolute top-5 right-5 p-2 rounded-xl text-[#525E5C] dark:text-[#9BA6A3] hover:text-[#202A29] dark:hover:text-[#F4F2ED] hover:bg-[#EFECE5] dark:hover:bg-[#192029]"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-display text-xl font-semibold text-[#202A29] dark:text-[#F4F2ED]">
              Share With Sondhani Community
            </h3>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setPostType('story')}
                className={`py-2 rounded-xl text-xs font-semibold transition-all ${
                  postType === 'story'
                    ? 'bg-[#761D32] text-white'
                    : 'bg-[#F7F5F1] dark:bg-[#0B0E11] text-[#525E5C] dark:text-[#9BA6A3] border border-[#E2DDD5] dark:border-[#232B33]'
                }`}
              >
                Donation Story
              </button>
              <button
                type="button"
                onClick={() => setPostType('achievement')}
                className={`py-2 rounded-xl text-xs font-semibold transition-all ${
                  postType === 'achievement'
                    ? 'bg-[#92621A] text-white'
                    : 'bg-[#F7F5F1] dark:bg-[#0B0E11] text-[#525E5C] dark:text-[#9BA6A3] border border-[#E2DDD5] dark:border-[#232B33]'
                }`}
              >
                Achievement
              </button>
              <button
                type="button"
                onClick={() => setPostType('general')}
                className={`py-2 rounded-xl text-xs font-semibold transition-all ${
                  postType === 'general'
                    ? 'bg-[#234036] text-white'
                    : 'bg-[#F7F5F1] dark:bg-[#0B0E11] text-[#525E5C] dark:text-[#9BA6A3] border border-[#E2DDD5] dark:border-[#232B33]'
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
              className="w-full p-3.5 rounded-xl bg-[#F7F5F1] dark:bg-[#0B0E11] border border-[#E2DDD5] dark:border-[#232B33] text-[#202A29] dark:text-[#F4F2ED] placeholder:text-[#525E5C]/70 text-xs focus:outline-none focus:border-[#761D32]"
            />

            {imageUrl && (
              <div className="relative rounded-xl overflow-hidden border border-[#E2DDD5] dark:border-[#232B33] bg-[#F7F5F1] dark:bg-[#0B0E11]">
                <img src={imageUrl} alt="Upload preview" className="w-full max-h-48 object-cover" />
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className="absolute top-2 right-2 p-1.5 rounded-lg bg-[#202A29]/85 text-white hover:bg-[#B92F45] transition-colors"
                  aria-label="Remove attached photo"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {uploadError && (
              <p className="text-xs text-[#B92F45] dark:text-[#F4A5B5]">{uploadError}</p>
            )}

            <div className="flex items-center justify-between pt-2">
              <label className="cursor-pointer inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#F7F5F1] dark:bg-[#0B0E11] hover:bg-[#EFECE5] dark:hover:bg-[#192029] border border-[#E2DDD5] dark:border-[#232B33] text-[#202A29] dark:text-[#F4F2ED] text-xs font-semibold transition-colors">
                {uploadingImage ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#761D32]" />
                ) : (
                  <ImageIcon className="w-4 h-4 text-[#761D32] dark:text-[#F4A5B5]" />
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
                      const uploaded = await uploadMediaFile(file, 'community', accessToken);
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
                  className="btn-tactile px-4 py-2 rounded-xl bg-[#EFECE5] dark:bg-[#192029] text-[#202A29] dark:text-[#F4F2ED] text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleFormSubmit}
                  disabled={!content.trim() || uploadingImage}
                  className="btn-tactile px-5 py-2 rounded-xl bg-[#761D32] hover:bg-[#5E1628] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold"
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
