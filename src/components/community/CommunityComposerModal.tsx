import React, { useMemo, useRef, useState } from 'react';
import { isExecutiveRole } from '../../utils/rolePermissions';
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  Globe,
  HandHeart,
  Heart,
  Image as ImageIcon,
  Loader2,
  Lock,
  Megaphone,
  MessageSquare,
  Pin,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import type { CommunityPostType, Donor, PostVisibility } from '../../types';
import { uploadMediaFile } from '../../utils/uploadImage';
import {
  COMPOSABLE_POST_TYPES,
  extractActiveMentionQuery,
  insertMentionIntoText,
  looksLikeBloodRequest,
} from './communityUtils';
import { useModalScrollLock } from '../../hooks/useModalScrollLock';

interface CommunityComposerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentDonor: Donor;
  donors: Donor[];
  initialPostType?: CommunityPostType;
  authToken?: string | null;
  onPublish: (payload: {
    postType: CommunityPostType;
    content: string;
    imageUrl?: string;
    visibility: PostVisibility;
    isPinned?: boolean;
  }) => Promise<boolean> | void;
  onGoToBloodRequests: () => void;
}

export const CommunityComposerModal: React.FC<CommunityComposerModalProps> = ({
  isOpen,
  onClose,
  currentDonor,
  donors,
  initialPostType = 'story',
  authToken,
  onPublish,
  onGoToBloodRequests,
}) => {
  useModalScrollLock(isOpen);

  const isStaff = isExecutiveRole(currentDonor.role);
  const availableTypes = useMemo(
    () => COMPOSABLE_POST_TYPES.filter((t) => !t.staffOnly || isStaff),
    [isStaff]
  );

  const [postType, setPostType] = useState<CommunityPostType>(
    availableTypes.some((t) => t.id === initialPostType) ? initialPostType : 'story'
  );
  const [content, setContent] = useState('');
  const [visibility, setVisibility] = useState<PostVisibility>('community');
  const [isPinned, setIsPinned] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const activeMeta = availableTypes.find((t) => t.id === postType) ?? availableTypes[0];
  const isBloodRequestDetected = useMemo(() => looksLikeBloodRequest(content), [content]);

  const mentionQuery = useMemo(() => extractActiveMentionQuery(content), [content]);
  const mentionSuggestions = useMemo(() => {
    if (mentionQuery === null) return [];
    return donors
      .filter(
        (d) =>
          d.id !== currentDonor.id &&
          d.privacyLevel !== 'private' &&
          d.accountStatus !== 'suspended' &&
          (mentionQuery === '' ||
            d.fullName.toLowerCase().includes(mentionQuery) ||
            d.batch.toLowerCase().includes(mentionQuery))
      )
      .slice(0, 5);
  }, [mentionQuery, donors, currentDonor.id]);

  if (!isOpen) return null;

  const getTypeIcon = (id: CommunityPostType) => {
    if (id === 'story') return <Heart className="w-3.5 h-3.5" />;
    if (id === 'achievement') return <Award className="w-3.5 h-3.5" />;
    if (id === 'volunteer') return <HandHeart className="w-3.5 h-3.5" />;
    if (id === 'discussion') return <MessageSquare className="w-3.5 h-3.5" />;
    return <Megaphone className="w-3.5 h-3.5" />;
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setIsUploading(true);
    try {
      const uploaded = await uploadMediaFile(file, 'community', authToken);
      setImageUrl(uploaded.url);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Failed to upload image.');
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleSelectMention = (donor: Donor) => {
    setContent((prev) => insertMentionIntoText(prev, donor.fullName));
    textareaRef.current?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const ok = await onPublish({
        postType,
        content: content.trim(),
        imageUrl,
        visibility: postType === 'announcement' ? 'community' : visibility,
        isPinned: isStaff ? isPinned : false,
      });
      if (ok !== false) {
        setContent('');
        setImageUrl(undefined);
        setIsPinned(false);
        setVisibility('community');
        onClose();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const latestAchievement =
    currentDonor.achievements.length > 0
      ? currentDonor.achievements[currentDonor.achievements.length - 1]
      : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="community-composer-title"
    >
      <div className="w-full sm:max-w-xl bg-[var(--bg-surface)] border-t sm:border border-[var(--border-subtle)] rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={currentDonor.avatarUrl}
              alt={currentDonor.fullName}
              className="w-10 h-10 rounded-full object-cover border border-[var(--border-subtle)] shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3
                  id="community-composer-title"
                  className="text-sm font-bold text-[var(--text-primary)] truncate"
                >
                  {currentDonor.fullName}
                </h3>
                {currentDonor.isVerifiedDonor && (
                  <ShieldCheck className="w-3.5 h-3.5 text-[#761D32] shrink-0" aria-label="Verified donor" />
                )}
              </div>
              <p className="text-xs text-[var(--text-muted)] truncate">
                {currentDonor.batch} · {currentDonor.bloodGroup}
                {currentDonor.donationCount > 0 ? ` · ${currentDonor.donationCount} verified donations` : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-inset)] transition-colors"
            aria-label="Close composer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-y-auto p-5 space-y-4">
          {/* Structured Post Type Selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[var(--text-muted)]">
              Choose a structured post type
            </label>
            <div className="flex flex-wrap gap-1.5">
              {availableTypes.map((type) => {
                const active = postType === type.id;
                return (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => setPostType(type.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all min-h-[38px] border ${
                      active
                        ? 'bg-[#761D32] text-white border-[#761D32] shadow-sm'
                        : 'bg-[var(--bg-inset)] text-[var(--text-muted)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {getTypeIcon(type.id)}
                    <span>{type.shortLabel}</span>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[var(--text-muted)]">{activeMeta.description}</p>
          </div>

          {/* Smart Blood Request Redirect Guardrail */}
          {isBloodRequestDetected && (
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed text-[var(--text-primary)]">
                  <span className="font-semibold">Looking for blood urgently?</span> Emergency blood requests
                  are verified and routed directly to compatible donors on our dedicated{' '}
                  <span className="font-semibold">Blood Requests</span> page.
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToBloodRequests();
                }}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#761D32] text-white text-xs font-semibold shrink-0 hover:bg-[#5E1627] transition-colors"
              >
                <span>Open Blood Requests</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Auto-attached verified recognition context */}
          {postType === 'story' && currentDonor.donationCount > 0 && (
            <div className="px-3.5 py-2.5 rounded-xl bg-[var(--bg-inset)] border-l-2 border-[#761D32] text-xs text-[var(--text-muted)] flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#761D32] shrink-0" />
              <span>
                Will display your verified record: <strong className="text-[var(--text-primary)]">Donation #{currentDonor.donationCount}</strong>
              </span>
            </div>
          )}
          {postType === 'achievement' && latestAchievement && (
            <div className="px-3.5 py-2.5 rounded-xl bg-[var(--bg-inset)] border-l-2 border-amber-600 text-xs text-[var(--text-muted)] flex items-center gap-2">
              <Award className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>
                Highlighting your verified tier: <strong className="text-[var(--text-primary)]">{latestAchievement.name}</strong>
              </span>
            </div>
          )}

          {/* Textarea + @mention autocomplete */}
          <div className="relative">
            <textarea
              ref={textareaRef}
              required
              rows={5}
              maxLength={1500}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={activeMeta.placeholder}
              className="w-full p-3.5 rounded-xl bg-[var(--bg-inset)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/75 focus:outline-none focus:border-[#761D32] resize-none leading-relaxed"
            />
            <div className="mt-1 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
              <span>Tip: Type <strong className="text-[var(--text-primary)]">@name</strong> to mention a donor or batchmate.</span>
              <span>{content.length}/1500</span>
            </div>

            {mentionSuggestions.length > 0 && (
              <div className="mt-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-lg overflow-hidden divide-y divide-[var(--border-subtle)]">
                {mentionSuggestions.map((member) => (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => handleSelectMention(member)}
                    className="w-full px-3.5 py-2.5 flex items-center gap-2.5 text-left hover:bg-[var(--bg-inset)] transition-colors"
                  >
                    <img
                      src={member.avatarUrl}
                      alt={member.fullName}
                      className="w-7 h-7 rounded-full object-cover border border-[var(--border-subtle)]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                        {member.fullName}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)] truncate">
                        {member.batch} · {member.bloodGroup}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Photo Attachment */}
          <div className="space-y-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={handlePhotoUpload}
            />
            {imageUrl ? (
              <div className="relative rounded-xl overflow-hidden border border-[var(--border-subtle)]">
                <img src={imageUrl} alt="Post attachment" className="w-full max-h-56 object-cover" />
                <button
                  type="button"
                  onClick={() => setImageUrl(undefined)}
                  className="absolute top-2.5 right-2.5 px-2.5 py-1.5 rounded-lg bg-black/75 text-white text-xs font-semibold flex items-center gap-1 hover:bg-black"
                >
                  <X className="w-3.5 h-3.5" />
                  Remove
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={isUploading}
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-2.5 px-3.5 rounded-xl border border-dashed border-[var(--border-subtle)] hover:border-[#761D32]/50 bg-[var(--bg-inset)]/60 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] flex items-center justify-center gap-2 transition-colors min-h-[42px]"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#761D32]" />
                    <span>Uploading photo...</span>
                  </>
                ) : (
                  <>
                    <ImageIcon className="w-4 h-4 text-[#761D32]" />
                    <span>Attach photo from camp, donation, or certificate (optional)</span>
                  </>
                )}
              </button>
            )}
            {uploadError && <p className="text-xs text-[#B92F45] font-medium">{uploadError}</p>}
          </div>

          {/* Visibility & Staff Pin Controls */}
          <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              {postType !== 'announcement' ? (
                <div className="inline-flex p-0.5 rounded-lg bg-[var(--bg-inset)] border border-[var(--border-subtle)]">
                  <button
                    type="button"
                    onClick={() => setVisibility('community')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                      visibility === 'community'
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Community</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibility('followers')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                      visibility === 'followers'
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>Followers only</span>
                  </button>
                </div>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                  <Lock className="w-3.5 h-3.5 text-[#761D32]" />
                  Visible to all Sondhani members
                </span>
              )}

              {isStaff && (
                <button
                  type="button"
                  onClick={() => setIsPinned((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    isPinned
                      ? 'bg-[#761D32]/10 border-[#761D32]/40 text-[#761D32]'
                      : 'bg-[var(--bg-inset)] border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Pin className="w-3.5 h-3.5" />
                  <span>{isPinned ? 'Pinned' : 'Pin'}</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-inset)] transition-colors min-h-[40px]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!content.trim() || isSubmitting || isUploading}
                className="px-5 py-2 rounded-lg bg-[#761D32] hover:bg-[#5E1627] disabled:opacity-50 text-white text-xs font-semibold transition-colors min-h-[40px] inline-flex items-center gap-2"
              >
                {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Publish</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
