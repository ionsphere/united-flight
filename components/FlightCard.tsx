'use client';

import { FlightOption } from '@/types';
import { PREFERRED_PARTNERS } from '@/types';
import { Plane, DollarSign, TrendingUp, CheckCircle, XCircle, Star, Award } from 'lucide-react';

interface FlightCardProps {
  option: FlightOption;
  rank: number;
  isSelected: boolean;
  onSelect: () => void;
}

const AIRLINE_NAMES: Record<string, string> = {
  UA: 'United Airlines',
  AC: 'Air Canada',
  LH: 'Lufthansa',
  NH: 'ANA',
  LX: 'Swiss',
  OS: 'Austrian',
  TK: 'Turkish Airlines',
  SK: 'Scandinavian',
  AY: 'Finnair',
  TP: 'TAP Portugal',
  SQ: 'Singapore Airlines',
  AI: 'Air India',
  CM: 'Copa Airlines',
  AV: 'Avianca',
  ET: 'Ethiopian',
  NZ: 'Air New Zealand',
  SA: 'South African',
  MS: 'EgyptAir',
};

const CABIN_LABELS: Record<string, string> = {
  economy: 'Economy',
  premium_economy: 'Premium Economy',
  business: 'Business',
  first: 'First Class',
};

const STRATEGY_COLORS: Record<string, { bg: string; border: string; badge: string }> = {
  partner_airline: {
    bg: 'bg-amber-900/20',
    border: 'border-amber-600/50',
    badge: 'bg-amber-900/40 text-amber-300 border-amber-600/50',
  },
  direct_united: {
    bg: 'bg-blue-900/20',
    border: 'border-blue-600/50',
    badge: 'bg-blue-900/40 text-blue-300 border-blue-600/50',
  },
  award_redemption: {
    bg: 'bg-purple-900/20',
    border: 'border-purple-600/50',
    badge: 'bg-purple-900/40 text-purple-300 border-purple-600/50',
  },
  hybrid: {
    bg: 'bg-emerald-900/20',
    border: 'border-emerald-600/50',
    badge: 'bg-emerald-900/40 text-emerald-300 border-emerald-600/50',
  },
};

const STRATEGY_LABELS: Record<string, string> = {
  partner_airline: '⭐ Partner Airline',
  direct_united: '✈️ United Direct',
  award_redemption: '🏆 Award Miles',
  hybrid: '🔀 Hybrid',
};

export default function FlightCard({ option, rank, isSelected, onSelect }: FlightCardProps) {
  const colors = STRATEGY_COLORS[option.strategy] || STRATEGY_COLORS.direct_united;
  const primarySegment = option.segments[0];
  const airlineName = AIRLINE_NAMES[primarySegment?.airline] || primarySegment?.airline || 'Unknown';
  const isPartner = primarySegment?.airlineType === 'preferred_partner';
  const isAward = primarySegment?.isAwardTicket;

  return (
    <button
      onClick={onSelect}
      className={`w-full text-left rounded-2xl border-2 transition-all duration-200 overflow-hidden ${
        isSelected
          ? `${colors.bg} border-blue-400 shadow-lg shadow-blue-500/10`
          : `${colors.bg} ${colors.border} hover:border-blue-500/50`
      }`}
    >
      {/* Header */}
      <div className="px-5 pt-4 pb-3 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-black ${
            rank === 1 ? 'bg-amber-500 text-black' : 'bg-slate-700 text-slate-300'
          }`}>
            {rank}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <Plane className="w-4 h-4 text-blue-400" />
              <span className="text-white font-bold text-sm">{airlineName}</span>
              {isPartner && (
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${colors.badge}`}>
                  Star Alliance Partner
                </span>
              )}
              {isAward && (
                <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-purple-900/40 text-purple-300 border border-purple-600/50">
                  Award Ticket
                </span>
              )}
            </div>
            <p className="text-slate-400 text-xs mt-0.5">{option.description}</p>
          </div>
        </div>
        <span className={`text-xs font-bold px-2.5 py-1 rounded-full border whitespace-nowrap ${colors.badge}`}>
          {STRATEGY_LABELS[option.strategy]}
        </span>
      </div>

      {/* Metrics Row */}
      <div className="px-5 pb-4 grid grid-cols-4 gap-3">
        <div className="bg-slate-900/50 rounded-xl p-3 text-center">
          <div className="text-emerald-400 font-black text-lg">{option.totalPQP.toLocaleString()}</div>
          <div className="text-slate-500 text-xs mt-0.5">PQP Earned</div>
        </div>
        <div className="bg-slate-900/50 rounded-xl p-3 text-center">
          <div className="text-blue-400 font-black text-lg">
            {isAward ? `$${option.totalPrice}` : `$${option.totalPrice.toLocaleString()}`}
          </div>
          <div className="text-slate-500 text-xs mt-0.5">{isAward ? 'Taxes Only' : 'Est. Cost'}</div>
        </div>
        <div className="bg-slate-900/50 rounded-xl p-3 text-center">
          <div className={`font-black text-lg ${
            option.pqpPerDollar >= 1.5 ? 'text-amber-400' :
            option.pqpPerDollar >= 1.0 ? 'text-emerald-400' : 'text-slate-300'
          }`}>
            {option.pqpPerDollar.toFixed(2)}
          </div>
          <div className="text-slate-500 text-xs mt-0.5">PQP / $</div>
        </div>
        <div className="bg-slate-900/50 rounded-xl p-3 text-center">
          <div className="text-purple-400 font-black text-lg">{option.totalPQF}</div>
          <div className="text-slate-500 text-xs mt-0.5">PQF Segs</div>
        </div>
      </div>

      {/* Cabin & Distance Info */}
      <div className="px-5 pb-3 flex flex-wrap gap-2">
        {option.segments.map((seg, i) => (
          <div key={i} className="flex items-center gap-1.5 text-xs text-slate-400">
            <span className="text-blue-400 font-medium">{seg.origin}</span>
            <span>→</span>
            <span className="text-blue-400 font-medium">{seg.destination}</span>
            <span className="text-slate-600">·</span>
            <span>{CABIN_LABELS[seg.cabinClass]}</span>
            <span className="text-slate-600">·</span>
            <span>{seg.distanceMiles.toLocaleString()} mi</span>
          </div>
        ))}
        {option.totalAwardMiles > 0 && (
          <div className="flex items-center gap-1 text-xs text-slate-400">
            <Award className="w-3 h-3 text-amber-400" />
            <span>{option.totalAwardMiles.toLocaleString()} award miles earned</span>
          </div>
        )}
      </div>

      {/* Pros & Cons */}
      <div className="px-5 pb-4 grid grid-cols-2 gap-3">
        <div className="space-y-1">
          {option.pros.slice(0, 3).map((pro, i) => (
            <div key={i} className="flex items-start gap-1.5 text-xs text-emerald-400">
              <CheckCircle className="w-3 h-3 mt-0.5 shrink-0" />
              <span>{pro}</span>
            </div>
          ))}
        </div>
        <div className="space-y-1">
          {option.cons.slice(0, 3).map((con, i) => (
            <div key={i} className="flex items-start gap-1.5 text-xs text-red-400/80">
              <XCircle className="w-3 h-3 mt-0.5 shrink-0" />
              <span>{con}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Selected indicator */}
      {isSelected && (
        <div className="bg-blue-600/20 border-t border-blue-600/30 px-5 py-2 text-xs text-blue-400 font-medium text-center">
          ✓ Selected Strategy
        </div>
      )}
    </button>
  );
}
