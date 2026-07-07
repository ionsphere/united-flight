'use client';

import { UserStatus, TIER_REQUIREMENTS, PQP_HEAD_START } from '@/types';
import { Award, TrendingUp, CreditCard, Star } from 'lucide-react';

interface StatusPanelProps {
  status: UserStatus;
  onChange: (status: UserStatus) => void;
}

export default function StatusPanel({ status, onChange }: StatusPanelProps) {
  const update = (field: keyof UserStatus, value: number | string) => {
    onChange({ ...status, [field]: value });
  };

  const headStart = PQP_HEAD_START[status.currentTierStatus] ?? 0;
  const tierColors: Record<string, string> = {
    none: 'text-slate-400',
    silver: 'text-slate-300',
    gold: 'text-amber-400',
    platinum: 'text-slate-200',
    platinum_pro: 'text-purple-400',
    '1k': 'text-yellow-400',
  };

  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-5 space-y-4">
      <h3 className="text-white font-bold text-base flex items-center gap-2">
        <Star className="w-4 h-4 text-amber-400" />
        Your Current Status
      </h3>

      {/* Current Tier */}
      <div>
        <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">
          Current MileagePlus Tier
        </label>
        <select
          value={status.currentTierStatus}
          onChange={e => update('currentTierStatus', e.target.value)}
          className="w-full bg-slate-900 border border-slate-600 text-white rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500"
        >
          <option value="none">No Status</option>
          <option value="silver">Premier Silver</option>
          <option value="gold">Premier Gold</option>
          <option value="platinum">Premier Platinum</option>
          <option value="platinum_pro">Premier Platinum Pro</option>
          <option value="1k">Premier 1K</option>
        </select>
        {headStart > 0 && (
          <p className="text-xs text-amber-400 mt-1 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            +{headStart.toLocaleString()} PQP head start bonus applied!
          </p>
        )}
      </div>

      {/* PQP & PQF Progress */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">
            PQP Earned (YTD)
          </label>
          <input
            type="number"
            min={0}
            value={status.currentPQP}
            onChange={e => update('currentPQP', Number(e.target.value))}
            className="w-full bg-slate-900 border border-slate-600 text-white rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">
            PQF Segments (YTD)
          </label>
          <input
            type="number"
            min={0}
            value={status.currentPQF}
            onChange={e => update('currentPQF', Number(e.target.value))}
            className="w-full bg-slate-900 border border-slate-600 text-white rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Award Miles Balance */}
      <div>
        <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide flex items-center gap-1">
          <Award className="w-3 h-3" />
          Award Miles Balance
        </label>
        <input
          type="number"
          min={0}
          value={status.awardMilesBalance}
          onChange={e => update('awardMilesBalance', Number(e.target.value))}
          className="w-full bg-slate-900 border border-slate-600 text-white rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500"
          placeholder="e.g. 277000"
        />
        {status.awardMilesBalance > 0 && (
          <p className="text-xs text-blue-400 mt-1">
            ≈ {Math.floor(status.awardMilesBalance / 100).toLocaleString()} PQP potential from award flights
          </p>
        )}
      </div>

      {/* Credit Card Spend */}
      <div>
        <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide flex items-center gap-1">
          <CreditCard className="w-3 h-3" />
          Annual CC Spend ($)
        </label>
        <input
          type="number"
          min={0}
          value={status.creditCardSpendYTD}
          onChange={e => update('creditCardSpendYTD', Number(e.target.value))}
          className="w-full bg-slate-900 border border-slate-600 text-white rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500"
          placeholder="e.g. 24000"
        />
        {status.creditCardSpendYTD > 0 && (
          <p className="text-xs text-slate-400 mt-1">
            +{Math.floor(status.creditCardSpendYTD / 20).toLocaleString()} PQP from CC spend (@1 PQP / $20)
          </p>
        )}
      </div>
    </div>
  );
}
