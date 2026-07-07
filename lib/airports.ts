// Major airports database with coordinates for distance calculation
export interface AirportData {
  code: string;
  name: string;
  city: string;
  country: string;
  lat: number;
  lon: number;
}

export const AIRPORTS: AirportData[] = [
  // USA
  { code: 'SFO', name: 'San Francisco International', city: 'San Francisco', country: 'US', lat: 37.6213, lon: -122.3790 },
  { code: 'LAX', name: 'Los Angeles International', city: 'Los Angeles', country: 'US', lat: 33.9425, lon: -118.4081 },
  { code: 'ORD', name: "O'Hare International", city: 'Chicago', country: 'US', lat: 41.9742, lon: -87.9073 },
  { code: 'EWR', name: 'Newark Liberty International', city: 'New York', country: 'US', lat: 40.6895, lon: -74.1745 },
  { code: 'JFK', name: 'John F. Kennedy International', city: 'New York', country: 'US', lat: 40.6413, lon: -73.7781 },
  { code: 'IAH', name: 'George Bush Intercontinental', city: 'Houston', country: 'US', lat: 29.9902, lon: -95.3368 },
  { code: 'DEN', name: 'Denver International', city: 'Denver', country: 'US', lat: 39.8561, lon: -104.6737 },
  { code: 'SEA', name: 'Seattle-Tacoma International', city: 'Seattle', country: 'US', lat: 47.4502, lon: -122.3088 },
  { code: 'BOS', name: 'Logan International', city: 'Boston', country: 'US', lat: 42.3656, lon: -71.0096 },
  { code: 'MIA', name: 'Miami International', city: 'Miami', country: 'US', lat: 25.7959, lon: -80.2870 },
  { code: 'ATL', name: 'Hartsfield-Jackson Atlanta', city: 'Atlanta', country: 'US', lat: 33.6407, lon: -84.4277 },
  { code: 'DFW', name: 'Dallas/Fort Worth International', city: 'Dallas', country: 'US', lat: 32.8998, lon: -97.0403 },
  { code: 'PHX', name: 'Phoenix Sky Harbor', city: 'Phoenix', country: 'US', lat: 33.4373, lon: -112.0078 },
  { code: 'LAS', name: 'Harry Reid International', city: 'Las Vegas', country: 'US', lat: 36.0840, lon: -115.1537 },
  { code: 'MCO', name: 'Orlando International', city: 'Orlando', country: 'US', lat: 28.4312, lon: -81.3081 },
  { code: 'MSP', name: 'Minneapolis-Saint Paul International', city: 'Minneapolis', country: 'US', lat: 44.8848, lon: -93.2223 },
  { code: 'DTW', name: 'Detroit Metropolitan', city: 'Detroit', country: 'US', lat: 42.2125, lon: -83.3534 },
  { code: 'PHL', name: 'Philadelphia International', city: 'Philadelphia', country: 'US', lat: 39.8744, lon: -75.2424 },
  { code: 'IAD', name: 'Washington Dulles International', city: 'Washington DC', country: 'US', lat: 38.9531, lon: -77.4565 },
  { code: 'BWI', name: 'Baltimore/Washington International', city: 'Baltimore', country: 'US', lat: 39.1754, lon: -76.6683 },
  { code: 'PDX', name: 'Portland International', city: 'Portland', country: 'US', lat: 45.5887, lon: -122.5975 },
  { code: 'SAN', name: 'San Diego International', city: 'San Diego', country: 'US', lat: 32.7338, lon: -117.1933 },
  { code: 'AUS', name: 'Austin-Bergstrom International', city: 'Austin', country: 'US', lat: 30.1975, lon: -97.6664 },
  // Canada
  { code: 'YYZ', name: 'Toronto Pearson International', city: 'Toronto', country: 'CA', lat: 43.6777, lon: -79.6248 },
  { code: 'YVR', name: 'Vancouver International', city: 'Vancouver', country: 'CA', lat: 49.1947, lon: -123.1792 },
  { code: 'YUL', name: 'Montréal-Trudeau International', city: 'Montreal', country: 'CA', lat: 45.4706, lon: -73.7408 },
  { code: 'YYC', name: 'Calgary International', city: 'Calgary', country: 'CA', lat: 51.1315, lon: -114.0106 },
  // Europe
  { code: 'LHR', name: 'Heathrow Airport', city: 'London', country: 'GB', lat: 51.4775, lon: -0.4614 },
  { code: 'CDG', name: 'Charles de Gaulle Airport', city: 'Paris', country: 'FR', lat: 49.0097, lon: 2.5479 },
  { code: 'FRA', name: 'Frankfurt Airport', city: 'Frankfurt', country: 'DE', lat: 50.0379, lon: 8.5622 },
  { code: 'AMS', name: 'Amsterdam Airport Schiphol', city: 'Amsterdam', country: 'NL', lat: 52.3105, lon: 4.7683 },
  { code: 'MUC', name: 'Munich Airport', city: 'Munich', country: 'DE', lat: 48.3538, lon: 11.7861 },
  { code: 'ZRH', name: 'Zurich Airport', city: 'Zurich', country: 'CH', lat: 47.4647, lon: 8.5492 },
  { code: 'VIE', name: 'Vienna International Airport', city: 'Vienna', country: 'AT', lat: 48.1103, lon: 16.5697 },
  { code: 'BRU', name: 'Brussels Airport', city: 'Brussels', country: 'BE', lat: 50.9010, lon: 4.4844 },
  { code: 'CPH', name: 'Copenhagen Airport', city: 'Copenhagen', country: 'DK', lat: 55.6180, lon: 12.6560 },
  { code: 'ARN', name: 'Stockholm Arlanda Airport', city: 'Stockholm', country: 'SE', lat: 59.6519, lon: 17.9186 },
  { code: 'OSL', name: 'Oslo Gardermoen Airport', city: 'Oslo', country: 'NO', lat: 60.1939, lon: 11.1004 },
  { code: 'HEL', name: 'Helsinki Vantaa Airport', city: 'Helsinki', country: 'FI', lat: 60.3172, lon: 24.9633 },
  { code: 'LIS', name: 'Lisbon Humberto Delgado Airport', city: 'Lisbon', country: 'PT', lat: 38.7813, lon: -9.1359 },
  { code: 'IST', name: 'Istanbul Airport', city: 'Istanbul', country: 'TR', lat: 41.2753, lon: 28.7519 },
  { code: 'FCO', name: 'Rome Fiumicino Airport', city: 'Rome', country: 'IT', lat: 41.7999, lon: 12.2462 },
  { code: 'BCN', name: 'Barcelona El Prat Airport', city: 'Barcelona', country: 'ES', lat: 41.2974, lon: 2.0833 },
  { code: 'MAD', name: 'Adolfo Suárez Madrid–Barajas', city: 'Madrid', country: 'ES', lat: 40.4983, lon: -3.5676 },
  // Asia Pacific
  { code: 'NRT', name: 'Narita International Airport', city: 'Tokyo', country: 'JP', lat: 35.7720, lon: 140.3929 },
  { code: 'HND', name: 'Tokyo Haneda Airport', city: 'Tokyo', country: 'JP', lat: 35.5494, lon: 139.7798 },
  { code: 'ICN', name: 'Incheon International Airport', city: 'Seoul', country: 'KR', lat: 37.4691, lon: 126.4505 },
  { code: 'PEK', name: 'Beijing Capital International', city: 'Beijing', country: 'CN', lat: 40.0799, lon: 116.6031 },
  { code: 'PVG', name: 'Shanghai Pudong International', city: 'Shanghai', country: 'CN', lat: 31.1443, lon: 121.8083 },
  { code: 'HKG', name: 'Hong Kong International Airport', city: 'Hong Kong', country: 'HK', lat: 22.3080, lon: 113.9185 },
  { code: 'SIN', name: 'Singapore Changi Airport', city: 'Singapore', country: 'SG', lat: 1.3644, lon: 103.9915 },
  { code: 'BKK', name: 'Suvarnabhumi Airport', city: 'Bangkok', country: 'TH', lat: 13.6900, lon: 100.7501 },
  { code: 'SYD', name: 'Sydney Kingsford Smith Airport', city: 'Sydney', country: 'AU', lat: -33.9399, lon: 151.1753 },
  { code: 'MEL', name: 'Melbourne Airport', city: 'Melbourne', country: 'AU', lat: -37.6690, lon: 144.8410 },
  { code: 'AKL', name: 'Auckland Airport', city: 'Auckland', country: 'NZ', lat: -37.0082, lon: 174.7850 },
  { code: 'DEL', name: 'Indira Gandhi International', city: 'Delhi', country: 'IN', lat: 28.5562, lon: 77.1000 },
  { code: 'BOM', name: 'Chhatrapati Shivaji Maharaj', city: 'Mumbai', country: 'IN', lat: 19.0896, lon: 72.8656 },
  // Middle East & Africa
  { code: 'DXB', name: 'Dubai International Airport', city: 'Dubai', country: 'AE', lat: 25.2532, lon: 55.3657 },
  { code: 'DOH', name: 'Hamad International Airport', city: 'Doha', country: 'QA', lat: 25.2608, lon: 51.6138 },
  { code: 'JNB', name: 'O.R. Tambo International', city: 'Johannesburg', country: 'ZA', lat: -26.1367, lon: 28.2411 },
  { code: 'CAI', name: 'Cairo International Airport', city: 'Cairo', country: 'EG', lat: 30.1219, lon: 31.4056 },
  { code: 'ADD', name: 'Addis Ababa Bole International', city: 'Addis Ababa', country: 'ET', lat: 8.9779, lon: 38.7993 },
  // Latin America
  { code: 'GRU', name: 'São Paulo/Guarulhos International', city: 'São Paulo', country: 'BR', lat: -23.4356, lon: -46.4731 },
  { code: 'EZE', name: 'Ministro Pistarini International', city: 'Buenos Aires', country: 'AR', lat: -34.8222, lon: -58.5358 },
  { code: 'BOG', name: 'El Dorado International Airport', city: 'Bogotá', country: 'CO', lat: 4.7016, lon: -74.1469 },
  { code: 'LIM', name: 'Jorge Chávez International', city: 'Lima', country: 'PE', lat: -12.0219, lon: -77.1143 },
  { code: 'MEX', name: 'Benito Juárez International', city: 'Mexico City', country: 'MX', lat: 19.4363, lon: -99.0721 },
  { code: 'PTY', name: 'Tocumen International Airport', city: 'Panama City', country: 'PA', lat: 9.0714, lon: -79.3835 },
];

export function getAirport(code: string): AirportData | undefined {
  return AIRPORTS.find(a => a.code === code.toUpperCase());
}

export function searchAirports(query: string): AirportData[] {
  const q = query.toLowerCase();
  return AIRPORTS.filter(a =>
    a.code.toLowerCase().includes(q) ||
    a.city.toLowerCase().includes(q) ||
    a.name.toLowerCase().includes(q) ||
    a.country.toLowerCase().includes(q)
  ).slice(0, 8);
}

// Haversine formula to calculate great circle distance in miles
export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 3958.8; // Earth radius in miles
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}

export function getDistanceBetween(code1: string, code2: string): number {
  const a1 = getAirport(code1);
  const a2 = getAirport(code2);
  if (!a1 || !a2) return 0;
  return calculateDistance(a1.lat, a1.lon, a2.lat, a2.lon);
}
