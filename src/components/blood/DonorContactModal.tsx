import React, { useState } from 'react';
import { X, ShieldCheck, Phone, MapPin, Send, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Donor } from '../../types';
import { maskPhoneNumber } from '../../utils/bloodUtils';

interface DonorContactModalProps {
  donor: Donor | null;
  onClose: () => void;
}

export const DonorContactModal: React.FC<DonorContactModalProps> = ({ donor, onClose }) => {
  const [reason, setReason] = useState('Emergency Blood Transfusion at SZMC');
  const [requesterName, setRequesterName] = useState('');
  const [requesterPhone, setRequesterPhone] = useState('');
  const [sent, setSent] = useState(false);

  if (!donor) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <div className="relative w-full max-w-md rounded-3xl bg-[#0E121B] border border-white/15 p-6 sm:p-7 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/5 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <img
            src={donor.avatarUrl}
            alt={donor.fullName}
            className="w-12 h-12 rounded-xl object-cover ring-2 ring-red-500/40"
          />
          <div>
            <h3 className="font-bold text-base text-white">{donor.fullName}</h3>
            <p className="text-xs text-neutral-400">
              {donor.bloodGroup} • {donor.batch}
            </p>
          </div>
        </div>

        {/* Privacy Note */}
        <div className="p-3.5 rounded-xl bg-neutral-900 border border-white/10 text-xs text-neutral-300 space-y-1 mb-5">
          <div className="flex items-center gap-1.5 font-semibold text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
            <span>Sondhani SZMC Privacy Shield</span>
          </div>
          <p className="text-neutral-400 text-[11px] leading-relaxed">
            In compliance with Sondhani rules, direct numbers are masked ({maskPhoneNumber(donor.phoneNumber)}). 
            Submitting this request alerts the donor via internal notification and Sondhani's hospital desk.
          </p>
        </div>

        {sent ? (
          <div className="py-6 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-white text-sm">Contact Request Dispatched</h4>
            <p className="text-xs text-neutral-400 max-w-xs mx-auto">
              {donor.fullName} has been notified of your need. You may also contact the Sondhani Emergency Room (SZMC 1st Floor) directly at 01712-345678.
            </p>
            <button
              onClick={onClose}
              className="mt-3 px-6 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSend} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1">
                Reason for Contact
              </label>
              <input
                type="text"
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-white/10 text-white text-xs focus:outline-none focus:border-red-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={requesterName}
                  onChange={(e) => setRequesterName(e.target.value)}
                  placeholder="e.g. Dr. Nafis"
                  className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-white/10 text-white text-xs focus:outline-none focus:border-red-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1">
                  Your Phone #
                </label>
                <input
                  type="tel"
                  required
                  value={requesterPhone}
                  onChange={(e) => setRequesterPhone(e.target.value)}
                  placeholder="017XX-XXXXXX"
                  className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-white/10 text-white text-xs focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-neutral-800 text-white text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-red-700/30"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send Request</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
