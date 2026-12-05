import React from 'react';
import { Tent, Calendar, Clock, MapPin, Users, CheckCircle2, AlertCircle } from 'lucide-react';
import { DonationCamp } from '../../types';

interface CampsViewProps {
  camps: DonationCamp[];
  onToggleRegister: (campId: string) => void;
}

export const CampsView: React.FC<CampsViewProps> = ({ camps, onToggleRegister }) => {
  return (
    <div className="py-8 sm:py-12 max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
      {/* Header */}
      <div className="border-b border-white/10 pb-6">
        <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 uppercase tracking-wider mb-1">
          <Tent className="w-4 h-4" />
          <span>Shaheed Ziaur Rahman Medical College Campus Drives</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white">
          Sondhani Donation Camps
        </h1>
        <p className="text-xs sm:text-sm text-neutral-400 mt-1 max-w-2xl">
          Join voluntary blood donation camps hosted at Shaheed Ziaur Rahman Medical College and Bogura districts. 
          Pre-register to receive free health screenings, hemoglobin tests, and commemorative badges.
        </p>
      </div>

      {/* Camps List */}
      <div className="space-y-6">
        {camps.map((camp) => {
          const isLive = camp.status === 'live';
          const isUpcoming = camp.status === 'upcoming';

          return (
            <div
              key={camp.id}
              className={`rounded-3xl border p-6 sm:p-7 backdrop-blur-xl transition-all shadow-xl ${
                isLive
                  ? 'bg-gradient-to-br from-red-950/40 via-neutral-900 to-neutral-900 border-red-500/50 ring-1 ring-red-500/30'
                  : 'bg-neutral-900/60 border-white/10'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className={`px-3 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                        isLive
                          ? 'bg-red-600 text-white animate-pulse'
                          : isUpcoming
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-neutral-800 text-neutral-400'
                      }`}
                    >
                      {camp.status}
                    </span>
                    <span className="text-xs text-neutral-400">• Organized by {camp.organizer}</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-white">{camp.name}</h2>
                </div>

                <button
                  onClick={() => onToggleRegister(camp.id)}
                  className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all shrink-0 flex items-center gap-2 ${
                    camp.isRegistered
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/60'
                      : isLive
                      ? 'bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-700/40'
                      : 'bg-white hover:bg-neutral-200 text-neutral-950'
                  }`}
                >
                  {camp.isRegistered ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>Registered</span>
                    </>
                  ) : (
                    <span>Register for Camp</span>
                  )}
                </button>
              </div>

              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed mb-6 max-w-3xl">
                {camp.description}
              </p>

              {/* Camp Meta Info Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-white/10 text-xs text-neutral-300">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-neutral-400" />
                  <span>
                    <strong>Date:</strong> {camp.date}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-neutral-400" />
                  <span>
                    <strong>Time:</strong> {camp.time}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-neutral-400" />
                  <span className="truncate">
                    <strong>Location:</strong> {camp.location}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 text-xs text-neutral-400">
                <Users className="w-4 h-4 text-red-400" />
                <span>
                  <strong className="text-white">{camp.registeredDonorsCount}</strong> donors registered for this camp
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
