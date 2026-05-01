import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMap, Popup, Circle, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import type { SensorData, MapEntity, PoachingIncident, MapEntityType } from '../types';
import { Radio, MapPin, Layers, X, Compass, Shield, Eye, EyeOff, Users, PawPrint, Car, Camera, Navigation, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Fix for default leaflet icons in React
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function MapUpdater({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

type IconShape = 'circle' | 'triangle' | 'diamond' | 'hexagon';

const ENTITY_CONFIG: Record<MapEntityType, { color: string; label: string; icon: React.ReactNode; shape: IconShape; pulse?: boolean }> = {
  guard_post:      { color: '#22c55e', label: 'Guard Post',      icon: <Shield size={10} />, shape: 'circle' },
  tracking_party:  { color: '#3b82f6', label: 'Tracking Party',  icon: <Users size={10} />, shape: 'circle' },
  tagged_animal:   { color: '#f59e0b', label: 'Tagged Animal',   icon: <PawPrint size={10} />, shape: 'triangle' },
  tourist_vehicle: { color: '#94a3b8', label: 'Tourist Vehicle',  icon: <Car size={10} />, shape: 'circle' },
  camera_trap:     { color: '#6366f1', label: 'Camera Trap',     icon: <Camera size={10} />, shape: 'hexagon', pulse: true },
  audio_sensor:    { color: '#ec4899', label: 'Audio Sensor',    icon: <Radio size={10} />, shape: 'hexagon', pulse: true },
  drone:           { color: '#eab308', label: 'Drone',           icon: <Navigation size={10} />, shape: 'triangle' },
  operator:        { color: '#10b981', label: 'Operator',        icon: <MapPin size={10} />, shape: 'circle' },
};

function createCustomIcon(color: string, shape: IconShape, size: number, pulse?: boolean) {
  let svgPath = '';
  if (shape === 'circle') {
    svgPath = `<circle cx="12" cy="12" r="10" fill="${color}" fill-opacity="0.85" stroke="${color}" stroke-width="1.5" />`;
  } else if (shape === 'triangle') {
    svgPath = `<polygon points="12,2 22,20 2,20" fill="${color}" fill-opacity="0.85" stroke="${color}" stroke-width="1.5" stroke-linejoin="round" />`;
  } else if (shape === 'diamond') {
    svgPath = `<polygon points="12,2 22,12 12,22 2,12" fill="${color}" fill-opacity="0.85" stroke="${color}" stroke-width="1.5" stroke-linejoin="round" />`;
  } else if (shape === 'hexagon') {
    svgPath = `<polygon points="12,2 20.66,7 20.66,17 12,22 3.34,17 3.34,7" fill="${color}" fill-opacity="0.85" stroke="${color}" stroke-width="1.5" stroke-linejoin="round" />`;
  }

  const svgString = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24">${svgPath}</svg>`;
  
  return L.divIcon({
    html: svgString,
    className: `bg-transparent border-none ${pulse ? 'animate-[pulse_3s_ease-in-out_infinite]' : ''}`,
    iconSize: [size, size],
    iconAnchor: [size/2, size/2],
    popupAnchor: [0, -size/2],
  });
}

function ShapeIcon({ shape, color, size = 12 }: { shape: IconShape; color: string; size?: number }) {
  if (shape === 'circle') return <svg width={size} height={size} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill={color} /></svg>;
  if (shape === 'triangle') return <svg width={size} height={size} viewBox="0 0 24 24"><polygon points="12,2 22,20 2,20" fill={color} strokeLinejoin="round" /></svg>;
  if (shape === 'diamond') return <svg width={size} height={size} viewBox="0 0 24 24"><polygon points="12,2 22,12 12,22 2,12" fill={color} strokeLinejoin="round" /></svg>;
  if (shape === 'hexagon') return <svg width={size} height={size} viewBox="0 0 24 24"><polygon points="12,2 20.66,7 20.66,17 12,22 3.34,17 3.34,7" fill={color} strokeLinejoin="round" /></svg>;
  return null;
}

const FILTERABLE_TYPES: MapEntityType[] = ['guard_post', 'tracking_party', 'tagged_animal', 'tourist_vehicle', 'camera_trap', 'audio_sensor', 'drone'];

function timeAgoShort(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Now';
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  return `${Math.floor(hrs / 24)}d`;
}

interface CommandMapProps {
  data: SensorData;
  mapEntities: MapEntity[];
  poachingIncidents: PoachingIncident[];
  isBackground?: boolean;
}

export default function CommandMapScreen({ data, mapEntities, poachingIncidents, isBackground = false }: CommandMapProps) {

  const [showFilters, setShowFilters] = useState(false);
  const [showIncidents, setShowIncidents] = useState(false);
  const [filters, setFilters] = useState<Record<MapEntityType, boolean>>(() => {
    const f: Record<string, boolean> = {};
    FILTERABLE_TYPES.forEach(t => { f[t] = true; });
    f['operator'] = true;
    return f as Record<MapEntityType, boolean>;
  });

  const toggleFilter = (type: MapEntityType) => {
    setFilters(prev => ({ ...prev, [type]: !prev[type] }));
  };

  const activeFilterCount = FILTERABLE_TYPES.filter(t => filters[t]).length;
  const visibleEntities = mapEntities.filter(e => filters[e.type]);

  const threatLevelColor = data.threat.level === 'HIGH'
    ? 'bg-threat-red'
    : data.threat.level === 'LOW'
      ? 'bg-yellow-500'
      : 'bg-operational-green';

  return (
    <div className="w-full h-full relative">
      {/* Top HUD: Sector + Sensor Status */}
      <AnimatePresence>
        {!isBackground && (
          <motion.div 
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -50, opacity: 0 }}
            className="absolute top-0 left-0 right-0 z-[400] safe-top"
          >
            <div className="px-4 pt-3 pb-2">
              <div className="glass-panel-elevated rounded-2xl px-4 py-2.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Compass size={15} className="text-operational-green" />
                  <div>
                    <p className="text-[13px] font-heading font-semibold text-slate-200 leading-tight">{data.patrol.sectorName}</p>
                    <p className="text-[9px] text-slate-500/80 font-mono tabular-nums">
                      {data.gps.lat.toFixed(5)}°N, {data.gps.lng.toFixed(5)}°E
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusDot ok={data.system.gpsLinked} label="GPS" />
                  <StatusDot ok={data.system.audioMonitoring} label="AUD" />
                </div>
              </div>
            </div>

            {/* Threat level strip */}
            <div className="px-4">
              <div className={`h-0.5 rounded-full ${threatLevelColor} transition-colors duration-500 opacity-80`} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Map */}
      <div className={`w-full h-full z-[100] ${isBackground ? 'pointer-events-none opacity-40' : ''}`}>
        <MapContainer
          center={[data.gps.lat, data.gps.lng]}
          zoom={15}
          zoomControl={false}
          style={{ width: '100%', height: '100%', background: '#060b14' }}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            maxZoom={20}
          />

          <Marker position={[data.gps.lat, data.gps.lng]} />
          <MapUpdater center={[data.gps.lat, data.gps.lng]} />

          {/* Visible Map Entities */}
          {visibleEntities.map(entity => {
            const cfg = ENTITY_CONFIG[entity.type];
            const size = entity.type === 'guard_post' ? 14 : entity.type === 'tagged_animal' ? 12 : 10;
            const icon = createCustomIcon(cfg.color, cfg.shape, size, cfg.pulse);
            return (
              <Marker
                key={entity.id}
                position={[entity.lat, entity.lng]}
                icon={icon}
              >
                <Popup>
                  <div className="text-xs min-w-[160px]" style={{ fontFamily: 'Inter, sans-serif' }}>
                    <div className="flex items-center gap-1.5 mb-1">
                      <ShapeIcon shape={cfg.shape} color={cfg.color} size={10} />
                      <strong style={{ color: cfg.color }}>{cfg.label}</strong>
                    </div>
                    <p className="font-semibold text-slate-800 text-[11px] mb-1">{entity.name}</p>

                    {/* Contextual Media Preview */}
                    {entity.type === 'camera_trap' && (
                      <div className="w-full h-20 bg-slate-900 rounded my-1.5 overflow-hidden relative">
                        <img src="https://images.unsplash.com/photo-1564349683136-77e08dba1ef7?auto=format&fit=crop&q=80&w=400" alt="Camera trap feed" className="w-full h-full object-cover opacity-90" />
                        <span className="absolute bottom-1 right-1 bg-black/60 text-white text-[7px] px-1 rounded font-bold tracking-wider">LIVE FEED</span>
                      </div>
                    )}
                    {entity.type === 'audio_sensor' && (
                      <div className="w-full h-12 bg-slate-900 rounded my-1.5 overflow-hidden relative flex items-center justify-center">
                        <div className="flex items-center gap-[1px] h-6 opacity-80">
                          {[...Array(20)].map((_, i) => (
                            <div key={i} className="w-[2px] bg-emerald-400 rounded-full" style={{ height: `${Math.max(20, Math.random() * 100)}%` }} />
                          ))}
                        </div>
                        <span className="absolute bottom-1 right-1 text-emerald-400 text-[7px] px-1 rounded font-bold tracking-wider">SPECTROGRAM</span>
                      </div>
                    )}

                    <div className="space-y-0.5">
                      {Object.entries(entity.metadata).slice(0, 4).map(([k, v]) => (
                        <div key={k} className="flex justify-between gap-2 text-[10px]">
                          <span className="text-slate-500 capitalize">{k}</span>
                          <span className="text-slate-700 font-medium">{v}</span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-1.5 pt-1.5 border-t border-slate-200 flex items-center gap-1 text-[9px] text-slate-400">
                      <Clock size={8} />
                      <span>{timeAgoShort(entity.lastSeen)} ago</span>
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}

          {/* Poaching Incident Overlay & Passive Heatmap */}
          {showIncidents && (
            <>
              {/* Passive Heatmap Corridors */}
              <Circle center={[data.gps.lat + 0.004, data.gps.lng + 0.005]} radius={300} pathOptions={{ stroke: false, fillColor: '#ef4444', fillOpacity: 0.08 }} />
              <Circle center={[data.gps.lat + 0.007, data.gps.lng + 0.008]} radius={500} pathOptions={{ stroke: false, fillColor: '#ef4444', fillOpacity: 0.12 }} />
              <Circle center={[data.gps.lat + 0.009, data.gps.lng + 0.012]} radius={400} pathOptions={{ stroke: false, fillColor: '#f59e0b', fillOpacity: 0.06 }} />
              <Circle center={[data.gps.lat + 0.002, data.gps.lng - 0.006]} radius={600} pathOptions={{ stroke: false, fillColor: '#ef4444', fillOpacity: 0.05 }} />

              {/* Incidents */}
              {poachingIncidents.map(inc => {
                const incColor = inc.severity === 'HIGH' ? '#ef4444' : inc.severity === 'MEDIUM' ? '#f59e0b' : '#94a3b8';
            const threatIcon = createCustomIcon(incColor, 'diamond', 14);
            return (
              <React.Fragment key={inc.id}>
                <Circle
                  center={[inc.lat, inc.lng]}
                  radius={200}
                  pathOptions={{
                    color: incColor,
                    fillColor: incColor,
                    fillOpacity: inc.resolved ? 0.06 : 0.15,
                    dashArray: '6 4',
                    weight: 1.5,
                  }}
                />
                <Marker
                  position={[inc.lat, inc.lng]}
                  icon={threatIcon}
                  opacity={inc.resolved ? 0.5 : 1}
                >
                  <Popup>
                    <div className="text-xs min-w-[140px]" style={{ fontFamily: 'Inter, sans-serif' }}>
                      <div className="flex items-center gap-1.5 mb-1">
                        <ShapeIcon shape="diamond" color={incColor} size={10} />
                        <strong style={{ color: incColor }}>{inc.severity} Severity</strong>
                      </div>
                      <p className="text-[10px] text-slate-700 mb-1">{inc.description}</p>
                      <div className="flex justify-between text-[9px] text-slate-400">
                        <span>{inc.resolved ? '✓ Resolved' : '⚠ Active'}</span>
                        <span>{timeAgoShort(inc.timestamp)} ago</span>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              </React.Fragment>
            );
          })}
          </>
        )}

          {/* Threat Hot Spot and Proximity Glow */}
          {data.threat.level !== 'NONE' && (() => {
            const threatLat = data.gps.lat + Math.cos(((data.threat.angleFromUser || 0) - 90) * (Math.PI / 180)) * 0.002;
            const threatLng = data.gps.lng + Math.sin(((data.threat.angleFromUser || 0) - 90) * (Math.PI / 180)) * 0.002;
            const hotSpotIcon = createCustomIcon('#ef4444', 'diamond', 16, true);
            
            const proximityLines = visibleEntities.filter(e => e.type === 'tagged_animal' || e.type === 'tracking_party').map(entity => {
              const dLat = threatLat - entity.lat;
              const dLng = threatLng - entity.lng;
              const dist = Math.sqrt(dLat * dLat + dLng * dLng);
              if (dist < 0.006) {
                return (
                  <Polyline 
                    key={`prox-${entity.id}`}
                    positions={[[threatLat, threatLng], [entity.lat, entity.lng]]}
                    pathOptions={{ color: '#ef4444', weight: 2, dashArray: '4 6', opacity: 0.6 }}
                  />
                );
              }
              return null;
            });

            return (
              <>
                <Circle
                  center={[threatLat, threatLng]}
                  radius={150}
                  pathOptions={{ color: '#ef4444', fillColor: '#ef4444', fillOpacity: 0.15, dashArray: '6 4', weight: 1.5 }}
                />
                <Marker
                  position={[threatLat, threatLng]}
                  icon={hotSpotIcon}
                >
                  <Popup>
                    <div className="text-xs">
                      <strong className="text-red-600 flex items-center gap-1"><ShapeIcon shape="diamond" color="#ef4444" size={10} />⚠ Threat</strong><br/>
                      {data.threat.soundLabel || 'Unknown'}<br/>
                      BRG: {(data.threat.angleFromUser || 0).toString().padStart(3, '0')}°
                    </div>
                  </Popup>
                </Marker>
                {proximityLines}
              </>
            );
          })()}
        </MapContainer>
      </div>

      {/* Bottom Controls */}
      <AnimatePresence>
        {!isBackground && (
          <motion.div 
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
            className="absolute bottom-24 left-4 right-4 z-[400] flex items-end justify-between safe-bottom"
          >
            {/* Coordinate Readout */}
            <div className="glass-panel-elevated rounded-xl px-3 py-2">
              <p className="text-[9px] font-mono text-slate-400 tabular-nums">
                HDG {Math.abs(data.gps.heading).toFixed(0)}°
              </p>
              <p className="text-[8px] font-mono text-slate-500/60 tabular-nums">
                {visibleEntities.length} entities
              </p>
            </div>

            <div className="flex flex-col gap-2 items-end">
              {/* Incident Overlay Toggle */}
              <button
                onClick={() => setShowIncidents(!showIncidents)}
                className={`glass-panel-elevated rounded-xl px-3 py-2 min-h-[44px] flex items-center gap-2 active:scale-95 transition-all ${
                  showIncidents ? 'border border-threat-red/20 bg-threat-red/5' : ''
                }`}
              >
                <Shield size={13} className={showIncidents ? 'text-threat-red' : 'text-slate-500'} />
                <span className={`text-[9px] font-heading uppercase tracking-wider font-bold ${showIncidents ? 'text-threat-red' : 'text-slate-500'}`}>
                  Incidents
                </span>
                {showIncidents
                  ? <EyeOff size={10} className="text-threat-red/60" />
                  : <Eye size={10} className="text-slate-600" />
                }
              </button>

              {/* Filter Toggle */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="glass-panel-elevated rounded-xl p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 active:scale-95 transition-transform relative"
              >
                {showFilters ? <X size={16} /> : <Layers size={16} />}
                {activeFilterCount < FILTERABLE_TYPES.length && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-operational-green text-[7px] text-tactical-dark font-bold flex items-center justify-center">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Map Layers & Legend */}
      <AnimatePresence>
        {!isBackground && showFilters && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-[176px] right-4 z-[400] glass-panel-elevated rounded-xl p-3.5 w-52 shadow-2xl"
          >
            <div className="flex justify-between items-center mb-3">
              <h4 className="text-[8px] font-heading uppercase tracking-[0.2em] text-slate-500/80">Map Layers</h4>
              <button 
                onClick={() => setFilters({ ...Object.fromEntries(FILTERABLE_TYPES.map(t => [t, true])), operator: true } as Record<MapEntityType, boolean>)} 
                className="text-[8px] text-operational-green uppercase font-bold tracking-wider hover:text-emerald-400 transition-colors"
              >
                Show All
              </button>
            </div>
            <div className="flex flex-col gap-2.5">
              {FILTERABLE_TYPES.map(type => {
                const cfg = ENTITY_CONFIG[type];
                const active = filters[type];
                return (
                  <button 
                    key={type} 
                    onClick={() => toggleFilter(type)}
                    className="flex items-center justify-between w-full text-left"
                  >
                    <div className="flex items-center gap-2">
                      <div className="shrink-0 transition-all opacity-90" style={{ filter: active ? 'none' : 'grayscale(100%) opacity(50%)' }}>
                        <ShapeIcon shape={cfg.shape} color={cfg.color} size={10} />
                      </div>
                      <span className={`text-[10px] transition-colors ${active ? 'text-slate-200' : 'text-slate-500'}`}>{cfg.label}</span>
                    </div>
                    <div className={`w-6 h-3 rounded-full relative transition-colors ${active ? 'bg-operational-green/20' : 'bg-slate-800'}`}>
                      <div className={`absolute top-[1px] w-2.5 h-2.5 rounded-full transition-all ${active ? 'bg-operational-green left-[13px]' : 'bg-slate-500 left-[1px]'}`} />
                    </div>
                  </button>
                );
              })}
              
              <div className="h-px w-full bg-white/[0.04] my-1" />
              
              {/* Static Legends */}
              {showIncidents && (
                <div className="flex items-center justify-between opacity-80">
                  <div className="flex items-center gap-2">
                    <ShapeIcon shape="diamond" color="#ef4444" size={10} />
                    <span className="text-[10px] text-slate-300">Poaching Incident</span>
                  </div>
                </div>
              )}
              
              <div className="flex items-center justify-between opacity-70">
                <div className="flex items-center gap-2">
                  <ShapeIcon shape="circle" color="#10b981" size={10} />
                  <span className="text-[10px] text-slate-400">Operator (You)</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StatusDot({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div className="flex items-center gap-1">
      <span className={`w-1.5 h-1.5 rounded-full ${ok ? 'bg-operational-green' : 'bg-threat-red'} ${ok ? 'animate-breathe' : ''}`} />
      <span className="text-[8px] font-mono text-slate-500 uppercase">{label}</span>
    </div>
  );
}


