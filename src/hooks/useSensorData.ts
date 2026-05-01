import { useState, useEffect, useCallback, useRef } from 'react';
import type { SensorData, ThreatLevel, IncidentEvent, Sector, FieldDevice, ManualReport } from '../types';
import { MAP_ENTITIES, POACHING_INCIDENTS } from '../data/mapEntities';
import { FIELD_DEVICES } from '../data/devices';

const SOUND_LABELS: Record<ThreatLevel, string[]> = {
  NONE: [],
  LOW: ['Distant chainsaw', 'Engine noise', 'Metallic clang'],
  HIGH: ['Gunshot', 'Rifle discharge', 'Explosive crack'],
};

function buildInitialData(sector: Sector): SensorData {
  return {
    gps: {
      lat: sector.center.lat,
      lng: sector.center.lng,
      heading: 0,
    },
    threat: {
      level: 'NONE',
      angleFromUser: null,
      soundLabel: null,
    },
    audio: {
      waveform: Array(64).fill(0.05),
      peakDb: -60,
    },
    system: {
      gpsLinked: sector.status !== 'OFFLINE',
      audioMonitoring: sector.status === 'ACTIVE',
      mainBattery: 70 + Math.random() * 25,
      audioBattery: 75 + Math.random() * 20,
      camerasOnline: sector.sensors.cameraTraps,
      camerasTotal: sector.sensors.cameraTraps,
      droneStatus: sector.sensors.drones > 0 ? 'PATROL' : 'IDLE',
      signalStrengthHistory: Array.from({ length: 24 }).map((_, i) => ({
        time: `${String(i).padStart(2, '0')}:00`,
        strength: 70 + Math.random() * 30,
      })),
      latencyMs: 30 + Math.random() * 40,
      audioUptimeHours: 12 + Math.random() * 12,
    },
    patrol: {
      startTime: Date.now() - Math.floor(Math.random() * 4 + 1) * 60 * 60 * 1000,
      sectorName: sector.name,
    },
  };
}

function buildInitialEvents(sector: Sector): IncidentEvent[] {
  const evts: IncidentEvent[] = [
    {
      id: `boot-${sector.id}-1`,
      timestamp: Date.now() - 3 * 60 * 60 * 1000,
      type: 'SYSTEM',
      title: 'Patrol Initiated',
      description: `GPS and Audio modules synced in ${sector.name}. All sensors online.`,
      lat: sector.center.lat,
      lng: sector.center.lng,
      source: 'HARDWARE',
    },
  ];
  if (sector.threatHistory.last24h > 0) {
    evts.push({
      id: `boot-${sector.id}-2`,
      timestamp: Date.now() - 2 * 60 * 60 * 1000,
      type: 'THREAT_LOW',
      title: 'Audio Anomaly — Engine Noise',
      description: 'Low-frequency engine noise detected. Likely a park vehicle.',
      lat: sector.center.lat + 0.001,
      lng: sector.center.lng + 0.001,
      source: 'HARDWARE',
      confidence: 86,
    });
  }
  return evts;
}

export const useSensorData = (sector: Sector) => {
  const [data, setData] = useState<SensorData>(() => buildInitialData(sector));
  const [events, setEvents] = useState<IncidentEvent[]>(() => buildInitialEvents(sector));
  const [devices, setDevices] = useState<FieldDevice[]>(() =>
    FIELD_DEVICES.filter(d => d.sectorId === sector.id)
  );
  const eventIdCounter = useRef(10);
  const currentSectorIdRef = useRef(sector.id);

  // Derived: map entities & poaching incidents for current sector
  const mapEntities = MAP_ENTITIES.filter(e => e.sectorId === sector.id);
  const poachingIncidents = POACHING_INCIDENTS;

  // Reset data when sector changes
  useEffect(() => {
    if (currentSectorIdRef.current !== sector.id) {
      currentSectorIdRef.current = sector.id;
      setData(buildInitialData(sector));
      setEvents(buildInitialEvents(sector));
      setDevices(FIELD_DEVICES.filter(d => d.sectorId === sector.id));
      eventIdCounter.current = 10;
    }
  }, [sector]);

  const addEvent = useCallback((event: Omit<IncidentEvent, 'id'>) => {
    const uid = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setEvents((prev) => [
      { ...event, id: uid },
      ...prev,
    ]);
  }, []);

  const addManualReport = useCallback((report: ManualReport) => {
    const typeMap: Record<string, IncidentEvent['type']> = {
      threat: report.severity === 'HIGH' ? 'THREAT_HIGH' : 'THREAT_LOW',
      observation: 'SYSTEM',
      wildlife: 'SYSTEM',
      equipment: 'SYSTEM',
    };
    addEvent({
      timestamp: Date.now(),
      type: typeMap[report.category] || 'SYSTEM',
      title: `Field Report — ${report.category.charAt(0).toUpperCase() + report.category.slice(1)}`,
      description: report.description,
      lat: report.lat,
      lng: report.lng,
      source: 'MANUAL',
    });
  }, [addEvent]);

  const resetThreat = useCallback((resolution: 'confirmed' | 'false_alarm' | 'dismissed') => {
    setData((prev) => {
      const label = prev.threat.soundLabel || 'Unknown sound';
      if (resolution === 'confirmed') {
        addEvent({
          timestamp: Date.now(),
          type: 'RESOLVED',
          title: `Threat Confirmed — ${label}`,
          description: 'Operator confirmed threat. Drone dispatched for visual verification.',
          lat: prev.gps.lat,
          lng: prev.gps.lng,
          source: 'HARDWARE',
          confidence: 100,
        });
      } else if (resolution === 'false_alarm') {
        addEvent({
          timestamp: Date.now(),
          type: 'FALSE_ALARM',
          title: `False Alarm — ${label}`,
          description: 'Operator classified event as a false alarm.',
          lat: prev.gps.lat,
          lng: prev.gps.lng,
          source: 'HARDWARE',
          confidence: 100,
        });
      }
      return {
        ...prev,
        threat: { level: 'NONE', angleFromUser: null, soundLabel: null },
      };
    });
  }, [addEvent]);

  const dispatchDrone = useCallback(() => {
    setData((prev) => ({
      ...prev,
      system: { ...prev.system, droneStatus: 'DISPATCHED' },
    }));
    addEvent({
      timestamp: Date.now(),
      type: 'DRONE_DISPATCHED',
      title: 'Drone Dispatched to Hot Spot',
      description: 'Aerial unit redirected to threat origin coordinates.',
      lat: data.gps.lat,
      lng: data.gps.lng,
      source: 'HARDWARE',
      confidence: 100,
    });
    setTimeout(() => {
      setData((prev) => ({
        ...prev,
        system: { ...prev.system, droneStatus: 'PATROL' },
      }));
    }, 30000);
  }, [addEvent, data.gps.lat, data.gps.lng]);

  useEffect(() => {
    const movementInterval = setInterval(() => {
      setData((prev) => ({
        ...prev,
        gps: {
          ...prev.gps,
          lat: prev.gps.lat + (Math.random() - 0.5) * 0.0001,
          lng: prev.gps.lng + (Math.random() - 0.5) * 0.0001,
          heading: (prev.gps.heading + (Math.random() - 0.5) * 10 + 360) % 360,
        },
      }));
    }, 3000);

    const waveformInterval = setInterval(() => {
      setData((prev) => {
        const isActive = prev.threat.level !== 'NONE';
        const baseAmplitude = isActive ? 0.4 : 0.05;
        const variance = isActive ? 0.6 : 0.15;
        return {
          ...prev,
          audio: {
            waveform: Array(64).fill(0).map(() => baseAmplitude + Math.random() * variance),
            peakDb: isActive ? -10 + Math.random() * 5 : -55 + Math.random() * 15,
          },
        };
      });
    }, 150);

    const batteryInterval = setInterval(() => {
      setData((prev) => ({
        ...prev,
        system: {
          ...prev.system,
          mainBattery: Math.max(5, prev.system.mainBattery - 0.05),
          audioBattery: Math.max(5, prev.system.audioBattery - 0.03),
          latencyMs: Math.max(15, Math.min(200, prev.system.latencyMs + (Math.random() - 0.5) * 10)),
        },
      }));
    }, 15000);

    // Simulate device status changes
    const deviceInterval = setInterval(() => {
      setDevices((prev) => prev.map(d => {
        if (d.status === 'OFFLINE') return d;
        const r = Math.random();
        if (r > 0.97 && d.status === 'ONLINE') {
          return { ...d, status: 'DEGRADED' as const, signalStrength: Math.max(10, d.signalStrength - 30), battery: Math.max(5, d.battery - 10) };
        }
        if (r > 0.95 && d.status === 'DEGRADED') {
          return { ...d, status: 'ONLINE' as const, signalStrength: Math.min(100, d.signalStrength + 20), battery: d.battery };
        }
        return {
          ...d,
          battery: Math.max(0, d.battery - 0.02),
          lastPing: Date.now(),
          signalStrength: Math.max(0, Math.min(100, d.signalStrength + (Math.random() - 0.5) * 4)),
        };
      }));
    }, 20000);

    const threatInterval = setInterval(() => {
      setData((prev) => {
        if (prev.threat.level !== 'NONE') return prev;
        const r = Math.random();
        if (r > 0.95) {
          const label = SOUND_LABELS.HIGH[Math.floor(Math.random() * SOUND_LABELS.HIGH.length)];
          addEvent({
            timestamp: Date.now(),
            type: 'THREAT_HIGH',
            title: `High Threat — ${label}`,
            description: `Audio spike at ${(-10 + Math.random() * 5).toFixed(0)} dB. Immediate response required.`,
            lat: prev.gps.lat,
            lng: prev.gps.lng,
            source: 'HARDWARE',
            confidence: 88 + Math.floor(Math.random() * 11),
          });
          return {
            ...prev,
            threat: {
              level: 'HIGH',
              angleFromUser: Math.floor(Math.random() * 360),
              soundLabel: label,
            },
          };
        } else if (r > 0.85) {
          const label = SOUND_LABELS.LOW[Math.floor(Math.random() * SOUND_LABELS.LOW.length)];
          addEvent({
            timestamp: Date.now(),
            type: 'THREAT_LOW',
            title: `Low Threat — ${label}`,
            description: `Anomalous audio signature detected at moderate intensity.`,
            lat: prev.gps.lat,
            lng: prev.gps.lng,
            source: 'HARDWARE',
            confidence: 75 + Math.floor(Math.random() * 15),
          });
          return {
            ...prev,
            threat: {
              level: 'LOW',
              angleFromUser: Math.floor(Math.random() * 360),
              soundLabel: label,
            },
          };
        }
        return prev;
      });
    }, 10000);

    return () => {
      clearInterval(movementInterval);
      clearInterval(waveformInterval);
      clearInterval(batteryInterval);
      clearInterval(threatInterval);
      clearInterval(deviceInterval);
    };
  }, [addEvent]);

  const triggerThreat = useCallback((level: ThreatLevel) => {
    const label = SOUND_LABELS[level]?.[0] || 'Test signal';
    addEvent({
      timestamp: Date.now(),
      type: level === 'HIGH' ? 'THREAT_HIGH' : 'THREAT_LOW',
      title: `${level === 'HIGH' ? 'High' : 'Low'} Threat — ${label}`,
      description: 'Manually triggered for testing.',
      lat: data.gps.lat,
      lng: data.gps.lng,
      source: 'HARDWARE',
      confidence: level === 'HIGH' ? 95 : 82,
    });
    setData((prev) => ({
      ...prev,
      threat: {
        level,
        angleFromUser: Math.floor(Math.random() * 360),
        soundLabel: label,
      },
    }));
  }, [addEvent, data.gps.lat, data.gps.lng]);

  return {
    data,
    events,
    mapEntities,
    poachingIncidents,
    devices,
    resetThreat,
    triggerThreat,
    dispatchDrone,
    addManualReport,
  };
};
