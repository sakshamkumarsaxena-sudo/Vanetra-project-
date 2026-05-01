import type { MapEntity, PoachingIncident } from '../types';

const now = Date.now();
const mins = (m: number) => now - m * 60 * 1000;
const hrs = (h: number) => now - h * 60 * 60 * 1000;

const kw = { lat: 22.3350, lng: 80.6115 };
const ke = { lat: 22.3480, lng: 80.6340 };
const pn = { lat: 21.7500, lng: 79.3000 };
const bg = { lat: 23.7200, lng: 80.9600 };

export const MAP_ENTITIES: MapEntity[] = [
  // ── Kanha West ──
  { id: 'gp-kw-1', type: 'guard_post', name: 'Watchtower Alpha', lat: kw.lat+0.004, lng: kw.lng-0.003, metadata: { personnel: '4', shift: '06:00–18:00', radio: 'CH-7' }, lastSeen: mins(2), sectorId: 'kanha-west' },
  { id: 'gp-kw-2', type: 'guard_post', name: 'Checkpoint Bravo', lat: kw.lat-0.003, lng: kw.lng+0.005, metadata: { personnel: '3', shift: '18:00–06:00', radio: 'CH-7' }, lastSeen: mins(5), sectorId: 'kanha-west' },
  { id: 'gp-kw-3', type: 'guard_post', name: 'Outpost Delta', lat: kw.lat+0.006, lng: kw.lng+0.002, metadata: { personnel: '2', shift: '06:00–18:00', radio: 'CH-9' }, lastSeen: mins(8), sectorId: 'kanha-west' },
  { id: 'tp-kw-1', type: 'tracking_party', name: 'Patrol Cobra', lat: kw.lat+0.002, lng: kw.lng+0.004, metadata: { rangers: 'R. Singh, M. Patel', routeId: 'KW-R3', speed: '2.1 km/h' }, lastSeen: mins(1), sectorId: 'kanha-west' },
  { id: 'tp-kw-2', type: 'tracking_party', name: 'Patrol Echo', lat: kw.lat-0.005, lng: kw.lng-0.002, metadata: { rangers: 'A. Sharma, D. Verma', routeId: 'KW-R1', speed: '1.8 km/h' }, lastSeen: mins(3), sectorId: 'kanha-west' },
  { id: 'ta-kw-1', type: 'tagged_animal', name: 'T-23 "Bajrang"', lat: kw.lat+0.003, lng: kw.lng+0.006, metadata: { species: 'Bengal Tiger', tagId: 'VHF-T23', weight: '220 kg', lastMovement: 'NE 0.3 km/h' }, lastSeen: mins(12), sectorId: 'kanha-west' },
  { id: 'ta-kw-2', type: 'tagged_animal', name: 'T-41 "Mandira"', lat: kw.lat-0.004, lng: kw.lng+0.003, metadata: { species: 'Bengal Tiger', tagId: 'GPS-T41', weight: '145 kg', lastMovement: 'Stationary' }, lastSeen: mins(25), sectorId: 'kanha-west' },
  { id: 'ta-kw-3', type: 'tagged_animal', name: 'L-08 "Kanha"', lat: kw.lat+0.005, lng: kw.lng-0.004, metadata: { species: 'Indian Leopard', tagId: 'VHF-L08', weight: '62 kg', lastMovement: 'SW 1.2 km/h' }, lastSeen: mins(18), sectorId: 'kanha-west' },
  { id: 'ta-kw-4', type: 'tagged_animal', name: 'GR-14', lat: kw.lat-0.002, lng: kw.lng-0.005, metadata: { species: 'Barasingha', tagId: 'GPS-GR14', weight: '180 kg', lastMovement: 'E 0.8 km/h' }, lastSeen: mins(40), sectorId: 'kanha-west' },
  { id: 'tv-kw-1', type: 'tourist_vehicle', name: 'Gypsy MH-42', lat: kw.lat+0.001, lng: kw.lng+0.003, metadata: { permit: 'KW-2026-0412', entry: '06:30', type: 'Gypsy', passengers: '6' }, lastSeen: mins(4), sectorId: 'kanha-west' },
  { id: 'tv-kw-2', type: 'tourist_vehicle', name: 'Canter C-03', lat: kw.lat-0.001, lng: kw.lng+0.004, metadata: { permit: 'KW-2026-0413', entry: '06:15', type: 'Canter', passengers: '16' }, lastSeen: mins(7), sectorId: 'kanha-west' },
  { id: 'as-kw-1', type: 'audio_sensor', name: 'Ear Node A1', lat: kw.lat+0.003, lng: kw.lng-0.001, metadata: { range: '500m', sensitivity: 'High' }, lastSeen: mins(0), sectorId: 'kanha-west' },
  { id: 'ct-kw-1', type: 'camera_trap', name: 'Cam KW-C1', lat: kw.lat+0.002, lng: kw.lng+0.002, metadata: { triggers: '342', storage: '62%' }, lastSeen: mins(12), sectorId: 'kanha-west' },
  { id: 'dr-kw-1', type: 'drone', name: 'UAV Falcon-1', lat: kw.lat+0.001, lng: kw.lng-0.002, metadata: { altitude: '120m', mode: 'Patrol' }, lastSeen: mins(0), sectorId: 'kanha-west' },
  { id: 'op-kw-1', type: 'operator', name: 'Ranger Vikram', lat: kw.lat, lng: kw.lng, metadata: { callsign: 'COBRA-1', rank: 'Sr. Ranger' }, lastSeen: mins(0), sectorId: 'kanha-west' },

  // ── Kanha East ──
  { id: 'gp-ke-1', type: 'guard_post', name: 'Tower Gamma', lat: ke.lat+0.003, lng: ke.lng+0.002, metadata: { personnel: '3', shift: '06:00–18:00', radio: 'CH-12' }, lastSeen: mins(6), sectorId: 'kanha-east' },
  { id: 'tp-ke-1', type: 'tracking_party', name: 'Patrol Fox', lat: ke.lat-0.002, lng: ke.lng+0.003, metadata: { rangers: 'P. Kumar, S. Das', routeId: 'KE-R2', speed: '2.4 km/h' }, lastSeen: mins(2), sectorId: 'kanha-east' },
  { id: 'ta-ke-1', type: 'tagged_animal', name: 'T-55 "Rani"', lat: ke.lat+0.004, lng: ke.lng-0.003, metadata: { species: 'Bengal Tiger', tagId: 'GPS-T55', weight: '138 kg', lastMovement: 'N 0.5 km/h' }, lastSeen: mins(15), sectorId: 'kanha-east' },
  { id: 'tv-ke-1', type: 'tourist_vehicle', name: 'Gypsy MH-18', lat: ke.lat+0.001, lng: ke.lng+0.002, metadata: { permit: 'KE-2026-0287', entry: '06:45', type: 'Gypsy', passengers: '5' }, lastSeen: mins(9), sectorId: 'kanha-east' },

  // ── Pench North ──
  { id: 'gp-pn-1', type: 'guard_post', name: 'Gatehouse North', lat: pn.lat+0.005, lng: pn.lng+0.001, metadata: { personnel: '5', shift: '24h', radio: 'CH-3' }, lastSeen: mins(1), sectorId: 'pench-north' },
  { id: 'tp-pn-1', type: 'tracking_party', name: 'Patrol Ghost', lat: pn.lat+0.003, lng: pn.lng-0.004, metadata: { rangers: 'V. Thakur, N. Yadav', routeId: 'PN-R5', speed: '3.0 km/h' }, lastSeen: mins(1), sectorId: 'pench-north' },
  { id: 'ta-pn-1', type: 'tagged_animal', name: 'T-12 "Collarwali Jr"', lat: pn.lat-0.006, lng: pn.lng+0.004, metadata: { species: 'Bengal Tiger', tagId: 'GPS-T12', weight: '155 kg', lastMovement: 'SE 1.1 km/h' }, lastSeen: mins(8), sectorId: 'pench-north' },
  { id: 'ta-pn-2', type: 'tagged_animal', name: 'WD-07', lat: pn.lat+0.002, lng: pn.lng+0.005, metadata: { species: 'Wild Dog', tagId: 'VHF-WD07', weight: '22 kg', lastMovement: 'NW 4.2 km/h' }, lastSeen: mins(5), sectorId: 'pench-north' },
  { id: 'tv-pn-1', type: 'tourist_vehicle', name: 'Jeep PN-07', lat: pn.lat, lng: pn.lng+0.003, metadata: { permit: 'PN-2026-1102', entry: '06:00', type: 'Thar', passengers: '4' }, lastSeen: mins(3), sectorId: 'pench-north' },

  // ── Bandhavgarh ──
  { id: 'gp-bg-1', type: 'guard_post', name: 'Fort Post Alpha', lat: bg.lat+0.005, lng: bg.lng-0.004, metadata: { personnel: '6', shift: '24h', radio: 'CH-1' }, lastSeen: mins(1), sectorId: 'bandhavgarh-core' },
  { id: 'tp-bg-1', type: 'tracking_party', name: 'Patrol Hawk', lat: bg.lat+0.002, lng: bg.lng+0.003, metadata: { rangers: 'B. Mishra, T. Pandey', routeId: 'BG-R1', speed: '1.5 km/h' }, lastSeen: mins(0), sectorId: 'bandhavgarh-core' },
  { id: 'ta-bg-1', type: 'tagged_animal', name: 'T-01 "Sita"', lat: bg.lat-0.003, lng: bg.lng+0.005, metadata: { species: 'Bengal Tiger', tagId: 'GPS-T01', weight: '162 kg', lastMovement: 'Stationary' }, lastSeen: mins(20), sectorId: 'bandhavgarh-core' },
  { id: 'ta-bg-2', type: 'tagged_animal', name: 'T-09 "Chakradhara"', lat: bg.lat+0.006, lng: bg.lng+0.001, metadata: { species: 'Bengal Tiger', tagId: 'GPS-T09', weight: '240 kg', lastMovement: 'S 0.6 km/h' }, lastSeen: mins(35), sectorId: 'bandhavgarh-core' },
  { id: 'tv-bg-1', type: 'tourist_vehicle', name: 'Elephant Safari E-02', lat: bg.lat+0.001, lng: bg.lng-0.002, metadata: { permit: 'BG-2026-0891', entry: '07:00', type: 'Elephant', passengers: '4' }, lastSeen: mins(10), sectorId: 'bandhavgarh-core' },
];

export const POACHING_INCIDENTS: PoachingIncident[] = [
  { id: 'pi-1', lat: 22.338, lng: 80.608, timestamp: hrs(72), severity: 'HIGH', description: 'Wire snare near waterhole. Evidence of recent activity.', resolved: true },
  { id: 'pi-2', lat: 22.342, lng: 80.620, timestamp: hrs(48), severity: 'MEDIUM', description: 'Suspicious campfire remnants. Possible encampment.', resolved: true },
  { id: 'pi-3', lat: 22.330, lng: 80.615, timestamp: hrs(24), severity: 'LOW', description: 'Unauthorized footprints on restricted trail.', resolved: false },
  { id: 'pi-4', lat: 21.754, lng: 79.305, timestamp: hrs(96), severity: 'HIGH', description: 'Spotted deer carcass. Gunshot wounds confirmed.', resolved: true },
  { id: 'pi-5', lat: 21.746, lng: 79.296, timestamp: hrs(12), severity: 'MEDIUM', description: 'Trap mechanism found along game trail. Disarmed.', resolved: true },
  { id: 'pi-6', lat: 23.723, lng: 80.956, timestamp: hrs(6), severity: 'HIGH', description: 'Gunshot sounds reported. Area under investigation.', resolved: false },
  { id: 'pi-7', lat: 23.717, lng: 80.964, timestamp: hrs(168), severity: 'LOW', description: 'Boundary fence tampered. Repaired and reinforced.', resolved: true },
  { id: 'pi-8', lat: 22.336, lng: 80.617, timestamp: hrs(2), severity: 'MEDIUM', description: 'Unidentified vehicle near buffer zone at night.', resolved: false },
];
