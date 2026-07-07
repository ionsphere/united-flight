/**
 * PQP (Premier Qualifying Points) Calculation Engine
 * 
 * Rules:
 * 1. United flights: 1 PQP per $1 spent on base fare (not taxes/fees)
 *    - Basic Economy (N class): 0 PQP
 *    - Discounted Economy (K,G,S): 0.5x PQP per dollar
 *    - Standard Economy/PE/Business/First: 1x PQP per dollar
 * 
 * 2. Preferred Partners: PQP = Award Miles Earned / 5
 *    - Award miles earned based on distance + cabin multiplier
 *    - Economy: 1x distance miles
 *    - Premium Economy: 1.5x
 *    - Business: 2x
 *    - First: 2x
 * 
 * 3. Award ticket redemptions on United: 1 PQP per 100 miles redeemed
 * 
 * 4. Credit card spend: 1 PQP per $20 spent
 * 
 * 5. PQP Head Start: Automatic bonus for existing status holders
 */

import { getDistanceBetween, getAirport } from './airports';
import { 
  CabinClass, 
  AirlineType, 
  FlightOption, 
  FlightSegment,
  OptimizationRequest,
  OptimizationResult,
  TIER_REQUIREMENTS,
  PQP_HEAD_START,
  PREFERRED_PARTNERS,
  TierRequirement,
} from '../types';

// Cabin class mile multipliers for partner airlines
const PARTNER_CABIN_MULTIPLIERS: Record<CabinClass, number> = {
  economy: 1.0,
  premium_economy: 1.5,
  business: 2.0,
  first: 2.0,
};

// Typical price estimates by cabin class (per 1000 miles, round trip)
const PRICE_PER_1000MI: Record<CabinClass, { united: number; partner: number }> = {
  economy: { united: 120, partner: 90 },
  premium_economy: { united: 350, partner: 250 },
  business: { united: 800, partner: 500 },
  first: { united: 1200, partner: 900 },
};

// Known hub airports for United (for connection routing)
const UNITED_HUBS = ['ORD', 'EWR', 'IAH', 'DEN', 'SFO', 'LAX', 'IAD'];

export function calculateUnitedPQP(
  baseFare: number,
  fareClass: string = 'Y'
): number {
  const fc = fareClass.toUpperCase();
  if (fc === 'N') return 0; // Basic Economy - no PQP
  if (['K', 'G', 'S'].includes(fc)) return Math.floor(baseFare * 0.5);
  return Math.floor(baseFare); // 1:1 for standard fares
}

export function calculatePartnerPQP(
  distanceMiles: number,
  cabinClass: CabinClass,
  fareClass: string = 'Y'
): { awardMiles: number; pqp: number } {
  const multiplier = PARTNER_CABIN_MULTIPLIERS[cabinClass];
  const awardMiles = Math.floor(distanceMiles * multiplier);
  const pqp = Math.floor(awardMiles / 5);
  return { awardMiles, pqp };
}

export function calculateAwardTicketPQP(milesRedeemed: number): number {
  return Math.floor(milesRedeemed / 100);
}

export function getPQPFromCreditCardSpend(dollarSpent: number): number {
  return Math.floor(dollarSpent / 20);
}

export function getTierRequirement(tier: string): TierRequirement | undefined {
  return TIER_REQUIREMENTS.find(t => t.tier === tier);
}

export function getHeadStart(currentStatus: string): number {
  return PQP_HEAD_START[currentStatus] ?? 0;
}

export function calculateEffectivePQPNeeded(
  targetTier: string,
  currentPQP: number,
  currentPQF: number,
  currentStatus: string,
  useSegmentPath: boolean = true
): { pqpNeeded: number; pqfNeeded: number; headStart: number; effectiveTotal: number } {
  const tier = getTierRequirement(targetTier);
  if (!tier) return { pqpNeeded: 0, pqfNeeded: 0, headStart: 0, effectiveTotal: 0 };

  const headStart = getHeadStart(currentStatus);
  const adjustedCurrentPQP = currentPQP + headStart;

  let totalPQPRequired: number;
  let pqfNeeded = 0;

  if (useSegmentPath && tier.pqfRequired > 0) {
    // Use the segment path (lower PQP requirement)
    totalPQPRequired = tier.pqpWithPQF;
    pqfNeeded = Math.max(0, tier.pqfRequired - currentPQF);
  } else {
    totalPQPRequired = tier.pqpOnly;
  }

  const pqpNeeded = Math.max(0, totalPQPRequired - adjustedCurrentPQP);

  return {
    pqpNeeded,
    pqfNeeded,
    headStart,
    effectiveTotal: totalPQPRequired,
  };
}

export function estimateFlightPrice(
  distanceMiles: number,
  cabinClass: CabinClass,
  airlineType: AirlineType,
  isRoundTrip: boolean = true
): number {
  const rates = PRICE_PER_1000MI[cabinClass];
  const rate = airlineType === 'united' ? rates.united : rates.partner;
  const basePrice = Math.round((distanceMiles / 1000) * rate);
  return isRoundTrip ? basePrice * 2 : basePrice;
}

// Generate route options between two airports
export function generateRouteOptions(
  origin: string,
  destination: string,
  cabinClass: CabinClass,
  isRoundTrip: boolean = true
): { airline: string; airlineType: AirlineType; segments: Array<{ from: string; to: string; via?: string }> }[] {
  const directDistance = getDistanceBetween(origin, destination);
  const options = [];

  // Option 1: Direct United flight
  options.push({
    airline: 'UA',
    airlineType: 'united' as AirlineType,
    segments: [{ from: origin, to: destination }],
  });

  // Option 2: United with connection via hub (if not already connecting)
  if (directDistance > 1000) {
    const originAirport = getAirport(origin);
    const destAirport = getAirport(destination);
    
    // Find a suitable hub
    for (const hub of UNITED_HUBS) {
      if (hub !== origin && hub !== destination) {
        const hubAirport = getAirport(hub);
        if (!hubAirport || !originAirport || !destAirport) continue;
        
        // Only add hub connection if it's somewhat logical
        const d1 = getDistanceBetween(origin, hub);
        const d2 = getDistanceBetween(hub, destination);
        if (d1 + d2 < directDistance * 1.8) {
          options.push({
            airline: 'UA',
            airlineType: 'united' as AirlineType,
            segments: [{ from: origin, to: destination, via: hub }],
          });
          break;
        }
      }
    }
  }

  // Option 3: Preferred Partner (Air Canada, Lufthansa, ANA, etc.)
  // Select relevant partner based on destination
  const destAirport = getAirport(destination);
  if (destAirport) {
    let partnerAirline = '';
    let partnerAirlineType: AirlineType = 'preferred_partner';
    
    if (['CA', 'US'].includes(destAirport.country)) {
      partnerAirline = 'AC'; // Air Canada for North America
    } else if (['DE', 'AT', 'CH', 'BE', 'PT', 'ES', 'IT', 'FR', 'GB', 'SE', 'NO', 'DK', 'FI', 'NL'].includes(destAirport.country)) {
      partnerAirline = 'LH'; // Lufthansa for Europe
    } else if (['JP', 'KR', 'SG', 'AU', 'NZ', 'CN', 'HK', 'TW'].includes(destAirport.country)) {
      partnerAirline = 'NH'; // ANA for Asia Pacific
    } else if (['IN'].includes(destAirport.country)) {
      partnerAirline = 'AI'; // Air India
    } else if (['TR'].includes(destAirport.country)) {
      partnerAirline = 'TK'; // Turkish
    } else if (['AE', 'QA', 'SA'].includes(destAirport.country)) {
      partnerAirline = 'TK'; // Turkish for Middle East
    } else if (['BR', 'AR', 'CO', 'PE'].includes(destAirport.country)) {
      partnerAirline = 'AV'; // Avianca for South America
    } else if (['MX', 'PA'].includes(destAirport.country)) {
      partnerAirline = 'CM'; // Copa for Central America
    } else if (['ZA', 'ET', 'EG'].includes(destAirport.country)) {
      partnerAirline = 'ET'; // Ethiopian for Africa
    } else {
      partnerAirline = 'LH'; // Default to Lufthansa
    }
    
    if (partnerAirline) {
      options.push({
        airline: partnerAirline,
        airlineType: partnerAirlineType,
        segments: [{ from: origin, to: destination }],
      });
    }
  }

  return options;
}

interface SegmentDetails {
  from: string;
  to: string;
  distanceMiles: number;
  price: number;
  pqp: number;
  pqf: number;
  awardMiles: number;
}

export function buildFlightOptions(
  request: OptimizationRequest,
  pqpNeeded: number
): FlightOption[] {
  const { origin, destination, preferredCabin, useAwardMiles } = request;
  const isRoundTrip = !!request.returnDate || true; // default to round trip
  const directDistance = getDistanceBetween(origin, destination);
  const totalDistance = isRoundTrip ? directDistance * 2 : directDistance;

  const options: FlightOption[] = [];

  // ---- OPTION 1: Direct United Cash Fare ----
  {
    const price = estimateFlightPrice(directDistance, preferredCabin, 'united', isRoundTrip);
    const pqp = calculateUnitedPQP(price * 0.85); // ~85% of ticket is base fare
    const pqf = isRoundTrip ? 2 : 1;

    options.push({
      id: 'united-direct',
      segments: [{
        id: 'ua-1',
        origin,
        destination,
        airline: 'UA',
        airlineType: 'united',
        cabinClass: preferredCabin,
        fareClass: 'Y',
        price,
        distanceMiles: totalDistance,
        awardMilesEarned: Math.floor(totalDistance * 1.5),
        pqpEarned: pqp,
        pqfCount: pqf,
        isAwardTicket: false,
      }],
      totalPrice: price,
      totalPQP: pqp,
      totalPQF: pqf,
      totalAwardMiles: Math.floor(totalDistance * 1.5),
      pqpPerDollar: pqp / price,
      pqpFromAwardMiles: 0,
      description: `Direct United ${isRoundTrip ? 'round-trip' : 'one-way'} ${origin} → ${destination}`,
      pros: [
        'Simple booking through United.com',
        'Earns at 1 PQP per $1 spent',
        'Contributes to PQF segment count',
        'Full MileagePlus award miles',
      ],
      cons: [
        `Costs $${price.toLocaleString()} for ${pqp} PQP`,
        `Rate: ${(pqp / price).toFixed(2)} PQP per dollar`,
        'May not be most cost-effective for PQP',
      ],
      strategy: 'direct_united',
    });
  }

  // ---- OPTION 2: United with connection (more PQF) ----
  if (directDistance > 500) {
    const hub = UNITED_HUBS.find(h => h !== origin && h !== destination) || 'ORD';
    const d1 = getDistanceBetween(origin, hub);
    const d2 = getDistanceBetween(hub, destination);
    const connectionDistance = (d1 + d2) * (isRoundTrip ? 2 : 1);
    const price = estimateFlightPrice(connectionDistance / (isRoundTrip ? 2 : 1) * 1.05, preferredCabin, 'united', isRoundTrip);
    const pqp = calculateUnitedPQP(price * 0.85);
    const pqf = isRoundTrip ? 4 : 2; // 2 segments each way

    options.push({
      id: 'united-connection',
      segments: [{
        id: 'ua-2a',
        origin,
        destination: hub,
        airline: 'UA',
        airlineType: 'united',
        cabinClass: preferredCabin,
        fareClass: 'Y',
        price: price * 0.4,
        distanceMiles: d1 * (isRoundTrip ? 2 : 1),
        awardMilesEarned: Math.floor(d1 * 1.5 * (isRoundTrip ? 2 : 1)),
        pqpEarned: Math.floor(price * 0.85 * 0.4),
        pqfCount: isRoundTrip ? 2 : 1,
        isAwardTicket: false,
      }, {
        id: 'ua-2b',
        origin: hub,
        destination,
        airline: 'UA',
        airlineType: 'united',
        cabinClass: preferredCabin,
        fareClass: 'Y',
        price: price * 0.6,
        distanceMiles: d2 * (isRoundTrip ? 2 : 1),
        awardMilesEarned: Math.floor(d2 * 1.5 * (isRoundTrip ? 2 : 1)),
        pqpEarned: Math.floor(price * 0.85 * 0.6),
        pqfCount: isRoundTrip ? 2 : 1,
        isAwardTicket: false,
      }],
      totalPrice: price,
      totalPQP: pqp,
      totalPQF: pqf,
      totalAwardMiles: Math.floor(connectionDistance * 1.5),
      pqpPerDollar: pqp / price,
      pqpFromAwardMiles: 0,
      description: `United ${isRoundTrip ? 'round-trip' : 'one-way'} ${origin} → ${hub} → ${destination}`,
      pros: [
        `Earns ${pqf} PQF segments (vs. ${isRoundTrip ? 2 : 1} direct)`,
        'Faster path to 30 PQF threshold',
        'Slight premium for extra segments',
      ],
      cons: [
        'Longer travel time due to connection',
        `Marginally higher price: $${price.toLocaleString()}`,
      ],
      strategy: 'direct_united',
    });
  }

  // ---- OPTION 3: Preferred Partner (Star Alliance) ----
  {
    const destAirport = getAirport(destination);
    let partnerCode = 'LH';
    let partnerName = 'Lufthansa';
    
    if (destAirport) {
      if (['CA'].includes(destAirport.country)) { partnerCode = 'AC'; partnerName = 'Air Canada'; }
      else if (['JP', 'AU', 'NZ', 'SG'].includes(destAirport.country)) { partnerCode = 'NH'; partnerName = 'ANA'; }
      else if (['IN'].includes(destAirport.country)) { partnerCode = 'AI'; partnerName = 'Air India'; }
      else if (['TR'].includes(destAirport.country)) { partnerCode = 'TK'; partnerName = 'Turkish Airlines'; }
      else if (['BR', 'AR', 'CO'].includes(destAirport.country)) { partnerCode = 'AV'; partnerName = 'Avianca'; }
      else if (['MX', 'PA'].includes(destAirport.country)) { partnerCode = 'CM'; partnerName = 'Copa Airlines'; }
      else if (['ZA', 'ET'].includes(destAirport.country)) { partnerCode = 'ET'; partnerName = 'Ethiopian Airlines'; }
    }

    const price = estimateFlightPrice(directDistance, preferredCabin, 'preferred_partner', isRoundTrip);
    const { awardMiles, pqp } = calculatePartnerPQP(totalDistance, preferredCabin);
    const pqf = isRoundTrip ? 2 : 1;
    const pqpEfficiency = pqp / price;

    options.push({
      id: 'partner-airline',
      segments: [{
        id: 'pa-1',
        origin,
        destination,
        airline: partnerCode,
        airlineType: 'preferred_partner',
        cabinClass: preferredCabin,
        fareClass: preferredCabin === 'economy' ? 'M' : preferredCabin === 'business' ? 'J' : 'W',
        price,
        distanceMiles: totalDistance,
        awardMilesEarned: awardMiles,
        pqpEarned: pqp,
        pqfCount: pqf,
        isAwardTicket: false,
      }],
      totalPrice: price,
      totalPQP: pqp,
      totalPQF: pqf,
      totalAwardMiles: awardMiles,
      pqpPerDollar: pqpEfficiency,
      pqpFromAwardMiles: 0,
      description: `${partnerName} (${partnerCode}) ${isRoundTrip ? 'round-trip' : 'one-way'} credited to MileagePlus`,
      pros: [
        `PQP based on distance (${totalDistance.toLocaleString()} miles × cabin multiplier), not just price paid`,
        `Earns ${pqp.toLocaleString()} PQP for $${price.toLocaleString()} — ${pqpEfficiency.toFixed(2)} PQP/$`,
        `Often cheaper than equivalent United cabin`,
        'Partner discounted fares can yield MUCH higher PQP/$ ratio',
      ],
      cons: [
        'Must book on partner and add MileagePlus number',
        'Fewer flight choices/routes',
        'Check partner fare class eligibility for full credit',
      ],
      strategy: 'partner_airline',
    });

    // Premium Economy partner (specifically highlighted as best strategy)
    if (preferredCabin !== 'premium_economy' && directDistance > 2000) {
      const pePriceEstimate = estimateFlightPrice(directDistance, 'premium_economy', 'preferred_partner', isRoundTrip);
      const { awardMiles: peAwardMiles, pqp: pePQP } = calculatePartnerPQP(totalDistance, 'premium_economy');

      options.push({
        id: 'partner-premium-economy',
        segments: [{
          id: 'pa-pe-1',
          origin,
          destination,
          airline: partnerCode,
          airlineType: 'preferred_partner',
          cabinClass: 'premium_economy',
          fareClass: 'W',
          price: pePriceEstimate,
          distanceMiles: totalDistance,
          awardMilesEarned: peAwardMiles,
          pqpEarned: pePQP,
          pqfCount: pqf,
          isAwardTicket: false,
        }],
        totalPrice: pePriceEstimate,
        totalPQP: pePQP,
        totalPQF: pqf,
        totalAwardMiles: peAwardMiles,
        pqpPerDollar: pePQP / pePriceEstimate,
        pqpFromAwardMiles: 0,
        description: `${partnerName} Premium Economy (Best PQP/$ Strategy)`,
        pros: [
          '⭐ BEST STRATEGY: 1.5x distance miles = high PQP yield',
          `Earns ${pePQP.toLocaleString()} PQP for $${pePriceEstimate.toLocaleString()}`,
          `${(pePQP / pePriceEstimate).toFixed(2)} PQP per dollar — beats United cash fares`,
          'Discounted PE fares on international partners can cost ~$1,200',
          'Business comfort at economy-ish prices on many partners',
        ],
        cons: [
          'Requires searching partner airline websites',
          'Availability varies by route and season',
          'Must verify fare class earns full partner PQP credit',
        ],
        strategy: 'partner_airline',
      });
    }
  }

  // ---- OPTION 4: Award Redemption (if user has miles) ----
  if (useAwardMiles && request.userStatus.awardMilesBalance > 0) {
    const balance = request.userStatus.awardMilesBalance;
    // Estimate award ticket cost in miles (roughly 35k for domestic, 70k for international round trip)
    const awardMilesNeeded = directDistance > 3000 ? 100000 : directDistance > 1000 ? 70000 : 35000;
    const milesAvailable = Math.min(balance, awardMilesNeeded);
    const pqpFromAward = calculateAwardTicketPQP(milesAvailable);
    const cashCost = directDistance > 3000 ? 200 : 120; // taxes/fees only

    if (balance >= awardMilesNeeded * 0.7) {
      options.push({
        id: 'award-redemption',
        segments: [{
          id: 'aw-1',
          origin,
          destination,
          airline: 'UA',
          airlineType: 'united',
          cabinClass: preferredCabin,
          fareClass: 'X', // award class
          price: cashCost,
          distanceMiles: totalDistance,
          awardMilesEarned: 0,
          pqpEarned: pqpFromAward,
          pqfCount: isRoundTrip ? 2 : 1,
          isAwardTicket: true,
          awardMilesUsed: awardMilesNeeded,
        }],
        totalPrice: cashCost,
        totalPQP: pqpFromAward,
        totalPQF: isRoundTrip ? 2 : 1,
        totalAwardMiles: -awardMilesNeeded,
        pqpPerDollar: pqpFromAward / cashCost,
        pqpFromAwardMiles: pqpFromAward,
        description: `Award Ticket using ~${awardMilesNeeded.toLocaleString()} miles (taxes only: $${cashCost})`,
        pros: [
          `Earns ${pqpFromAward.toLocaleString()} PQP from miles used (1 PQP per 100 miles)`,
          `Low cash outlay ($${cashCost} in taxes/fees only)`,
          `Convert your ${balance.toLocaleString()} mile balance to PQP progress`,
          'Good for "topping up" final PQP gap',
        ],
        cons: [
          `Depletes award mile balance by ${awardMilesNeeded.toLocaleString()} miles`,
          `Only ${pqpFromAward.toLocaleString()} PQP — less efficient than partner airlines`,
          'Best as supplementary strategy, not primary',
        ],
        strategy: 'award_redemption',
      });
    }
  }

  // Sort by PQP per dollar (best efficiency first)
  options.sort((a, b) => b.pqpPerDollar - a.pqpPerDollar);

  return options;
}

export function optimizeForPQP(request: OptimizationRequest): OptimizationResult {
  const { userStatus, targetTier } = request;
  const { currentPQP, currentPQF, currentTierStatus, awardMilesBalance } = userStatus;

  const progress = calculateEffectivePQPNeeded(
    targetTier,
    currentPQP,
    currentPQF,
    currentTierStatus,
    true
  );

  const recommendations = buildFlightOptions(request, progress.pqpNeeded);

  // Generate top strategy summary
  const topOption = recommendations[0];
  let topStrategy = '';
  let summary = '';

  if (topOption) {
    if (topOption.strategy === 'partner_airline') {
      topStrategy = '⭐ Partner Airline Premium Economy';
      summary = `Booking a ${topOption.description} credited to your MileagePlus account is your most efficient path. You earn PQP based on miles flown × cabin multiplier ÷ 5, not what you paid. This beats United cash fares significantly on long-haul routes.`;
    } else if (topOption.strategy === 'award_redemption') {
      topStrategy = '🏆 Award Miles Redemption';
      summary = `Using your ${awardMilesBalance.toLocaleString()} mile balance on a United award flight earns 1 PQP per 100 miles redeemed, with minimal cash outlay.`;
    } else {
      topStrategy = '✈️ Direct United Flight';
      summary = `A United cash fare earns 1 PQP per $1 spent. This is reliable and straightforward for building PQP and PQF simultaneously.`;
    }
  }

  return {
    request,
    currentProgress: {
      pqpNeeded: progress.pqpNeeded,
      pqfNeeded: progress.pqfNeeded,
      effectivePQPNeeded: progress.effectiveTotal,
      pqpFromHeadStart: progress.headStart,
    },
    recommendations,
    summary,
    topStrategy,
  };
}
