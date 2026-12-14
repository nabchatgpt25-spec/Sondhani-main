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
  const [step, setStep] = useState(1);
  const totalSteps = 6;

  const [fullName, setFullName] = useState(initialDonor?.fullName || '');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>(initialDonor?.bloodGroup || 'O+');
  const [batch, setBatch] = useState(initialDonor?.batch || 'SZMC 2nd Year MBBS');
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
        setBatch(initialDonor.batch || 'SZMC 2nd Year MBBS');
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
    'w-full py-2.5 rounded-xl bg-[#F7F5F1] dark:bg-[#0B0E11] border border-[#E2DDD5] dark:border-[#232B33] text-[#202A29] dark:text-[#F4F2ED] placeholder-[#525E5C] dark:placeholder-[#9BA6A3] text-xs focus:outline-none focus:border-[#761D32] dark:focus:border-[#F4A5B5]';

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 animate-fade-in"
    >
      <div className="relative w-full max-w-lg rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] p-6 sm:p-8 shadow-xl animate-scale-up">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-[#525E5C] dark:text-[#9BA6A3] hover:text-[#202A29] dark:hover:text-[#F4F2ED] hover:bg-[#EFECE5] dark:hover:bg-[#192029] transition-colors"
          aria-label="Close onboarding"
        >
          <X className="w-5 h-5" />
        </button>

        {isDone ? (
          <div className="py-8 text-center space-y-4 animate-scale-up">
            <div className="w-16 h-16 rounded-2xl bg-[#761D32] flex items-center justify-center mx-auto text-white shadow-sm">
              <Heart className="w-8 h-8 fill-white" />
            </div>

            <div className="space-y-1.5">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#202A29] dark:text-[#F4F2ED]">
                Welcome to Sondhani
              </h2>
              <p className="text-xs font-mono font-semibold text-[#761D32] dark:text-[#F4A5B5] uppercase tracking-wider">
                Shaheed Ziaur Rahman Medical College, Bogura
              </p>
              <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3] max-w-md mx-auto leading-relaxed pt-2">
                Your donor digital identity has been saved. Past donations can be submitted in the Record Donation modal for Admin verification.
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="mt-4 min-h-[42px] px-7 py-2.5 rounded-xl bg-[#761D32] hover:bg-[#5E1627] text-white font-semibold text-sm transition-colors"
            >
              Enter My Donor Profile
            </button>
          </div>
        ) : (
          <div>
            <div className="mb-6">
              <div className="flex items-center justify-between text-xs text-[#525E5C] dark:text-[#9BA6A3] mb-2">
                <span className="font-mono font-bold text-[#761D32] dark:text-[#F4A5B5] uppercase tracking-wider">
                  Step {step} of {totalSteps}
                </span>
                <span>Donor Identity Setup</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[#EFECE5] dark:bg-[#192029] overflow-hidden">
                <div
                  className="h-full bg-[#761D32] dark:bg-[#F4A5B5] transition-all duration-300"
                  style={{ width: `${(step / totalSteps) * 100}%` }}
                />
              </div>
            </div>

            {step === 1 && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="font-display text-xl font-bold text-[#202A29] dark:text-[#F4F2ED]">
                    What is your full name?
                  </h3>
                  <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3]">
                    As you wish it to appear on your official Sondhani certificates.
                  </p>
                </div>
                <div className="relative">
                  <User className="w-4 h-4 text-[#525E5C] dark:text-[#9BA6A3] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Nurul Anam Bashir"
                    className={`${inputClass} pl-9 pr-3`}
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="font-display text-xl font-bold text-[#202A29] dark:text-[#F4F2ED]">
                    Select Your Blood Group
                  </h3>
                  <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3]">
                    Accurate ABO/Rh typing is critical for medical matching.
                  </p>
                </div>
                <div className="grid grid-cols-4 gap-2.5">
                  {BLOOD_GROUPS.map((bg) => (
                    <button
                      key={bg}
                      type="button"
                      onClick={() => setBloodGroup(bg)}
                      className={`py-3 rounded-xl text-sm font-mono font-bold transition-colors ${
                        bloodGroup === bg
                          ? 'bg-[#761D32] text-white'
                          : 'bg-[#F7F5F1] dark:bg-[#192029] text-[#202A29] dark:text-[#F4F2ED] border border-[#E2DDD5] dark:border-[#232B33]'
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
                  <h3 className="font-display text-xl font-bold text-[#202A29] dark:text-[#F4F2ED]">
                    SZMC Batch / Academic Year
                  </h3>
                  <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3]">
                    Your institutional identity at Shaheed Ziaur Rahman Medical College.
                  </p>
                </div>
                <div className="relative">
                  <GraduationCap className="w-4 h-4 text-[#525E5C] dark:text-[#9BA6A3] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={batch}
                    onChange={(e) => setBatch(e.target.value)}
                    placeholder="e.g. SZMC 2nd Year MBBS / SZMC 31st Batch / Intern Doctor"
                    className={`${inputClass} pl-9 pr-3`}
                  />
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="font-display text-xl font-bold text-[#202A29] dark:text-[#F4F2ED]">
                    Bogura Location / Residence
                  </h3>
                  <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3]">
                    Facilitates rapid proximity matching during emergency calls.
                  </p>
                </div>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#525E5C] dark:text-[#9BA6A3] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={districtArea}
                    onChange={(e) => setDistrictArea(e.target.value)}
                    placeholder="e.g. SZMC Campus Hostel / Thanthania / Jaleshwaritola"
                    className={`${inputClass} pl-9 pr-3`}
                  />
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="font-display text-xl font-bold text-[#202A29] dark:text-[#F4F2ED]">
                    Profile Photo
                  </h3>
                  <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3]">
                    Upload a portrait or paste an image URL for your digital donor passport (optional).
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <DonorAvatar
                    src={avatarUrl}
                    name={fullName || 'Sondhani Donor'}
                    className="w-16 h-16 rounded-2xl"
                    textClassName="text-lg"
                  />
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F7F5F1] dark:bg-[#192029] hover:bg-[#EFECE5] dark:hover:bg-[#232B33] border border-[#E2DDD5] dark:border-[#232B33] text-xs font-semibold text-[#202A29] dark:text-[#F4F2ED] transition-colors">
                        {uploadingPhoto ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Upload className="w-3.5 h-3.5 text-[#761D32] dark:text-[#F4A5B5]" />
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
                      <span className="text-[10px] text-[#525E5C] dark:text-[#9BA6A3]">JPG, PNG, WebP up to 5MB</span>
                    </div>
                    <input
                      type="text"
                      value={avatarUrl}
                      onChange={(e) => setAvatarUrl(e.target.value)}
                      placeholder="Or paste Photo URL"
                      className={`${inputClass} px-3`}
                    />
                  </div>
                </div>
              </div>
            )}

            {step === 6 && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="font-display text-xl font-bold text-[#202A29] dark:text-[#F4F2ED]">
                    Availability Preference
                  </h3>
                  <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3]">
                    Are you ready to be notified for emergency donations?
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setAvailability('available')}
                    className={`p-4 rounded-xl border text-left transition-colors ${
                      availability === 'available'
                        ? 'bg-[#8CA69A]/15 border-[#3B6B58] dark:border-[#8CA69A]'
                        : 'bg-[#F7F5F1] dark:bg-[#0B0E11] border-[#E2DDD5] dark:border-[#232B33]'
                    }`}
                  >
                    <div className="font-bold text-sm text-[#234036] dark:text-[#A3D1BD] mb-1">
                      Available to Donate
                    </div>
                    <div className="text-xs text-[#525E5C] dark:text-[#9BA6A3]">
                      Ready to respond to SZMC alerts
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAvailability('ineligible')}
                    className={`p-4 rounded-xl border text-left transition-colors ${
                      availability === 'ineligible'
                        ? 'bg-[#FEF9EE] dark:bg-[#221A0E] border-[#D97706]'
                        : 'bg-[#F7F5F1] dark:bg-[#0B0E11] border-[#E2DDD5] dark:border-[#232B33]'
                    }`}
                  >
                    <div className="font-bold text-sm text-[#92621A] dark:text-[#FBBF24] mb-1">
                      Not Currently Eligible
                    </div>
                    <div className="text-xs text-[#525E5C] dark:text-[#9BA6A3]">
                      In 3-month rest cooldown
                    </div>
                  </button>
                </div>
              </div>
            )}

            {error && (
              <div className="mt-4 p-3 rounded-xl bg-[#FDF2F4] dark:bg-[#221116] border border-[#B92F45]/35 text-xs text-[#641626] dark:text-[#FAD7DD] flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="pt-6 mt-6 border-t border-[#E2DDD5] dark:border-[#232B33] flex items-center justify-between">
              <button
                type="button"
                onClick={handleBack}
                disabled={step === 1 || submitting}
                className="min-h-[38px] px-4 py-2 rounded-xl text-xs font-semibold text-[#525E5C] dark:text-[#9BA6A3] hover:text-[#202A29] dark:hover:text-[#F4F2ED] disabled:opacity-30 disabled:pointer-events-none flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={handleNext}
                disabled={submitting}
                className="min-h-[40px] px-6 py-2 rounded-xl bg-[#761D32] hover:bg-[#5E1627] disabled:opacity-60 text-white font-semibold text-xs flex items-center gap-2 transition-colors"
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
