export type ThreatLevel = 'NONE' | 'LOW' | 'HIGH';

export interface IncidentEvent {
  id: string;
  timestamp: number;
  type: 'THREAT_HIGH' | 'THREAT_LOW' | 'RESOLVED' | 'FALSE_ALARM' | 'SYSTEM' | 'DRONE_DISPATCHED';
  title: string;
  description: string;
  lat: number;
  lng: number;
  source: 'HARDWARE' | 'MANUAL';
  confidence?: number;
  resolved?: boolean;
}

export type SectorId = string;

export interface Sector {
  id: SectorId;
  name: string;
  zone: string; // e.g. "Kanha Tiger Reserve"
  center: { lat: number; lng: number };
  area: string; // e.g. "12.4 km²"
  sensors: {
    audioNodes: number;
    cameraTraps: number;
    drones: number;
  };
  status: 'ACTIVE' | 'STANDBY' | 'OFFLINE';
  threatHistory: {
    last24h: number; // count of threats in the last 24 hours
    lastThreatAgo: string | null; // e.g. "3h ago"
  };
}

export interface SensorData {
  gps: {
    lat: number;
    lng: number;
    heading: number; // User's heading 0-360
  };
  threat: {
    level: ThreatLevel;
    angleFromUser: number | null; // 0-360 degrees where the threat originated from
    soundLabel: string | null; // What was detected
  };
  audio: {
    waveform: number[]; // 0-1 amplitude bars for visualization
    peakDb: number; // Current peak in dB
  };
  system: {
    gpsLinked: boolean;
    audioMonitoring: boolean;
    mainBattery: number;
    audioBattery: number;
    camerasOnline: number;
    camerasTotal: number;
    droneStatus: 'IDLE' | 'PATROL' | 'DISPATCHED';
    signalStrengthHistory: { time: string; strength: number }[];
    latencyMs: number;
    audioUptimeHours: number;
  };
  patrol: {
    startTime: number;
    sectorName: string;
  };
}

// ──── Map Layer Types ────

export type MapEntityType =
  | 'guard_post'
  | 'tracking_party'
  | 'tagged_animal'
  | 'tourist_vehicle'
  | 'camera_trap'
  | 'audio_sensor'
  | 'drone'
  | 'operator';

export interface MapEntity {
  id: string;
  type: MapEntityType;
  name: string;
  lat: number;
  lng: number;
  metadata: Record<string, string>;
  lastSeen: number; // timestamp
  sectorId: SectorId;
}

export interface PoachingIncident {
  id: string;
  lat: number;
  lng: number;
  timestamp: number;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  description: string;
  resolved: boolean;
}

// ──── Device / Asset Types ────

export type DeviceType = 'audio_detector' | 'gps_bn220' | 'camera_trap';

export interface FieldDevice {
  id: string;
  type: DeviceType;
  name: string;
  sectorId: SectorId;
  lat: number;
  lng: number;
  status: 'ONLINE' | 'DEGRADED' | 'OFFLINE';
  battery: number; // 0-100
  signalStrength: number; // 0-100
  lastPing: number; // timestamp
  firmwareVersion: string;
  deployedDate: string; // ISO date
  metadata: Record<string, string>;
}

// ──── Manual Report ────

export type ReportCategory = 'observation' | 'threat' | 'wildlife' | 'equipment';

export interface ManualReport {
  category: ReportCategory;
  description: string;
  lat: number;
  lng: number;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
}
