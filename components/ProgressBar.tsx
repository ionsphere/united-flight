'use client';

import { TIER_REQUIREMENTS, PQP_HEAD_START } from '@/types';

interface ProgressBarProps {
  currentPQP: number;
  currentPQF: number;
  currentStatus: string;
  targetTier: string;
  projectedPQP?: number;
  projectedPQF?: number;
}

export default function ProgressBar({
  currentPQP,
  currentPQF,
  currentStatus,
  targetTier,
  projectedPQP = 0,
  projectedPQF = 0,
}: ProgressBarProps) {
  const headStart = PQP_HEAD_START[currentStatus] ?? 0;
  const tier = TIER_REQUIREMENTS.find(t => t.tier === targetTier);
  if (!tier) return null;

  const effectivePQP = currentPQP + headStart;
  const willHitPQF = (currentPQF + projectedPQF) >= tier.pqfRequired;
  const pqpTarget = willHitPQF && tier.pqfRequired > 0 ? tier.pqpWithPQF : tier.pqpOnly;
  const projectedTotal = effectivePQP + projectedPQP;

  const pqpPct = Math.min(100, (projectedTotal / pqpTarget) * 100);
  const currentPct = Math.min(100, (effectivePQP / pqpTarget) * 100);
  const pqfPct = tier.pqfRequired > 0 ? Math.min(100, ((currentPQF + projectedPQF) / tier.pqfRequired) * 100) : 100;

  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-white font-bold text-base">
          Progress to {tier.displayName}
        </h3>
        <span
          className="text-xs font-bold px-2.5 py-1 rounded-full border"
          style={{ color: tier.color, borderColor: tier.color + '50', background: tier.color + '15' }}
        >
          {tier.displayName}
        </span>
      </div>

      {/* PQP Bar */}
      <div>
        <div className="flex justify-between text-xs mb-1.5">
          <span className="text-slate-400 font-medium">PQP Progress</span>
          <span className="text-white">
            <span className="font-bold text-blue-400">{projectedTotal.toLocaleString()}</span>
            <span className="text-slate-500"> / {pqpTarget.toLocaleString()}</span>
          </span>
        </div>
        <div className="h-3 bg-slate-900 rounded-full overflow-hidden">
          {/* Current bar */}
          <div className="relative h-full">
            <div
              className="absolute h-full bg-blue-600/50 rounded-full transition-all duration-500"
              style={{ width: `${currentPct}%` }}
            />
            {/* Projected bar */}
            <div
              className="absolute h-full bg-blue-500 rounded-full transition-all duration-500"
              style={{ width: `${pqpPct}%` }}
            />
          </div>
        </div>
        <div className="flex justify-between text-xs mt-1">
          <span className="text-slate-500">
            Current: {effectivePQP.toLocaleString()}
            {headStart > 0 && <span className="text-amber-400 ml-1">(+{headStart} head start)</span>}
          </span>
          {projectedPQP > 0 && (
            <span className="text-blue-400">+{projectedPQP.toLocaleString()} projected</span>
          )}
        </div>
      </div>

      {/* PQF Bar */}
      {tier.pqfRequired > 0 && (
        <div>
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-slate-400 font-medium">PQF Segments</span>
            <span className="text-white">
              <span className="font-bold text-emerald-400">{currentPQF + projectedPQF}</span>
              <span className="text-slate-500"> / {tier.pqfRequired}</span>
            </span>
          </div>
          <div className="h-3 bg-slate-900 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-500"
              style={{ width: `${pqfPct}%` }}
            />
          </div>
          {willHitPQF && projectedPQF > 0 && (
            <p className="text-xs text-emerald-400 mt-1">
              ✓ PQF threshold met! PQP requirement drops to {tier.pqpWithPQF.toLocaleString()}
            </p>
          )}
          {!willHitPQF && (
            <p className="text-xs text-slate-500 mt-1">
              {tier.pqfRequired - currentPQF - projectedPQF} more segments needed to unlock lower PQP threshold
            </p>
          )}
        </div>
      )}

      {/* Completion Status */}
      {projectedTotal >= pqpTarget && (
        <div className="bg-emerald-900/30 border border-emerald-700/50 rounded-xl p-3 text-center">
          <p className="text-emerald-400 font-bold text-sm">🎉 This trip qualifies you for {tier.displayName}!</p>
        </div>
      )}
    </div>
  );
}
