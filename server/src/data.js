// Demonstration data for the Karachi area. Names are fictional; locations are approximate.
export const stations = [
  { name: 'VoltHub Clifton', area: 'Block 5, Clifton', lat: 24.8138, lng: 67.03, connectors: ['CCS2', 'Type 2'], powerKw: 60, pricePerKwh: 85, bays: 4, baysFree: 3, status: 'Available' },
  { name: 'GreenCharge DHA 6', area: 'Khayaban-e-Ittehad, DHA', lat: 24.7946, lng: 67.0645, connectors: ['CCS2'], powerKw: 120, pricePerKwh: 92, bays: 4, baysFree: 0, status: 'Busy' },
  { name: 'Sea View Point', area: 'Sea View, DHA', lat: 24.798, lng: 67.048, connectors: ['Type 2'], powerKw: 22, pricePerKwh: 68, bays: 2, baysFree: 2, status: 'Available' },
  { name: 'Faisal Fast Charge', area: 'Shahrah-e-Faisal', lat: 24.862, lng: 67.07, connectors: ['CCS2', 'CHAdeMO'], powerKw: 50, pricePerKwh: 78, bays: 3, baysFree: 2, status: 'Available' },
  { name: 'Tariq Road Charge', area: 'PECHS Block 2', lat: 24.872, lng: 67.06, connectors: ['Type 2'], powerKw: 22, pricePerKwh: 70, bays: 2, baysFree: 0, status: 'Offline' },
  { name: 'Saddar Hub', area: 'Zaibunnisa Street, Saddar', lat: 24.856, lng: 67.028, connectors: ['CCS2', 'Type 2'], powerKw: 60, pricePerKwh: 84, bays: 3, baysFree: 1, status: 'Available' },
  { name: 'Bahadurabad Plug-in', area: 'Bahadurabad', lat: 24.882, lng: 67.071, connectors: ['CCS2'], powerKw: 60, pricePerKwh: 82, bays: 2, baysFree: 1, status: 'Available' },
  { name: 'Gulshan EV Point', area: 'Block 13-D, Gulshan-e-Iqbal', lat: 24.918, lng: 67.093, connectors: ['CCS2', 'GB/T'], powerKw: 60, pricePerKwh: 80, bays: 4, baysFree: 2, status: 'Available' },
  { name: 'Rashid Minhas Mall Bay', area: 'F.B. Area', lat: 24.933, lng: 67.087, connectors: ['CCS2', 'Type 2'], powerKw: 90, pricePerKwh: 88, bays: 6, baysFree: 4, status: 'Available' },
  { name: 'North Nazimabad Station', area: 'Block H, North Nazimabad', lat: 24.942, lng: 67.042, connectors: ['Type 2'], powerKw: 11, pricePerKwh: 62, bays: 2, baysFree: 1, status: 'Available' },
  { name: 'Korangi Depot', area: 'Korangi Industrial Area', lat: 24.83, lng: 67.125, connectors: ['CCS2'], powerKw: 150, pricePerKwh: 95, bays: 4, baysFree: 0, status: 'Busy' },
  { name: 'Airport Road Charge', area: 'Shahrah-e-Faisal, near Airport', lat: 24.899, lng: 67.168, connectors: ['CCS2', 'CHAdeMO'], powerKw: 100, pricePerKwh: 90, bays: 4, baysFree: 3, status: 'Available' },
  { name: 'Malir Cantt EV', area: 'Malir Cantonment', lat: 24.945, lng: 67.205, connectors: ['GB/T', 'CCS2'], powerKw: 60, pricePerKwh: 80, bays: 2, baysFree: 1, status: 'Available' },
  { name: 'Keamari Port Charger', area: 'Keamari', lat: 24.844, lng: 66.991, connectors: ['Type 2'], powerKw: 22, pricePerKwh: 66, bays: 2, baysFree: 0, status: 'Offline' },
  { name: 'Sohrab Goth Gateway', area: 'Super Highway entrance', lat: 24.964, lng: 67.107, connectors: ['CCS2'], powerKw: 120, pricePerKwh: 90, bays: 4, baysFree: 2, status: 'Available' },
  { name: 'Midway Charge M-9', area: 'M-9 Motorway, near Gadap', lat: 25.0507, lng: 67.4696, connectors: ['CCS2', 'Type 2'], powerKw: 60, pricePerKwh: 86, bays: 2, baysFree: 1, status: 'Available' },
  { name: 'EV Plaza Nooriabad', area: 'M-9 Motorway, Nooriabad', city: 'Jamshoro', lat: 25.176, lng: 67.796, connectors: ['CCS2', 'CHAdeMO'], powerKw: 120, pricePerKwh: 92, bays: 6, baysFree: 4, status: 'Available' },
  { name: 'Jamshoro Junction', area: 'Indus Highway, Jamshoro', city: 'Jamshoro', lat: 25.43, lng: 68.28, connectors: ['CCS2'], powerKw: 60, pricePerKwh: 84, bays: 2, baysFree: 2, status: 'Available' },
  { name: 'Hyderabad Autobahn', area: 'Autobahn Road', city: 'Hyderabad', lat: 25.388, lng: 68.356, connectors: ['CCS2', 'Type 2'], powerKw: 60, pricePerKwh: 80, bays: 4, baysFree: 1, status: 'Available' },
  { name: 'Thatta Heritage Stop', area: 'National Highway, Thatta', city: 'Thatta', lat: 24.747, lng: 67.924, connectors: ['CCS2', 'Type 2'], powerKw: 50, pricePerKwh: 82, bays: 2, baysFree: 1, status: 'Available' },
];

// Places users can pick as start/destination (the user's "home" is Clifton).
export const places = [
  { name: 'Clifton, Karachi', lat: 24.8215, lng: 67.0368 },
  { name: 'DHA Phase 6, Karachi', lat: 24.7946, lng: 67.0645 },
  { name: 'Saddar, Karachi', lat: 24.856, lng: 67.028 },
  { name: 'Gulshan-e-Iqbal, Karachi', lat: 24.918, lng: 67.093 },
  { name: 'North Nazimabad, Karachi', lat: 24.942, lng: 67.042 },
  { name: 'Korangi, Karachi', lat: 24.83, lng: 67.125 },
  { name: 'Malir, Karachi', lat: 24.945, lng: 67.205 },
  { name: 'Jinnah Airport, Karachi', lat: 24.9008, lng: 67.1681 },
  { name: 'Keamari, Karachi', lat: 24.844, lng: 66.991 },
  { name: 'Nooriabad', lat: 25.176, lng: 67.796 },
  { name: 'Jamshoro', lat: 25.43, lng: 68.28 },
  { name: 'Hyderabad, Sindh', lat: 25.396, lng: 68.377 },
  { name: 'Thatta', lat: 24.747, lng: 67.924 },
];

export const HOME = places[0];
