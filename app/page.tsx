'use client';

import { useState, useCallback } from 'react';
import AirportSearch from '@/components/AirportSearch';
import StatusPanel from '@/components/StatusPanel';
import ProgressBar from '@/components/ProgressBar';
import FlightCard from '@/components/FlightCard';
import PQPChart from '@/components/PQPChart';
import StrategyExplainer from '@/components/StrategyExplainer';
import { AirportData } from '@/lib/airports';
import { optimizeForPQP } from '@/lib/pqp-calculator';
import {
  OptimizationRequest,
  OptimizationResult,
  UserStatus,
  CabinClass,
  TIER_REQUIREMENTS,
  PQP_HEAD_START,
} from '@/types';
import { Plane, Search, Zap, ChevronDown, Info, SlidersHorizontal } from 'lucide-react';

const DEFAULT_STATUS: UserStatus = {
  currentPQP: 0,
  currentPQF: 0,
  currentTierStatus: 'gold',
  awardMilesBalance: 277000,
  creditCardSpendYTD: 24000,
  pqpHeadStart: 600,
};

export default function Home() {
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [userStatus, setUserStatus] = useState<UserStatus>(DEFAULT_STATUS);
  const [targetTier, setTargetTier] = useState('gold');
  const [preferredCabin, setPreferredCabin] = useState<CabinClass>('premium_economy');
  const [useAwardMiles, setUseAwardMiles] = useState(true);
  const [result, setResult] = useState<OptimizationResult | null>(null);
  const [selectedOptionId, setSelectedOptionId] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const handleOptimize = useCallback(() => {
    if (!origin || !destination) return;

    setLoading(true);
    setTimeout(() => {
      const request: OptimizationRequest = {
        origin,
        destination,
        userStatus,
        targetTier,
        preferredCabin,
        useAwardMiles,
        flexibleDates: true,
        includeConnections: true,
      };
      const res = optimizeForPQP(request);
      setResult(res);
      if (res.recommendations.length > 0) {
        setSelectedOptionId(res.recommendations[0].id);
      }
      setLoading(false);
    }, 600);
  }, [origin, destination, userStatus, targetTier, preferredCabin, useAwardMiles]);

  const selectedOption = result?.recommendations.find(r => r.id === selectedOptionId);

  const headStart = PQP_HEAD_START[userStatus.currentTierStatus] ?? 0;
  const ccPQP = Math.floor(userStatus.creditCardSpendYTD / 20);
  const totalCurrentPQP = userStatus.currentPQP + headStart + ccPQP;

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-white font-black text-lg leading-none">PQP Optimizer</h1>
              <p className="text-slate-400 text-xs">United MileagePlus Status Maximizer</p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-2 text-xs text-slate-400">
            <span className="px-2.5 py-1 bg-slate-800 rounded-full">MileagePlus Premier</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Hero Search Card */}
        <div className="bg-gradient-to-br from-blue-950/60 to-slate-900/80 border border-blue-800/30 rounded-3xl p-6 shadow-2xl">
          <div className="mb-5">
            <h2 className="text-2xl font-black text-white">Maximize Your PQP</h2>
            <p className="text-slate-400 text-sm mt-1">
              Find the most efficient way to earn Premier Qualifying Points for your next trip
            </p>
          </div>

          {/* Flight Search Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <AirportSearch
              label="From"
              value={origin}
              onChange={(code) => setOrigin(code)}
              placeholder="Origin airport"
            />
            <AirportSearch
              label="To"
              value={destination}
              onChange={(code) => setDestination(code)}
              placeholder="Destination airport"
            />

            {/* Target Tier */}
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1.5">Target Status Tier</label>
              <select
                value={targetTier}
                onChange={e => setTargetTier(e.target.value)}
                className="w-full bg-slate-800 border border-slate-600 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              >
                {TIER_REQUIREMENTS.map(t => (
                  <option key={t.tier} value={t.tier}>{t.displayName}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Cabin & Options Row */}
          <div className="flex flex-wrap gap-3 mb-5">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Preferred Cabin</label>
              <div className="flex gap-1.5">
                {(['economy', 'premium_economy', 'business', 'first'] as CabinClass[]).map(cabin => (
                  <button
                    key={cabin}
                    onClick={() => setPreferredCabin(cabin)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                      preferredCabin === cabin
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                    }`}
                  >
                    {cabin === 'premium_economy' ? 'Prem. Economy' : 
                     cabin.charAt(0).toUpperCase() + cabin.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-end gap-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <div
                  onClick={() => setUseAwardMiles(!useAwardMiles)}
                  className={`w-10 h-5 rounded-full transition ${
                    useAwardMiles ? 'bg-blue-600' : 'bg-slate-700'
                  } relative`}
                >
                  <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${
                    useAwardMiles ? 'left-5' : 'left-0.5'
                  }`} />
                </div>
                <span className="text-xs text-slate-400">Include award miles options</span>
              </label>
            </div>
          </div>

          {/* Optimize Button */}
          <button
            onClick={handleOptimize}
            disabled={!origin || !destination || loading}
            className={`w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-bold text-base transition-all duration-200 ${
              origin && destination && !loading
                ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Calculating optimal PQP routes...
              </>
            ) : (
              <>
                <Search className="w-5 h-5" />
                Optimize for PQP
              </>
            )}
          </button>
        </div>

        {/* Main Layout: Left Sidebar + Right Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Sidebar */}
          <div className="space-y-4">
            <StatusPanel status={userStatus} onChange={setUserStatus} />

            {result && (
              <ProgressBar
                currentPQP={totalCurrentPQP}
                currentPQF={userStatus.currentPQF}
                currentStatus={userStatus.currentTierStatus}
                targetTier={targetTier}
                projectedPQP={selectedOption?.totalPQP ?? 0}
                projectedPQF={selectedOption?.totalPQF ?? 0}
              />
            )}

            {!result && (
              <ProgressBar
                currentPQP={totalCurrentPQP}
                currentPQF={userStatus.currentPQF}
                currentStatus={userStatus.currentTierStatus}
                targetTier={targetTier}
              />
            )}
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-5">
            {result ? (
              <>
                {/* Summary Banner */}
                <div className="bg-gradient-to-r from-amber-900/30 to-blue-900/20 border border-amber-700/30 rounded-2xl p-4">
                  <div className="flex items-start gap-3">
                    <Zap className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-amber-300 font-bold text-sm">Top Strategy: {result.topStrategy}</p>
                      <p className="text-slate-300 text-xs mt-1 leading-relaxed">{result.summary}</p>
                    </div>
                  </div>
                </div>

                {/* PQP Gap Info */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-3 text-center">
                    <div className="text-red-400 font-black text-xl">{result.currentProgress.pqpNeeded.toLocaleString()}</div>
                    <div className="text-slate-500 text-xs mt-0.5">PQP Needed</div>
                  </div>
                  <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-3 text-center">
                    <div className="text-amber-400 font-black text-xl">{result.currentProgress.pqfNeeded}</div>
                    <div className="text-slate-500 text-xs mt-0.5">PQF Needed</div>
                  </div>
                  <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-3 text-center">
                    <div className="text-emerald-400 font-black text-xl">+{result.currentProgress.pqpFromHeadStart}</div>
                    <div className="text-slate-500 text-xs mt-0.5">Head Start PQP</div>
                  </div>
                </div>

                {/* Charts */}
                <PQPChart
                  options={result.recommendations}
                  selectedId={selectedOptionId}
                  onSelect={setSelectedOptionId}
                  pqpTarget={result.currentProgress.pqpNeeded}
                />

                {/* Flight Options */}
                <div>
                  <h3 className="text-white font-bold text-base mb-3 flex items-center gap-2">
                    <Plane className="w-4 h-4 text-blue-400" />
                    Flight Options ({result.recommendations.length} strategies)
                  </h3>
                  <div className="space-y-3">
                    {result.recommendations.map((option, i) => (
                      <FlightCard
                        key={option.id}
                        option={option}
                        rank={i + 1}
                        isSelected={selectedOptionId === option.id}
                        onSelect={() => setSelectedOptionId(option.id)}
                      />
                    ))}
                  </div>
                </div>
              </>
            ) : (
              /* Empty State */
              <div className="space-y-4">
                <div className="bg-slate-800/30 border border-slate-700/50 rounded-2xl p-8 text-center">
                  <div className="w-16 h-16 bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Plane className="w-8 h-8 text-blue-400" />
                  </div>
                  <h3 className="text-white font-bold text-lg mb-2">Enter a Flight Route</h3>
                  <p className="text-slate-400 text-sm max-w-md mx-auto">
                    Search for your upcoming trip and we'll calculate the best options to maximize your 
                    United Premier Qualifying Points — comparing United cash fares, Star Alliance partners, 
                    and award redemptions.
                  </p>
                </div>
                <StrategyExplainer />
              </div>
            )}

            {result && <StrategyExplainer />}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 mt-12 py-6 text-center">
        <p className="text-slate-500 text-xs">
          PQP Optimizer · Estimates based on United MileagePlus rules · Always verify current earning rates at united.com
        </p>
      </footer>
    </div>
  );
}
