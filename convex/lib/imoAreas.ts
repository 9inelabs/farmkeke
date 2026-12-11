// Every part of Imo State as a delivery area (Dec 2026): the main Owerri
// neighbourhoods, then all 27 local government areas. Added by
// `npx convex run seed:imoAreas` (production too); staff can edit or switch
// any of them off in Admin → Delivery areas.
//
// Centres are approximate. The radii are generous so the circles overlap and
// cover the whole state; a phone whose GPS falls in a gap is still served,
// because areas.matchLocation falls back to the nearest area in the state the
// phone reports it is in.
export type AreaSeed = {
  name: string;
  lga: string;
  latitude: number;
  longitude: number;
  radiusKm: number;
};

export const IMO_OWERRI_AREAS: AreaSeed[] = [
  { name: "New Owerri", lga: "Owerri North", latitude: 5.4705, longitude: 7.027, radiusKm: 3 },
  { name: "Ikenegbu", lga: "Owerri Municipal", latitude: 5.4985, longitude: 7.034, radiusKm: 2 },
  { name: "Owerri Town (Douglas, Wetheral)", lga: "Owerri Municipal", latitude: 5.4845, longitude: 7.029, radiusKm: 2 },
  { name: "Aladinma", lga: "Owerri Municipal", latitude: 5.494, longitude: 7.047, radiusKm: 2 },
  { name: "World Bank", lga: "Owerri North", latitude: 5.47, longitude: 7.0006, radiusKm: 2.5 },
  { name: "Amakohia", lga: "Owerri North", latitude: 5.52, longitude: 7.03, radiusKm: 2.5 },
  { name: "Akwakuma", lga: "Owerri North", latitude: 5.535, longitude: 7.022, radiusKm: 2.5 },
  { name: "Orji", lga: "Owerri North", latitude: 5.535, longitude: 7.05, radiusKm: 2.5 },
  { name: "Egbu", lga: "Owerri North", latitude: 5.495, longitude: 7.065, radiusKm: 2.5 },
  { name: "Uratta", lga: "Owerri North", latitude: 5.505, longitude: 7.08, radiusKm: 3 },
  { name: "Emekuku", lga: "Owerri North", latitude: 5.505, longitude: 7.105, radiusKm: 3 },
  { name: "Naze", lga: "Owerri North", latitude: 5.45, longitude: 7.07, radiusKm: 3 },
  { name: "Irete", lga: "Owerri West", latitude: 5.525, longitude: 6.985, radiusKm: 3 },
  { name: "Umuguma", lga: "Owerri West", latitude: 5.46, longitude: 6.985, radiusKm: 2.5 },
  { name: "Avu", lga: "Owerri West", latitude: 5.445, longitude: 6.97, radiusKm: 3 },
  { name: "Nekede", lga: "Owerri West", latitude: 5.435, longitude: 7.03, radiusKm: 2.5 },
  { name: "Ihiagwa (FUTO)", lga: "Owerri West", latitude: 5.395, longitude: 7.02, radiusKm: 3 },
  { name: "Obinze", lga: "Owerri West", latitude: 5.405, longitude: 6.965, radiusKm: 3 },
];

export const IMO_LGAS: AreaSeed[] = [
  { name: "Owerri Municipal", lga: "Owerri Municipal", latitude: 5.485, longitude: 7.035, radiusKm: 4 },
  { name: "Owerri North", lga: "Owerri North", latitude: 5.51, longitude: 7.1, radiusKm: 9 },
  { name: "Owerri West", lga: "Owerri West", latitude: 5.43, longitude: 6.96, radiusKm: 10 },
  { name: "Aboh Mbaise", lga: "Aboh Mbaise", latitude: 5.43, longitude: 7.24, radiusKm: 9 },
  { name: "Ahiazu Mbaise", lga: "Ahiazu Mbaise", latitude: 5.56, longitude: 7.27, radiusKm: 9 },
  { name: "Ehime Mbano", lga: "Ehime Mbano", latitude: 5.67, longitude: 7.3, radiusKm: 9 },
  { name: "Ezinihitte Mbaise", lga: "Ezinihitte", latitude: 5.46, longitude: 7.33, radiusKm: 9 },
  { name: "Ideato North", lga: "Ideato North", latitude: 5.9, longitude: 7.13, radiusKm: 10 },
  { name: "Ideato South", lga: "Ideato South", latitude: 5.81, longitude: 7.12, radiusKm: 8 },
  { name: "Ihitte/Uboma", lga: "Ihitte/Uboma", latitude: 5.61, longitude: 7.36, radiusKm: 8 },
  { name: "Ikeduru", lga: "Ikeduru", latitude: 5.56, longitude: 7.13, radiusKm: 9 },
  { name: "Isiala Mbano", lga: "Isiala Mbano", latitude: 5.7, longitude: 7.2, radiusKm: 9 },
  { name: "Isu", lga: "Isu", latitude: 5.67, longitude: 7.07, radiusKm: 7 },
  { name: "Mbaitoli", lga: "Mbaitoli", latitude: 5.58, longitude: 7.0, radiusKm: 10 },
  { name: "Ngor Okpala", lga: "Ngor Okpala", latitude: 5.33, longitude: 7.12, radiusKm: 12 },
  { name: "Njaba", lga: "Njaba", latitude: 5.7, longitude: 7.02, radiusKm: 7 },
  { name: "Nkwerre", lga: "Nkwerre", latitude: 5.75, longitude: 7.1, radiusKm: 6 },
  { name: "Nwangele", lga: "Nwangele", latitude: 5.73, longitude: 7.14, radiusKm: 6 },
  { name: "Obowo", lga: "Obowo", latitude: 5.56, longitude: 7.38, radiusKm: 8 },
  { name: "Oguta", lga: "Oguta", latitude: 5.68, longitude: 6.8, radiusKm: 12 },
  { name: "Ohaji/Egbema", lga: "Ohaji/Egbema", latitude: 5.4, longitude: 6.82, radiusKm: 20 },
  { name: "Okigwe", lga: "Okigwe", latitude: 5.83, longitude: 7.33, radiusKm: 9 },
  { name: "Onuimo", lga: "Onuimo", latitude: 5.77, longitude: 7.25, radiusKm: 7 },
  { name: "Orlu", lga: "Orlu", latitude: 5.79, longitude: 7.03, radiusKm: 8 },
  { name: "Orsu", lga: "Orsu", latitude: 5.85, longitude: 6.98, radiusKm: 8 },
  { name: "Oru East", lga: "Oru East", latitude: 5.72, longitude: 6.95, radiusKm: 8 },
  { name: "Oru West", lga: "Oru West", latitude: 5.76, longitude: 6.88, radiusKm: 8 },
];

export const IMO_AREAS: AreaSeed[] = [...IMO_OWERRI_AREAS, ...IMO_LGAS];
