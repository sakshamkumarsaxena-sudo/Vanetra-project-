import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Sector, SectorId } from '../types';
import { 
  MapPin, Radio, Camera, Plane,
  X, Search, Shield, AlertTriangle, CheckCircle2, WifiOff
} from 'lucide-react';

interface SectorSelectorProps {
  sectors: Sector[];
  activeSectorId: SectorId;
  onSelectSector: (sector: Sector) => void;
  isOpen: boolean;
  onClose: () => void;
}

export default function SectorSelector({ 
  sectors, activeSectorId, onSelectSector, isOpen, onClose 
}: SectorSelectorProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredSectors = sectors.filter(
    (s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.zone.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const grouped = filteredSectors.reduce<Record<string, Sector[]>>((acc, s) => {
    if (!acc[s.zone]) acc[s.zone] = [];
    acc[s.zone].push(s);
    return acc;
  }, {});

  const activeCount = sectors.filter(s => s.status === 'ACTIVE').length;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 z-[900] backdrop-blur-md"
          />

          {/* Panel */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="absolute bottom-0 left-0 right-0 z-[950] bg-tactical-dark rounded-t-3xl border-t border-white/[0.04] flex flex-col"
            style={{ maxHeight: '85vh' }}
          >
            {/* Handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-8 h-0.5 rounded-full bg-slate-600/60" />
            </div>

            {/* Header */}
            <div className="px-5 pt-1 pb-3 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-heading font-bold text-slate-100">Switch Sector</h2>
                <p className="text-[9px] text-slate-500/80 mt-0.5 uppercase tracking-[0.2em] font-heading">
                  {activeCount} active · {sectors.length} total
                </p>
              </div>
              <button 
                onClick={onClose}
                className="w-9 h-9 rounded-xl bg-tactical-gray-light/40 flex items-center justify-center text-slate-500 active:scale-90 transition-transform"
              >
                <X size={16} />
              </button>
            </div>

            {/* Search */}
            <div className="px-5 pb-3">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500/60" />
                <input
                  type="text"
                  placeholder="Search sectors or zones..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-tactical-gray-light/30 border border-white/[0.04] rounded-xl pl-9 pr-4 py-2.5 text-[12px] text-slate-200 placeholder-slate-500/60 focus:outline-none focus:border-operational-green/20 transition-colors"
                />
              </div>
            </div>

            {/* Sector List */}
            <div className="flex-1 overflow-y-auto px-5 pb-8">
              {Object.entries(grouped).map(([zone, zoneSectors]) => (
                <div key={zone} className="mb-5">
                  <p className="text-[8px] uppercase font-heading tracking-[0.25em] text-slate-500/60 mb-2 flex items-center gap-1.5">
                    <MapPin size={8} />
                    {zone}
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {zoneSectors.map((sector) => {
                      const isActive = sector.id === activeSectorId;
                      const statusColor = sector.status === 'ACTIVE' 
                        ? 'text-operational-green' 
                        : sector.status === 'STANDBY' 
                          ? 'text-yellow-400' 
                          : 'text-slate-500/50';
                      const StatusIcon = sector.status === 'ACTIVE' 
                        ? CheckCircle2 
                        : sector.status === 'STANDBY' 
                          ? AlertTriangle 
                          : WifiOff;

                      return (
                        <button
                          key={sector.id}
                          onClick={() => {
                            if (sector.status !== 'OFFLINE') {
                              onSelectSector(sector);
                              onClose();
                            }
                          }}
                          disabled={sector.status === 'OFFLINE'}
                          className={`w-full text-left rounded-xl p-3.5 transition-all active:scale-[0.98] ${
                            isActive 
                              ? 'bg-operational-green/6 border border-operational-green/15 sensor-card-ok' 
                              : sector.status === 'OFFLINE'
                                ? 'glass-panel opacity-30 cursor-not-allowed'
                                : 'glass-panel'
                          }`}
                        >
                          {/* Header */}
                          <div className="flex items-center justify-between mb-1.5">
                            <div className="flex items-center gap-2 min-w-0">
                              <h3 className="font-heading font-semibold text-[12px] text-slate-200 truncate">{sector.name}</h3>
                              {isActive && (
                                <span className="text-[7px] px-1.5 py-0.5 rounded bg-operational-green/15 text-operational-green font-bold uppercase tracking-wider shrink-0 border border-operational-green/15">
                                  Current
                                </span>
                              )}
                            </div>
                            <StatusIcon size={12} className={statusColor} />
                          </div>

                          {/* Meta */}
                          <div className="flex items-center gap-3 text-[9px] text-slate-500/60 mb-2">
                            <span className="font-mono tabular-nums">{sector.area}</span>
                            <span className={`${statusColor} font-bold uppercase tracking-wider text-[8px]`}>{sector.status}</span>
                          </div>

                          {/* Sensors */}
                          <div className="flex items-center gap-3">
                            <SensorCount icon={<Radio size={10} />} count={sector.sensors.audioNodes} label="Ears" />
                            <SensorCount icon={<Camera size={10} />} count={sector.sensors.cameraTraps} label="Cams" />
                            <SensorCount icon={<Plane size={10} />} count={sector.sensors.drones} label="UAV" />
                            
                            {sector.threatHistory.last24h > 0 && (
                              <div className="ml-auto flex items-center gap-1 text-[9px]">
                                <Shield size={9} className="text-threat-red" />
                                <span className="text-threat-red font-bold font-mono tabular-nums">{sector.threatHistory.last24h}</span>
                                <span className="text-slate-500/50">/ 24h</span>
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              {filteredSectors.length === 0 && (
                <div className="text-center py-12">
                  <Search size={24} className="text-slate-600/40 mx-auto mb-3" />
                  <p className="text-slate-500 text-[12px]">No sectors match "{searchQuery}"</p>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function SensorCount({ icon, count, label }: { icon: React.ReactNode; count: number; label: string }) {
  return (
    <div className="flex items-center gap-1 text-[9px] text-slate-400/60">
      {icon}
      <span className="font-mono font-bold text-slate-300/80 tabular-nums">{count}</span>
      <span>{label}</span>
    </div>
  );
}
