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

interface OnboardingModalProps {
  isOpen: boolean;
  initialDonor?: Donor | null;
  onClose: () => void;
  onComplete: (newDonorData: Partial<Donor>) => Promise<{ ok: boolean; error?: string } | void> | void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  initialDonor,
  onClose,
  onComplete,
}) => {
  const [step, setStep] = useState(1);
  const totalSteps = 6;

  const [fullName, setFullName] = useState(initialDonor?.fullName || '');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>(initialDonor?.bloodGroup || 'O+');
  const [batch, setBatch] = useState(initialDonor?.batch || 'SZMC 2nd Year MBBS');
  const [districtArea, setDistrictArea] = useState(initialDonor?.districtArea || 'SZMC Campus, Bogura');
  const [avatarUrl, setAvatarUrl] = useState(
    initialDonor?.avatarUrl ||
      'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=240&auto=format&fit=crop&q=80'
  );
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
        setAvatarUrl(
          initialDonor.avatarUrl ||
            'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=240&auto=format&fit=crop&q=80'
        );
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

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
    >
      <div className="relative w-full max-w-lg rounded-3xl bg-[#0E121B] border border-white/15 p-6 sm:p-8 shadow-2xl animate-scale-up">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/5 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {isDone ? (
          <div className="py-10 text-center space-y-5 animate-scale-up">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-red-600 to-rose-700 flex items-center justify-center mx-auto text-white shadow-2xl shadow-red-700/50">
              <Heart className="w-10 h-10 fill-white animate-pulse" />
            </div>

            <div className="space-y-2">
              <h2 className="text-3xl font-black text-white">WELCOME TO SONDHANI ❤️</h2>
              <p className="text-sm text-red-400 font-semibold">
                Shaheed Ziaur Rahman Medical College, Bogura
              </p>
              <p className="text-xs text-neutral-300 max-w-md mx-auto leading-relaxed pt-2">
                Your donor digital identity has been saved. Past donations can be submitted in the Record Donation modal for Admin verification.
              </p>
            </div>

            <button
              onClick={onClose}
              className="mt-6 px-8 py-3 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 text-white font-bold text-sm shadow-xl shadow-red-700/40 transition-all hover:scale-105"
            >
              Enter My Donor Profile
            </button>
          </div>
        ) : (
          <div>
            <div className="mb-6">
              <div className="flex items-center justify-between text-xs text-neutral-400 mb-2">
                <span className="font-bold text-red-400 uppercase tracking-wider">
                  Step {step} of {totalSteps}
                </span>
                <span className="text-neutral-500">Donor Identity Setup</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-neutral-900 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-red-500 to-rose-600 transition-all duration-300"
                  style={{ width: `${(step / totalSteps) * 100}%` }}
                />
              </div>
            </div>

            {step === 1 && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-white">What is your full name?</h3>
                  <p className="text-xs text-neutral-400">
                    As you wish it to appear on your official Sondhani certificates.
                  </p>
                </div>
                <div className="relative">
                  <User className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Nurul Anam Bashir"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-neutral-950 border border-white/10 text-white text-xs focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-white">Select Your Blood Group</h3>
                  <p className="text-xs text-neutral-400">
                    Accurate ABO/Rh typing is critical for medical matching.
                  </p>
                </div>
                <div className="grid grid-cols-4 gap-2.5">
                  {BLOOD_GROUPS.map((bg) => (
                    <button
                      key={bg}
                      type="button"
                      onClick={() => setBloodGroup(bg)}
                      className={`py-3 rounded-xl text-sm font-black transition-all ${
                        bloodGroup === bg
                          ? 'bg-red-600 text-white shadow-lg shadow-red-700/40 ring-2 ring-red-400'
                          : 'bg-neutral-900 text-neutral-300 border border-white/10'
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
                  <h3 className="text-xl font-bold text-white">SZMC Batch / Academic Year</h3>
                  <p className="text-xs text-neutral-400">
                    Your institutional identity at Shaheed Ziaur Rahman Medical College.
                  </p>
                </div>
                <div className="relative">
                  <GraduationCap className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={batch}
                    onChange={(e) => setBatch(e.target.value)}
                    placeholder="e.g. SZMC 2nd Year MBBS / SZMC 31st Batch / Intern Doctor"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-neutral-950 border border-white/10 text-white text-xs focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-white">Bogura Location / Residence</h3>
                  <p className="text-xs text-neutral-400">
                    Facilitates rapid proximity matching during emergency calls.
                  </p>
                </div>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={districtArea}
                    onChange={(e) => setDistrictArea(e.target.value)}
                    placeholder="e.g. SZMC Campus Hostel / Thanthania / Jaleshwaritola"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-neutral-950 border border-white/10 text-white text-xs focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-white">Profile Photo</h3>
                  <p className="text-xs text-neutral-400">
                    Upload a portrait or paste an image URL for your digital donor passport.
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <img
                    src={avatarUrl}
                    alt="Preview"
                    className="w-16 h-16 rounded-2xl object-cover ring-2 ring-red-500 shrink-0"
                  />
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white transition-colors">
                        {uploadingPhoto ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Upload className="w-3.5 h-3.5 text-red-400" />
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
                              const uploaded = await uploadMediaFile(file, 'avatar');
                              setAvatarUrl(uploaded.url);
                            } catch (err: any) {
                              setError(err?.message || 'Unable to upload photo.');
                            } finally {
                              setUploadingPhoto(false);
                            }
                          }}
                        />
                      </label>
                      <span className="text-[10px] text-neutral-500">JPG, PNG, WebP up to 5MB</span>
                    </div>
                    <input
                      type="text"
                      value={avatarUrl}
                      onChange={(e) => setAvatarUrl(e.target.value)}
                      placeholder="Or paste Photo URL"
                      className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-white/10 text-white text-xs focus:outline-none focus:border-red-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {step === 6 && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-white">Availability Preference</h3>
                  <p className="text-xs text-neutral-400">
                    Are you ready to be notified for emergency donations?
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setAvailability('available')}
                    className={`p-4 rounded-2xl border text-left transition-all ${
                      availability === 'available'
                        ? 'bg-emerald-950/60 border-emerald-500/60 text-white ring-2 ring-emerald-500'
                        : 'bg-neutral-900 border-white/10 text-neutral-400'
                    }`}
                  >
                    <div className="font-bold text-sm text-emerald-400 mb-1">Available to Donate</div>
                    <div className="text-xs text-neutral-300">Ready to respond to SZMC alerts</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAvailability('ineligible')}
                    className={`p-4 rounded-2xl border text-left transition-all ${
                      availability === 'ineligible'
                        ? 'bg-amber-950/60 border-amber-500/60 text-white ring-2 ring-amber-500'
                        : 'bg-neutral-900 border-white/10 text-neutral-400'
                    }`}
                  >
                    <div className="font-bold text-sm text-amber-400 mb-1">Not Currently Eligible</div>
                    <div className="text-xs text-neutral-300">In 3-month rest cooldown</div>
                  </button>
                </div>
              </div>
            )}

            {error && (
              <div className="mt-4 p-3 rounded-xl bg-red-950/50 border border-red-500/40 text-xs text-red-300 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="pt-6 mt-6 border-t border-white/10 flex items-center justify-between">
              <button
                type="button"
                onClick={handleBack}
                disabled={step === 1 || submitting}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={handleNext}
                disabled={submitting}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 disabled:opacity-60 text-white font-bold text-xs shadow-lg shadow-red-700/30 flex items-center gap-2"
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
