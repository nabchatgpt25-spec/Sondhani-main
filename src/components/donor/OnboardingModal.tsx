import React, { useState } from 'react';
import { 
  X, 
  Droplet, 
  ArrowRight, 
  ArrowLeft, 
  Check, 
  User, 
  Mail, 
  Lock, 
  GraduationCap, 
  MapPin, 
  Camera, 
  History, 
  Heart,
  Sparkles
} from 'lucide-react';
import { BloodGroup, Donor } from '../../types';
import { BLOOD_GROUPS } from '../../utils/bloodUtils';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (newDonorData: Partial<Donor>) => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onClose,
  onComplete,
}) => {
  const [step, setStep] = useState(1);
  const totalSteps = 8;

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O+');
  const [batch, setBatch] = useState('SZMC 2nd Year MBBS');
  const [districtArea, setDistrictArea] = useState('SZMC Campus, Bogura');
  const [avatarUrl, setAvatarUrl] = useState('https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=240&auto=format&fit=crop&q=80');
  const [donationCount, setDonationCount] = useState<number>(0);
  const [availability, setAvailability] = useState<'available' | 'ineligible'>('available');
  const [isDone, setIsDone] = useState(false);

  if (!isOpen) return null;

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      setIsDone(true);
      onComplete({
        fullName: fullName || 'New Sondhani Donor',
        email: email || 'donor@szmc.edu.bd',
        bloodGroup,
        batch,
        districtArea,
        avatarUrl,
        donationCount: Number(donationCount),
        availabilityStatus: availability,
      });
    }
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-lg rounded-3xl bg-[#0E121B] border border-white/15 p-6 sm:p-8 shadow-2xl animate-scale-up">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/5 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {isDone ? (
          /* Completion Screen: WELCOME TO SONDHANI ❤️ */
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
                Your donor digital identity has been registered. You are now part of SZMC’s frontline network dedicated to answering emergency transfusion calls.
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
            {/* Step Progress Bar */}
            <div className="mb-6">
              <div className="flex items-center justify-between text-xs text-neutral-400 mb-2">
                <span className="font-bold text-red-400 uppercase tracking-wider">
                  Step {step} of {totalSteps}
                </span>
                <span className="text-neutral-500">Donor Onboarding</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-neutral-900 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-red-500 to-rose-600 transition-all duration-300"
                  style={{ width: `${(step / totalSteps) * 100}%` }}
                />
              </div>
            </div>

            {/* STEP 1: Account */}
            {step === 1 && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-white">Create Your Account</h3>
                  <p className="text-xs text-neutral-400">Step 1: Set up your SZMC institutional credentials.</p>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-300 mb-1">Email Address</label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="yourname@szmc.edu.bd"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-neutral-950 border border-white/10 text-white text-xs focus:outline-none focus:border-red-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-300 mb-1">Password</label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-neutral-950 border border-white/10 text-white text-xs focus:outline-none focus:border-red-500"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: Name */}
            {step === 2 && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-white">What is your full name?</h3>
                  <p className="text-xs text-neutral-400">Step 2: As you wish it to appear on your official certificates.</p>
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

            {/* STEP 3: Blood Group */}
            {step === 3 && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-white">Select Your Blood Group</h3>
                  <p className="text-xs text-neutral-400">Step 3: Accurate ABO/Rh typing is critical for medical matching.</p>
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

            {/* STEP 4: Batch / Academic Year */}
            {step === 4 && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-white">SZMC Batch / Academic Year</h3>
                  <p className="text-xs text-neutral-400">Step 4: Your identity at Shaheed Ziaur Rahman Medical College.</p>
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

            {/* STEP 5: District / Area */}
            {step === 5 && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-white">Bogura Location / Residence</h3>
                  <p className="text-xs text-neutral-400">Step 5: Facilitates rapid proximity matching during emergency calls.</p>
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

            {/* STEP 6: Profile Photo */}
            {step === 6 && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-white">Profile Photo</h3>
                  <p className="text-xs text-neutral-400">Step 6: Displays on your digital donor passport and badges.</p>
                </div>
                <div className="flex items-center gap-4">
                  <img
                    src={avatarUrl}
                    alt="Preview"
                    className="w-16 h-16 rounded-2xl object-cover ring-2 ring-red-500"
                  />
                  <div className="flex-1">
                    <input
                      type="text"
                      value={avatarUrl}
                      onChange={(e) => setAvatarUrl(e.target.value)}
                      placeholder="Photo URL"
                      className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-white/10 text-white text-xs focus:outline-none focus:border-red-500"
                    />
                    <p className="text-[10px] text-neutral-500 mt-1">Default medical avatar assigned</p>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 7: Prior Donation History */}
            {step === 7 && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-white">Prior Donation History</h3>
                  <p className="text-xs text-neutral-400">Step 7: Have you previously donated blood?</p>
                </div>
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-neutral-300">
                    Number of Prior Blood Donations:
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    value={donationCount}
                    onChange={(e) => setDonationCount(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl bg-neutral-950 border border-white/10 text-white text-xs focus:outline-none focus:border-red-500"
                  />
                  <p className="text-[11px] text-neutral-500">
                    Entering prior count helps populate your starting achievement tier.
                  </p>
                </div>
              </div>
            )}

            {/* STEP 8: Availability Preference */}
            {step === 8 && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-white">Availability Preference</h3>
                  <p className="text-xs text-neutral-400">Step 8: Are you ready to be called for emergency donations?</p>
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

            {/* Navigation buttons */}
            <div className="pt-6 mt-6 border-t border-white/10 flex items-center justify-between">
              <button
                type="button"
                onClick={handleBack}
                disabled={step === 1}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 text-white font-bold text-xs shadow-lg shadow-red-700/30 flex items-center gap-2"
              >
                <span>{step === totalSteps ? 'Complete Registration' : 'Next Step'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
