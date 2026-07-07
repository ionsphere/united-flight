'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, Zap, TrendingUp, Globe, Award, CreditCard } from 'lucide-react';

interface StrategyItem {
  icon: React.ReactNode;
  title: string;
  badge: string;
  badgeColor: string;
  content: string;
  highlight?: string;
}

const STRATEGIES: StrategyItem[] = [
  {
    icon: <TrendingUp className="w-5 h-5 text-amber-400" />,
    title: 'PQP Head Start Bonus',
    badge: 'Auto-Applied',
    badgeColor: 'bg-amber-900/30 text-amber-400 border-amber-600/40',
    content: 'United gives existing status members a free PQP deposit in early February each year. Premier Silver gets 300 PQP, Gold gets 600 PQP, Platinum gets 1,000 PQP, Platinum Pro gets 1,500 PQP, and 1K members get 2,000 PQP. This reduces your effective target before you ever step on a plane.',
    highlight: 'Gold members need only 11,400 PQP instead of 12,000 thanks to the 600 PQP bonus!',
  },
  {
    icon: <Zap className="w-5 h-5 text-emerald-400" />,
    title: '30 PQF Segment Hack',
    badge: 'Drops PQP Req.',
    badgeColor: 'bg-emerald-900/30 text-emerald-400 border-emerald-600/40',
    content: 'Hitting 30 Premier Qualifying Flights (PQFs) in a calendar year drops the Gold PQP requirement from 12,000 down to 10,000. Every individual takeoff = 1 PQF. A round trip with one connection gives you 4 PQFs. Choose routing with layovers — SFO to a mid-size city via ORD or DEN piles up PQFs fast.',
    highlight: 'A few round trips with connections and you\'ve saved yourself $2,000 worth of cash fare requirements.',
  },
  {
    icon: <Globe className="w-5 h-5 text-blue-400" />,
    title: 'Star Alliance Partner Arbitrage',
    badge: '⭐ Best Strategy',
    badgeColor: 'bg-blue-900/30 text-blue-400 border-blue-600/40',
    content: 'Booking on a Preferred Partner (Lufthansa, Air Canada, ANA, Swiss, etc.) and crediting to MileagePlus earns PQP based on MILES FLOWN × cabin multiplier ÷ 5, NOT what you paid. Premium Economy earns 1.5x distance miles. A deeply discounted $1,200 Premium Economy round-trip to Europe (~12,000 miles) yields ~3,600 PQP. That\'s 3× better than a United cash ticket!',
    highlight: 'Preferred Partners: 1 PQP per 5 award miles earned. Economy=1x, Premium Economy=1.5x, Business/First=2x distance.',
  },
  {
    icon: <Award className="w-5 h-5 text-purple-400" />,
    title: 'Award Mile Redemption PQP',
    badge: 'Use Your Balance',
    badgeColor: 'bg-purple-900/30 text-purple-400 border-purple-600/40',
    content: 'When you redeem United award miles on United-operated flights, you earn 1 PQP for every 100 miles redeemed. A 100,000-mile award ticket to Tokyo gives you 1,000 PQP upon flying. This is great for topping off your final PQP gap while booking a trip you were already planning.',
    highlight: 'With 277,000 award miles, you could potentially earn 2,770 PQP from redemptions.',
  },
  {
    icon: <CreditCard className="w-5 h-5 text-slate-300" />,
    title: 'Credit Card Spend (Last Resort)',
    badge: 'Least Efficient',
    badgeColor: 'bg-slate-800 text-slate-400 border-slate-600',
    content: 'United co-branded credit cards earn 1 PQP for every $20 spent. To earn 12,000 PQP purely from spending, you\'d need $240,000 in annual purchases. This should be a supplement, not a primary strategy. However, any existing spend contributes passively.',
    highlight: 'Use CC spend as a supplement — let flying (especially on partners) do the heavy lifting.',
  },
];

export default function StrategyExplainer() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-5 space-y-3">
      <h3 className="text-white font-bold text-base">PQP Optimization Strategies</h3>
      <p className="text-slate-400 text-xs">Understanding these 5 strategies is the key to efficiently reaching your target status.</p>

      <div className="space-y-2">
        {STRATEGIES.map((s, i) => (
          <div key={i} className="border border-slate-700 rounded-xl overflow-hidden">
            <button
              onClick={() => setOpenIndex(openIndex === i ? null : i)}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-700/50 transition text-left"
            >
              {s.icon}
              <span className="text-white text-sm font-semibold flex-1">{s.title}</span>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${s.badgeColor}`}>
                {s.badge}
              </span>
              {openIndex === i ? (
                <ChevronUp className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              )}
            </button>
            {openIndex === i && (
              <div className="px-4 pb-4 space-y-2 border-t border-slate-700">
                <p className="text-slate-300 text-xs leading-relaxed pt-3">{s.content}</p>
                {s.highlight && (
                  <div className="bg-slate-900/50 rounded-lg p-2.5 border-l-2 border-blue-500">
                    <p className="text-blue-300 text-xs font-medium">{s.highlight}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
