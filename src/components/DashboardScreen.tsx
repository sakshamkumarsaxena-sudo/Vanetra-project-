import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapContainer, TileLayer, Circle } from 'react-leaflet';
import type { SensorData, IncidentEvent } from '../types';
import {
  Radio, Plane, Clock, Shield,
  Wifi, ChevronRight, ChevronDown, Volume2, AlertTriangle, BrainCircuit, Crosshair
} from 'lucide-react';

import { formatDuration, timeAgo } from '../utils';

interface DashboardProps {
  data: SensorData;
  events: IncidentEvent[];
  onNavigateToMap: () => void;
  onOpenSectorSelector: () => void;
  onToggleDevMode: () => void;
  onDismiss: () => void;
}

function PreviewMap({
  center,
  radius,
  dotColor,
  isThreat
}: {
  center: [number, number],
  radius: number,
  dotColor: string,
  isThreat: boolean
}) {
  return (
    <MapContainer center={center} zoom={14} zoomControl={false} dragging={false} touchZoom={false} scrollWheelZoom={false} doubleClickZoom={false} style={{ width: '100%', height: '100%' }}>
      <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
      <Circle center={center} radius={radius} pathOptions={{ color: dotColor, fillColor: dotColor, fillOpacity: isThreat ? 0.12 : 0.06, weight: isThreat ? 2 : 1, dashArray: isThreat ? undefined : '4 6' }} />
    </MapContainer>
  );
}

export default function DashboardScreen({ data, events, onNavigateToMap, onOpenSectorSelector, onToggleDevMode, onDismiss }: DashboardProps) {
  const [now, setNow] = useState(Date.now());
  const [devTapCount, setDevTapCount] = useState(0);
  const [showAgenticSuggestion, setShowAgenticSuggestion] = useState(true);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (devTapCount >= 3) { onToggleDevMode(); setDevTapCount(0); }
    const reset = setTimeout(() => setDevTapCount(0), 1500);
    return () => clearTimeout(reset);
  }, [devTapCount, onToggleDevMode]);

  const patrolDuration = formatDuration(now - data.patrol.startTime);
  const currentTime = new Date(now).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });

  const threatIsHigh = data.threat.level === 'HIGH';
  const threatColor   = threatIsHigh ? '#FF2A55' : '#FFB340';
  const threatBg      = threatIsHigh ? 'rgba(255,42,85,0.08)'  : 'rgba(255,179,64,0.07)';
  const threatBorder  = threatIsHigh ? 'rgba(255,42,85,0.2)'   : 'rgba(255,179,64,0.18)';


  return (
    <div className="w-full h-full flex flex-col bg-tactical-mesh overflow-y-auto pb-6 safe-top" style={{ fontFamily: '"Inter", sans-serif' }}>

      {/* ── Header ── */}
      <div className="sticky top-0 z-20 backdrop-blur-xl border-b" style={{ background: 'rgba(11,12,20,0.9)', borderColor: 'rgba(255,255,255,0.05)' }}>
        <div className="px-5 pt-4 pb-3 flex justify-between items-center">
          {/* Left: sector selector */}
          <button onClick={onOpenSectorSelector} className="text-left group flex-1 min-w-0">
            <p
              className="text-[9px] font-mono tracking-[0.2em] mb-0.5"
              style={{ color: '#5A5D7A' }}
              onClick={e => { e.stopPropagation(); setDevTapCount(c => c + 1); }}
            >
              VANETRA ◆ C2
            </p>
            <h1 className="text-base font-heading font-bold flex items-center gap-1.5 truncate leading-tight" style={{ color: '#E2E4F0' }}>
              <span className="truncate">{data.patrol.sectorName}</span>
              <ChevronDown size={13} className="shrink-0 mt-0.5" style={{ color: '#5A5D7A' }} />
            </h1>
          </button>

          {/* Right: clock */}
          <div className="text-right shrink-0 ml-4">
            <p className="font-mono font-semibold tabular-nums" style={{ color: '#E2E4F0', fontSize: '20px', letterSpacing: '-0.02em' }}>{currentTime}</p>
            <p className="text-[9px] font-mono flex items-center gap-1 justify-end mt-0.5" style={{ color: '#5A5D7A' }}>
              <Clock size={8} />{patrolDuration}
            </p>
          </div>
        </div>
      </div>

      <div className="px-4 flex flex-col gap-5 mt-4">

        {/* ── KPI Strip ── */}
        <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-0.5">
          {[
            { label: 'Audio Peak', value: `${data.audio.peakDb.toFixed(0)}`, unit: 'dB', color: data.audio.peakDb > -20 ? '#FF2A55' : data.audio.peakDb > -40 ? '#FFB340' : '#00F5A0' },
            { label: 'Latency',    value: `${data.system.latencyMs.toFixed(0)}`, unit: 'ms', color: data.system.latencyMs < 80 ? '#00F5A0' : '#FFB340' },
            { label: 'Heading',    value: `${Math.abs(data.gps.heading).toFixed(0)}`, unit: '°', color: '#00D4FF' },
            { label: 'Threat',     value: data.threat.level === 'NONE' ? 'NONE' : data.threat.level, unit: '', color: data.threat.level === 'HIGH' ? '#FF2A55' : data.threat.level === 'LOW' ? '#FFB340' : '#00F5A0' },
          ].map(kpi => (
            <div key={kpi.label} className="kpi-card">
              <p className="font-mono text-[8px] tracking-widest mb-1.5" style={{ color: '#5A5D7A' }}>{kpi.label}</p>
              <div className="flex items-baseline gap-0.5">
                <span className="font-mono font-semibold text-lg leading-none tabular-nums" style={{ color: kpi.color }}>{kpi.value}</span>
                {kpi.unit && <span className="font-mono text-[9px]" style={{ color: '#5A5D7A' }}>{kpi.unit}</span>}
              </div>
              <div className="mt-2 h-0.5 rounded-full" style={{ background: kpi.color, opacity: 0.35 }} />
            </div>
          ))}
        </div>

        {/* ── Main State Card: Map Preview / Threat ── */}
        <AnimatePresence mode="wait">
          {data.threat.level === 'NONE' ? (
            <motion.div
              key="nominal"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="relative w-full rounded-2xl overflow-hidden"
              style={{ height: '192px', border: '1px solid rgba(0,245,160,0.12)' }}
            >
              {/* Live map */}
              <PreviewMap center={[data.gps.lat, data.gps.lng]} radius={600} dotColor="#00F5A0" isThreat={false} />

              {/* Dark vignette overlay */}
              <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(11,12,20,0.85) 0%, rgba(11,12,20,0.25) 60%, transparent 100%)', zIndex: 400 }} />

              {/* Status pill */}
              <div className="absolute inset-0 flex items-center justify-center" style={{ zIndex: 401, pointerEvents: 'none' }}>
                <div className="flex flex-col items-center gap-2">
                  <div className="relative">
                    <div className="absolute inset-0 rounded-full animate-[ping_2.5s_cubic-bezier(0,0,0.2,1)_infinite]" style={{ border: '1.5px solid rgba(0,245,160,0.3)' }} />
                    <div className="w-14 h-14 rounded-full flex items-center justify-center" style={{ background: 'rgba(11,12,20,0.85)', border: '1.5px solid rgba(0,245,160,0.4)', boxShadow: '0 0 32px rgba(0,245,160,0.25)' }}>
                      <Shield size={22} style={{ color: '#00F5A0' }} />
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="font-heading font-bold text-xs tracking-[0.15em] uppercase" style={{ color: '#00F5A0' }}>System Nominal</p>
                    <p className="font-mono text-[9px] tracking-widest mt-0.5" style={{ color: 'rgba(0,245,160,0.5)' }}>All Clear</p>
                  </div>
                </div>
              </div>

              {/* Bottom badge */}
              <div className="absolute bottom-2.5 left-3.5" style={{ zIndex: 402 }}>
                <span className="font-mono text-[8px] tracking-widest" style={{ color: 'rgba(0,245,160,0.6)', background: 'rgba(11,12,20,0.7)', border: '1px solid rgba(0,245,160,0.12)', borderRadius: '4px', padding: '2px 6px' }}>LIVE SECTOR PREVIEW</span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="threat"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="relative w-full rounded-2xl overflow-hidden"
              style={{ border: `1px solid ${threatBorder}`, boxShadow: `0 0 48px ${threatIsHigh ? 'rgba(255,42,85,0.18)' : 'rgba(255,179,64,0.14)'}` }}
            >
              {/* Solid Background */}
              <div className="absolute inset-0" style={{ background: threatIsHigh ? '#1A080C' : '#1A1408', zIndex: 0 }} />



              <div className="relative p-5" style={{ zIndex: 10 }}>
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="relative w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: 'rgba(11,12,20,0.75)', border: `1px solid ${threatBorder}` }}>
                      <div className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full animate-ping" style={{ background: threatColor }} />
                      <div className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full" style={{ background: threatColor }} />
                      <AlertTriangle size={20} style={{ color: threatColor }} />
                    </div>
                    <div>
                      <h2 className="font-heading font-bold text-lg leading-none mb-1" style={{ color: '#E2E4F0' }}>{threatIsHigh ? 'Critical Alert' : 'Caution Alert'}</h2>
                      <span className="chip" style={{ background: threatBg, color: threatColor, border: `1px solid ${threatBorder}` }}>{data.threat.soundLabel}</span>
                    </div>
                  </div>
                  <button onClick={onDismiss} className="font-mono text-[9px] tracking-widest uppercase active:scale-95 transition-transform" style={{ background: 'rgba(255,255,255,0.06)', color: '#8B8FA8', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', padding: '6px 12px' }}>
                    Dismiss
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { label: 'Peak Audio', value: `${data.audio.peakDb.toFixed(0)} dB` },
                    { label: 'Coordinates', value: `${data.gps.lat.toFixed(4)}°` },
                  ].map(stat => (
                    <div key={stat.label} className="rounded-xl p-3" style={{ background: 'rgba(11,12,20,0.7)', border: `1px solid ${threatBorder}` }}>
                      <p className="font-mono text-[8px] tracking-widest mb-1" style={{ color: '#5A5D7A' }}>{stat.label.toUpperCase()}</p>
                      <p className="font-mono font-semibold text-sm" style={{ color: '#E2E4F0' }}>{stat.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Quick Actions ── */}
        <div>
          <div className="section-header mb-3">Quick Actions</div>
          <div className="grid grid-cols-3 gap-2.5">
            {[
              { icon: <Plane size={18} style={{ color: '#00D4FF' }} />, label: 'Dispatch Drone', accent: '#00D4FF' },
              { icon: <Radio size={18} style={{ color: '#FFB340' }} />, label: 'Radio Sector 7', accent: '#FFB340' },
              { icon: <Shield size={18} style={{ color: '#FF2A55' }} />, label: 'Emergency Lock', accent: '#FF2A55' },
            ].map(action => (
              <button
                key={action.label}
                className="flex flex-col items-center gap-2 py-4 rounded-xl active:scale-95 transition-transform"
                style={{ background: '#13141F', border: '1px solid rgba(255,255,255,0.06)' }}
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${action.accent}12`, border: `1px solid ${action.accent}22` }}>
                  {action.icon}
                </div>
                <span className="font-heading font-semibold text-[9px] tracking-wider uppercase text-center" style={{ color: '#8B8FA8', lineHeight: 1.2 }}>{action.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ── Predictive Intelligence ── */}
        <AnimatePresence>
          {showAgenticSuggestion && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
              <div className="section-header mb-3">Predictive Intelligence</div>
              <div className="rounded-2xl p-4 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, rgba(124,92,252,0.12) 0%, rgba(11,12,20,0.95) 100%)', border: '1px solid rgba(124,92,252,0.18)' }}>
                <div className="absolute top-0 right-0 w-28 h-28 rounded-full blur-3xl" style={{ background: 'rgba(124,92,252,0.15)', pointerEvents: 'none' }} />
                <div className="flex items-start gap-3 relative">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'rgba(124,92,252,0.15)', border: '1px solid rgba(124,92,252,0.25)' }}>
                    <BrainCircuit size={18} style={{ color: '#7C5CFC' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-heading font-bold text-sm" style={{ color: '#E2E4F0' }}>Agentic Patrol Suggestion</span>
                      <span className="chip chip-purple">Auto</span>
                    </div>
                    <p className="text-[11px] leading-relaxed mb-3" style={{ color: '#8B8FA8' }}>
                      Historical data combined with an incoming cold front suggests elevated poaching risk in <strong style={{ color: '#A78BFA' }}>Sector 4 (North Ridge)</strong> between 02:00–04:00.
                    </p>
                    <div className="flex gap-2">
                      <button onClick={() => setShowAgenticSuggestion(false)} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg font-heading font-bold text-[10px] tracking-wider uppercase active:scale-95 transition-transform" style={{ background: 'rgba(124,92,252,0.18)', color: '#A78BFA', border: '1px solid rgba(124,92,252,0.28)' }}>
                        <Crosshair size={11} /> Reroute Patrol
                      </button>
                      <button onClick={() => setShowAgenticSuggestion(false)} className="flex-1 py-2 rounded-lg font-heading font-bold text-[10px] tracking-wider uppercase active:scale-95 transition-transform" style={{ background: 'rgba(255,255,255,0.04)', color: '#5A5D7A', border: '1px solid rgba(255,255,255,0.06)' }}>
                        Dismiss
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Live Audio Waveform ── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="section-header flex-1">
              <Volume2 size={11} style={{ color: '#5A5D7A' }} /> Live Audio
            </div>
            <div className="flex items-center gap-1.5 ml-3">
              <span className="w-1.5 h-1.5 rounded-full animate-live-dot" style={{ background: '#FF2A55' }} />
              <span className="font-mono text-[9px]" style={{ color: '#5A5D7A' }}>REC</span>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden" style={{ background: '#13141F', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="relative overflow-hidden px-4 py-4">
              {/* Sweep line */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="w-[20%] h-full animate-sweep-line" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.03), transparent)' }} />
              </div>
              {/* Mirror waveform */}
              <div className="flex justify-center items-center gap-[2px]" style={{ height: '120px' }}>
                {data.audio.waveform.map((amp, i) => {
                  const h = Math.max(2, amp * 60);
                  const topBg = amp > 0.7 ? '#FF2A55' : amp > 0.4 ? '#FFB340' : 'rgba(0,245,160,0.8)';
                  const botBg = amp > 0.7 ? 'rgba(255,42,85,0.6)' : amp > 0.4 ? 'rgba(255,179,64,0.5)' : 'rgba(0,245,160,0.4)';
                  
                  return (
                    <div key={i} className="flex flex-col gap-[1px]">
                      <motion.div
                        animate={{ height: `${h}px` }}
                        transition={{ duration: 0.08, ease: 'easeOut' }}
                        style={{ width: '4px', borderRadius: '2px 2px 0 0', background: topBg, alignSelf: 'flex-end' }}
                      />
                      <motion.div
                        animate={{ height: `${h}px` }}
                        transition={{ duration: 0.08, ease: 'easeOut' }}
                        style={{ width: '4px', borderRadius: '0 0 2px 2px', background: botBg, opacity: 0.6, alignSelf: 'flex-start' }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-between items-center px-4 py-2.5" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[8px] tracking-widest" style={{ color: '#5A5D7A' }}>PEAK</span>
                <span className="font-mono font-semibold text-sm tabular-nums" style={{ color: data.audio.peakDb > -20 ? '#FF2A55' : data.audio.peakDb > -40 ? '#E2E4F0' : '#5A5D7A' }}>
                  {data.audio.peakDb.toFixed(0)} dB
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Wifi size={9} style={{ color: '#5A5D7A' }} />
                <span className="font-mono text-[9px] tabular-nums" style={{ color: '#5A5D7A' }}>{data.system.latencyMs.toFixed(0)}ms</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Recent Activity ── */}
        <div className="pb-2">
          <div className="flex items-center justify-between mb-3">
            <div className="section-header flex-1">Recent Activity</div>
            <button onClick={onNavigateToMap} className="flex items-center gap-0.5 font-heading font-semibold text-[10px] ml-3 active:opacity-70" style={{ color: '#00F5A0' }}>
              View All <ChevronRight size={11} />
            </button>
          </div>

          <div className="flex flex-col gap-2">
            {events.length === 0 && (
              <div className="rounded-xl p-5 text-center" style={{ background: '#13141F', border: '1px solid rgba(255,255,255,0.06)' }}>
                <p className="text-sm" style={{ color: '#5A5D7A' }}>No events yet</p>
                <p className="text-[10px] mt-1" style={{ color: '#3A3D52' }}>System monitoring active</p>
              </div>
            )}
            {events.slice(0, 3).map((evt, idx) => {
              const isHigh = evt.type === 'THREAT_HIGH';
              const isLow  = evt.type === 'THREAT_LOW';
              const isDrone = evt.type === 'DRONE_DISPATCHED';
              const borderColor = isHigh ? '#FF2A55' : isLow ? '#FFB340' : isDrone ? '#00D4FF' : '#3A3D52';
              const chipClass = isHigh ? 'chip-red' : isLow ? 'chip-amber' : isDrone ? 'chip-cyan' : 'chip-gray';
              const chipLabel = isHigh ? 'CRITICAL' : isLow ? 'CAUTION' : isDrone ? 'DRONE' : 'INFO';

              return (
                <motion.div
                  key={evt.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.06 }}
                  className="event-card flex items-center gap-3 px-3.5 py-3 active:scale-[0.98] transition-transform"
                  style={{ borderLeftColor: borderColor }}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium truncate leading-tight" style={{ color: '#E2E4F0' }}>{evt.title}</p>
                    <p className="font-mono text-[8px] tracking-wider mt-0.5" style={{ color: '#5A5D7A' }}>{timeAgo(evt.timestamp)}</p>
                  </div>
                  <span className={`chip ${chipClass} shrink-0`}>{chipLabel}</span>
                </motion.div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
