import React, { useEffect, useState } from 'react';
import {
  X,
  ArrowRight,
  ArrowLeft,
  User,
  GraduationCap,
  MapPin,
  Heart,
  Loader2,
  AlertCircle,
  Upload,
} from 'lucide-react';
import { BloodGroup, Donor } from '../../types';
import { BLOOD_GROUPS } from '../../utils/bloodUtils';
import { uploadMediaFile } from '../../utils/uploadImage';
import { DonorAvatar } from '../common/DonorAvatar';
import { useModalScrollLock } from '../../hooks/useModalScrollLock';

interface OnboardingModalProps {
  isOpen: boolean;
  initialDonor?: Donor | null;
  accessToken?: string | null;
  onClose: () => void;
  onComplete: (newDonorData: Partial<Donor>) => Promise<{ ok: boolean; error?: string } | void> | void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  initialDonor,
  accessToken,
  onClose,
  onComplete,
}) => {
  useModalScrollLock(isOpen);

  const [step, setStep] = useState(1);
  const totalSteps = 6;

  const [fullName, setFullName] = useState(initialDonor?.fullName || '');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>(initialDonor?.bloodGroup || 'O+');
  const [batch, setBatch] = useState(initialDonor?.batch || 'Z-34');
  const [districtArea, setDistrictArea] = useState(initialDonor?.districtArea || 'SZMC Campus, Bogura');
  const [avatarUrl, setAvatarUrl] = useState(initialDonor?.avatarUrl || '');
  const [availability, setAvailability] = useState<'available' | 'ineligible'>(
    initialDonor?.availabilityStatus === 'ineligible' ? 'ineligible' : 'available'
  );
  const [isDone, setIsDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setIsDone(false);
      setSubmitting(false);
      setError(null);
      if (initialDonor) {
        setFullName(initialDonor.fullName || '');
        setBloodGroup(initialDonor.bloodGroup || 'O+');
        setBatch(initialDonor.batch || 'Z-34');
        setDistrictArea(initialDonor.districtArea || 'SZMC Campus, Bogura');
        setAvatarUrl(initialDonor.avatarUrl || '');
        setAvailability(initialDonor.availabilityStatus === 'ineligible' ? 'ineligible' : 'available');
      }
    }
  }, [isOpen, initialDonor]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleNext = async () => {
    if (submitting) return;
    setError(null);
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      setSubmitting(true);
      const result = await onComplete({
        fullName: fullName.trim() || initialDonor?.fullName || 'New Sondhani Donor',
        bloodGroup,
        batch: batch.trim(),
        districtArea: districtArea.trim(),
        avatarUrl: avatarUrl.trim(),
        availabilityStatus: availability,
      });
      setSubmitting(false);
      if (result && result.ok === false) {
        setError(result.error || 'Unable to save donor profile.');
        return;
      }
      setIsDone(true);
    }
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const inputClass =
    'w-full min-h-[44px] py-2.5 rounded-2xl bg-white/75 hover:bg-white/90 focus:bg-white dark:bg-white/[0.06] dark:hover:bg-white/[0.09] dark:focus:bg-white/[0.11] backdrop-blur-md border border-white/90 dark:border-white/15 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_2px_8px_-2px_rgba(121,26,53,0.05)] text-[#171E26] dark:text-white placeholder-[#6B7280]/75 dark:placeholder-[#9BA6A3]/70 text-[13px] font-medium focus:outline-none focus:border-[#C81931]/55 focus:ring-2 focus:ring-[#C81931]/15 transition-all';

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Donor Identity Setup"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#190A0F]/45 dark:bg-black/70 backdrop-blur-md animate-fade-in"
    >
      <div className="relative w-full max-w-lg overflow-hidden rounded-[28px] bg-[linear-gradient(145deg,rgba(255,255,255,0.9),rgba(255,244,247,0.78))] dark:bg-[linear-gradient(145deg,rgba(24,30,40,0.9),rgba(14,18,24,0.84))] backdrop-blur-2xl backdrop-saturate-[185%] border border-white/95 dark:border-white/15 p-5 sm:p-7 shadow-[0_28px_72px_-14px_rgba(121,26,53,0.34),0_10px_28px_-6px_rgba(15,23,42,0.12),inset_0_1.5px_1.5px_rgba(255,255,255,0.98),inset_0_-1px_1px_rgba(255,255,255,0.35)] dark:shadow-[0_28px_72px_-12px_rgba(0,0,0,0.78),inset_0_1px_1px_rgba(255,255,255,0.16)] max-h-[92vh] overflow-y-auto animate-scale-up">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent opacity-95 dark:opacity-30"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none -top-14 -right-14 absolute w-36 h-36 rounded-full bg-[#FDA4AF]/25 dark:bg-[#B82143]/20 blur-2xl"
        />

        <button
          type="button"
          onClick={onClose}
          className="btn-tactile absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white/75 hover:bg-white dark:bg-white/10 dark:hover:bg-white/20 backdrop-blur-md border border-white/95 dark:border-white/15 shadow-[0_4px_12px_rgba(15,23,42,0.08),inset_0_1px_1px_rgba(255,255,255,0.9)] flex items-center justify-center text-[#374151] dark:text-[#D4D8D5] hover:text-[#111827] dark:hover:text-white transition-all"
          aria-label="Close onboarding"
        >
          <X className="w-4 h-4" />
        </button>

        {isDone ? (
          <div className="py-7 text-center space-y-4 animate-scale-up">
            <div className="w-16 h-16 rounded-full bg-gradient-to-b from-[#EE2B44] via-[#C81931] to-[#8F0E22] flex items-center justify-center mx-auto text-white shadow-[0_12px_28px_-6px_rgba(185,28,44,0.55),inset_0_1.5px_1.5px_rgba(255,255,255,0.45)]">
              <Heart className="w-7 h-7 fill-white" />
            </div>

            <div className="space-y-1.5">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#171E26] dark:text-white">
                Welcome to Sondhani
              </h2>
              <p className="text-xs font-semibold text-[#C81931] dark:text-[#F4A5B5] uppercase tracking-wider">
                Shaheed Ziaur Rahman Medical College, Bogura
              </p>
              <p className="text-xs text-[#4B5563] dark:text-[#9BA6A3] max-w-md mx-auto leading-relaxed pt-2">
                Your donor digital identity has been saved. Past donations can be submitted in the Record Donation modal for Admin verification.
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="btn-tactile mt-3 min-h-[44px] px-7 py-2 rounded-full bg-gradient-to-b from-[#EE2B44] via-[#C81931] to-[#8F0E22] hover:brightness-105 text-white font-semibold text-xs shadow-[0_12px_26px_-6px_rgba(185,28,44,0.58),inset_0_1.5px_1.5px_rgba(255,255,255,0.45)] transition-all"
            >
              Enter My Donor Profile
            </button>
          </div>
        ) : (
          <div className="relative">
            <div className="mb-5 pr-10">
              <div className="flex items-center justify-between text-xs text-[#4B5563] dark:text-[#9BA6A3] mb-2">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-gradient-to-b from-[#EE2B44] to-[#981026] text-white text-[11px] font-bold">
                  Step {step} of {totalSteps}
                </span>
                <span className="font-medium">Donor Identity Setup</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-white/75 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#EE2B44] to-[#981026] transition-all duration-300"
                  style={{ width: `${(step / totalSteps) * 100}%` }}
                />
              </div>
            </div>

            {step === 1 && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#171E26] dark:text-white">
                    What is your full name?
                  </h3>
                  <p className="text-xs text-[#4B5563] dark:text-[#9BA6A3]">
                    As you wish it to appear on your official Sondhani certificates.
                  </p>
                </div>
                <div className="relative">
                  <User className="w-4 h-4 text-[#6B7280] dark:text-[#9BA6A3] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Nurul Anam Bashir"
                    className={`${inputClass} pl-10 pr-3.5`}
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#171E26] dark:text-white">
                    Select Your Blood Group
                  </h3>
                  <p className="text-xs text-[#4B5563] dark:text-[#9BA6A3]">
                    Accurate ABO/Rh typing is critical for medical matching.
                  </p>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {BLOOD_GROUPS.map((bg) => (
                    <button
                      key={bg}
                      type="button"
                      onClick={() => setBloodGroup(bg)}
                      className={`min-h-[44px] rounded-2xl text-sm font-mono font-bold transition-all ${
                        bloodGroup === bg
                          ? 'bg-gradient-to-b from-[#EE2B44] to-[#981026] text-white shadow-[0_8px_18px_-4px_rgba(185,28,44,0.48)]'
                          : 'bg-white/75 hover:bg-white dark:bg-white/[0.06] text-[#171E26] dark:text-white border border-white/90 dark:border-white/12'
                      }`}
                    >
                      {bg}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#171E26] dark:text-white">
                    SZMC Batch / Academic Year
                  </h3>
                  <p className="text-xs text-[#4B5563] dark:text-[#9BA6A3]">
                    Your institutional identity at Shaheed Ziaur Rahman Medical College.
                  </p>
                </div>
                <div className="relative">
                  <GraduationCap className="w-4 h-4 text-[#6B7280] dark:text-[#9BA6A3] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={batch}
                    onChange={(e) => setBatch(e.target.value)}
                    placeholder="e.g. Z-34, Z-33, Z-32"
                    className={`${inputClass} pl-10 pr-3.5`}
                  />
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#171E26] dark:text-white">
                    Bogura Location / Residence
                  </h3>
                  <p className="text-xs text-[#4B5563] dark:text-[#9BA6A3]">
                    Facilitates rapid proximity matching during emergency calls.
                  </p>
                </div>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#6B7280] dark:text-[#9BA6A3] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={districtArea}
                    onChange={(e) => setDistrictArea(e.target.value)}
                    placeholder="e.g. SZMC Campus Hostel / Thanthania / Jaleshwaritola"
                    className={`${inputClass} pl-10 pr-3.5`}
                  />
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#171E26] dark:text-white">
                    Profile Photo
                  </h3>
                  <p className="text-xs text-[#4B5563] dark:text-[#9BA6A3]">
                    Upload a portrait or paste an image URL for your digital donor passport (optional).
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="p-0.5 rounded-full bg-white/90 shadow-sm shrink-0">
                    <DonorAvatar
                      src={avatarUrl}
                      name={fullName || 'Sondhani Donor'}
                      className="w-16 h-16 rounded-full"
                      textClassName="text-lg"
                    />
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <label className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/80 hover:bg-white dark:bg-white/10 border border-white/95 dark:border-white/15 text-xs font-semibold text-[#171E26] dark:text-white shadow-xs transition-all">
                        {uploadingPhoto ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Upload className="w-3.5 h-3.5 text-[#C81931] dark:text-[#F4A5B5]" />
                        )}
                        <span>{uploadingPhoto ? 'Uploading...' : 'Upload Photo'}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif"
                          className="hidden"
                          disabled={uploadingPhoto}
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            e.target.value = '';
                            if (!file) return;
                            setError(null);
                            setUploadingPhoto(true);
                            try {
                              const uploaded = await uploadMediaFile(file, 'avatar', accessToken);
                              setAvatarUrl(uploaded.url);
                            } catch (err: any) {
                              setError(err?.message || 'Unable to upload photo.');
                            } finally {
                              setUploadingPhoto(false);
                            }
                          }}
                        />
                      </label>
                      <span className="text-[10.5px] text-[#4B5563] dark:text-[#9BA6A3]">JPG, PNG, WebP up to 5MB</span>
                    </div>
                    <input
                      type="text"
                      value={avatarUrl}
                      onChange={(e) => setAvatarUrl(e.target.value)}
                      placeholder="Or paste Photo URL"
                      className={`${inputClass} px-3.5`}
                    />
                  </div>
                </div>
              </div>
            )}

            {step === 6 && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#171E26] dark:text-white">
                    Availability Preference
                  </h3>
                  <p className="text-xs text-[#4B5563] dark:text-[#9BA6A3]">
                    Are you ready to be notified for emergency donations?
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setAvailability('available')}
                    className={`p-4 rounded-2xl border backdrop-blur-md text-left transition-all ${
                      availability === 'available'
                        ? 'bg-[#ECF7F2]/85 dark:bg-[#132920]/75 border-[#8CA69A] shadow-sm'
                        : 'bg-white/65 hover:bg-white/85 dark:bg-white/[0.05] border-white/90 dark:border-white/12'
                    }`}
                  >
                    <div className="font-bold text-sm text-[#1E4033] dark:text-[#A3D1BD] mb-1">
                      Available to Donate
                    </div>
                    <div className="text-xs text-[#3E524B] dark:text-[#9BA6A3]">
                      Ready to respond to SZMC alerts
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAvailability('ineligible')}
                    className={`p-4 rounded-2xl border backdrop-blur-md text-left transition-all ${
                      availability === 'ineligible'
                        ? 'bg-[#FEF9EE]/90 dark:bg-[#221A0E]/80 border-[#D97706] shadow-sm'
                        : 'bg-white/65 hover:bg-white/85 dark:bg-white/[0.05] border-white/90 dark:border-white/12'
                    }`}
                  >
                    <div className="font-bold text-sm text-[#92621A] dark:text-[#FBBF24] mb-1">
                      Not Currently Eligible
                    </div>
                    <div className="text-xs text-[#4B5563] dark:text-[#9BA6A3]">
                      In 3-month rest cooldown
                    </div>
                  </button>
                </div>
              </div>
            )}

            {error && (
              <div className="mt-4 p-3 rounded-2xl bg-[#FDF2F4]/90 dark:bg-[#2A1218]/90 backdrop-blur-md border border-[#B92F45]/35 text-xs text-[#641626] dark:text-[#FAD7DD] flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="pt-5 mt-5 border-t border-white/75 dark:border-white/10 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleBack}
                disabled={step === 1 || submitting}
                className="btn-tactile min-h-[44px] px-5 py-2 rounded-full bg-white/70 hover:bg-white dark:bg-white/[0.07] border border-white/90 dark:border-white/15 text-xs font-semibold text-[#171E26] dark:text-white disabled:opacity-30 disabled:pointer-events-none flex items-center gap-1.5 shadow-xs"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={handleNext}
                disabled={submitting}
                className="btn-tactile min-h-[44px] px-6 py-2 rounded-full bg-gradient-to-b from-[#EE2B44] via-[#C81931] to-[#8F0E22] hover:brightness-105 disabled:opacity-60 text-white font-semibold text-xs flex items-center gap-2 shadow-[0_12px_26px_-6px_rgba(185,28,44,0.58),inset_0_1.5px_1.5px_rgba(255,255,255,0.45)] transition-all"
              >
                <span>
                  {submitting
                    ? 'Saving...'
                    : step === totalSteps
                    ? 'Save Donor Profile'
                    : 'Next Step'}
                </span>
                {submitting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <ArrowRight className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
