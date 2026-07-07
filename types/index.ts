// Core types for PQP Optimizer

export type CabinClass = 'economy' | 'premium_economy' | 'business' | 'first';
export type AirlineType = 'united' | 'preferred_partner' | 'other_star_alliance';

export interface Airport {
  code: string;
  name: string;
  city: string;
  country: string;
  lat: number;
  lon: number;
}

export interface FlightSegment {
  id: string;
  origin: string;
  destination: string;
  airline: string;
  airlineType: AirlineType;
  cabinClass: CabinClass;
  fareClass: string; // booking class letter
  price: number; // USD
  distanceMiles: number;
  awardMilesEarned: number;
  pqpEarned: number;
  pqfCount: number; // number of flight segments (1 per takeoff)
  isAwardTicket: boolean;
  awardMilesUsed?: number;
}

export interface FlightOption {
  id: string;
  segments: FlightSegment[];
  totalPrice: number;
  totalPQP: number;
  totalPQF: number;
  totalAwardMiles: number;
  pqpPerDollar: number;
  pqpFromAwardMiles: number; // PQP earned from redeeming award miles
  description: string;
  pros: string[];
  cons: string[];
  strategy: OptimizationStrategy;
}

export type OptimizationStrategy =
  | 'direct_united'
  | 'partner_airline'
  | 'award_redemption'
  | 'hybrid';

export interface UserStatus {
  currentPQP: number;
  currentPQF: number;
  currentTierStatus: 'none' | 'silver' | 'gold' | 'platinum' | 'platinum_pro' | '1k';
  awardMilesBalance: number;
  creditCardSpendYTD: number;
  pqpHeadStart: number; // auto-given based on status
}

export interface TierRequirement {
  tier: string;
  pqpOnly: number;       // PQP needed if no PQF requirement met
  pqpWithPQF: number;    // PQP needed when PQF requirement met
  pqfRequired: number;   // PQF needed to unlock lower PQP threshold
  displayName: string;
  color: string;
}

export interface OptimizationRequest {
  origin: string;
  destination: string;
  userStatus: UserStatus;
  targetTier: string;
  travelDate?: string;
  returnDate?: string;
  flexibleDates: boolean;
  includeConnections: boolean;
  maxBudget?: number;
  preferredCabin: CabinClass;
  useAwardMiles: boolean;
}

export interface OptimizationResult {
  request: OptimizationRequest;
  currentProgress: {
    pqpNeeded: number;
    pqfNeeded: number;
    effectivePQPNeeded: number; // after head start
    pqpFromHeadStart: number;
  };
  recommendations: FlightOption[];
  summary: string;
  topStrategy: string;
}

// Star Alliance Preferred Partners
export const PREFERRED_PARTNERS: Record<string, string> = {
  'AC': 'Air Canada',
  'LH': 'Lufthansa',
  'NH': 'ANA (All Nippon Airways)',
  'LX': 'Swiss International Air Lines',
  'OS': 'Austrian Airlines',
  'SN': 'Brussels Airlines',
  'TP': 'TAP Air Portugal',
  'SQ': 'Singapore Airlines',
  'TG': 'Thai Airways',
  'OZ': 'Asiana Airlines',
  'SK': 'Scandinavian Airlines',
  'AY': 'Finnair',
  'TK': 'Turkish Airlines',
  'MS': 'EgyptAir',
  'ET': 'Ethiopian Airlines',
  'SA': 'South African Airways',
  'AI': 'Air India',
  'NZ': 'Air New Zealand',
  'CM': 'Copa Airlines',
  'AV': 'Avianca',
  'UA': 'United Airlines',
};

// PQP earning rates by fare class for United
export const UNITED_FARE_CLASS_MULTIPLIERS: Record<string, number> = {
  // First / Polaris Business
  'P': 1, 'F': 1, 'A': 1, 'J': 1, 'C': 1, 'D': 1, 'Z': 1, 'O': 1,
  // Premium Economy / Economy Plus
  'W': 1, 'Y': 1, 'B': 1, 'M': 1, 'E': 1, 'U': 1, 'H': 1, 'Q': 1,
  'V': 1, 'T': 1, 'L': 1,
  // Basic Economy / Discounted
  'K': 0.5, 'G': 0.5, 'S': 0.5, 'N': 0, // N = no PQP
};

// Tier definitions
export const TIER_REQUIREMENTS: TierRequirement[] = [
  {
    tier: 'silver',
    displayName: 'Premier Silver',
    pqpOnly: 3000,
    pqpWithPQF: 3000,
    pqfRequired: 0,
    color: '#94a3b8',
  },
  {
    tier: 'gold',
    displayName: 'Premier Gold',
    pqpOnly: 12000,
    pqpWithPQF: 10000,
    pqfRequired: 30,
    color: '#f59e0b',
  },
  {
    tier: 'platinum',
    displayName: 'Premier Platinum',
    pqpOnly: 24000,
    pqpWithPQF: 20000,
    pqfRequired: 60,
    color: '#e2e8f0',
  },
  {
    tier: 'platinum_pro',
    displayName: 'Premier Platinum Pro',
    pqpOnly: 36000,
    pqpWithPQF: 28000,
    pqfRequired: 90,
    color: '#c084fc',
  },
  {
    tier: '1k',
    displayName: 'Premier 1K',
    pqpOnly: 54000,
    pqpWithPQF: 36000,
    pqfRequired: 120,
    color: '#fbbf24',
  },
];

// PQP Head Start amounts by current status
export const PQP_HEAD_START: Record<string, number> = {
  none: 0,
  silver: 300,
  gold: 600,
  platinum: 1000,
  platinum_pro: 1500,
  '1k': 2000,
};
