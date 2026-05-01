import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import type { SensorData } from '../types';
import { AlertTriangle, Crosshair, Camera, ShieldAlert, X, Volume2 } from 'lucide-react';

export default function ThreatOverlay({ data, onDismiss, onDispatchDrone }: { 
  data: SensorData; 
  onDismiss: (resolution: 'confirmed' | 'false_alarm' | 'dismissed') => void;
  onDispatchDrone: () => void;
}) {
  const angle = data.threat.angleFromUser ?? 0;
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-[1000] bg-tactical-dark flex flex-col items-center overflow-hidden safe-top"
    >
      {/* Pulsing Border */}
      <motion.div
        animate={{ 
          boxShadow: [
            'inset 0 0 0 3px #ef4444', 
            'inset 0 0 0 12px rgba(239, 68, 68, 0.1)', 
            'inset 0 0 0 3px #ef4444'
          ] 
        }}
        transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
        className="absolute inset-0 pointer-events-none rounded-none"
      />

      {/* Header */}
      <div className="w-full px-6 pt-8 pb-2 text-center relative z-10 flex flex-col items-center">
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
        >
          <div className="w-16 h-16 rounded-2xl bg-threat-red/15 flex items-center justify-center mb-3">
            <AlertTriangle size={36} className="text-threat-red" />
          </div>
        </motion.div>
        <h1 className="text-xl font-heading font-bold text-threat-red uppercase tracking-[0.2em]">
          Threat Detected
        </h1>
        <p className="text-slate-300 mt-1.5 text-base font-medium">
          {data.threat.soundLabel || 'Unknown sound'}
        </p>
        <div className="mt-2 flex items-center gap-4 text-xs text-slate-500">
          <span className="font-mono bg-tactical-gray px-2 py-0.5 rounded">
            T+{String(Math.floor(elapsed / 60)).padStart(2, '0')}:{String(elapsed % 60).padStart(2, '0')}
          </span>
          <span className="flex items-center gap-1">
            <Volume2 size={11} />
            <span className="font-mono">{data.audio.peakDb.toFixed(0)} dB</span>
          </span>
        </div>
      </div>

      {/* Compass */}
      <div className="flex-1 flex items-center justify-center">
        <div className="relative w-48 h-48 flex items-center justify-center">
          {/* Rings */}
          <div className="absolute inset-0 rounded-full border border-slate-700/30 bg-tactical-gray/15" />
          <div className="absolute inset-5 rounded-full border border-slate-700/20" />
          <div className="absolute inset-11 rounded-full border border-slate-700/15" />
          
          {/* Cardinals */}
          <span className="absolute -top-5 text-[10px] font-mono text-slate-500 font-bold">N</span>
          <span className="absolute -bottom-5 text-[10px] font-mono text-slate-600">S</span>
          <span className="absolute -left-4 text-[10px] font-mono text-slate-600">W</span>
          <span className="absolute -right-4 text-[10px] font-mono text-slate-600">E</span>

          {/* Sweep */}
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
            className="absolute inset-0 rounded-full"
            style={{ background: 'conic-gradient(from 0deg, rgba(239,68,68,0) 0%, rgba(239,68,68,0.12) 12%, rgba(239,68,68,0) 18%)' }}
          />

          {/* Center */}
          <div className="absolute w-3 h-3 bg-operational-green rounded-full shadow-[0_0_8px_rgba(16,185,129,0.6)]" />

          {/* Threat pointer */}
          <motion.div 
            initial={{ rotate: 0 }}
            animate={{ rotate: angle }}
            transition={{ type: "spring", damping: 15 }}
            className="absolute inset-0 flex justify-center"
          >
            <div className="w-0.5 h-24 origin-bottom relative">
              <div className="absolute -top-1 -translate-x-1/2 w-4 h-4 text-threat-red drop-shadow-[0_0_6px_rgba(239,68,68,0.7)]">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2l6 10h-12z" />
                </svg>
              </div>
            </div>
          </motion.div>
          
          {/* Bearing Label */}
          <div className="absolute -bottom-10 text-center">
            <span className="font-mono text-slate-400 text-sm tabular-nums bg-tactical-gray px-3 py-1 rounded-lg">
              BRG {angle.toString().padStart(3, '0')}°
            </span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="w-full px-5 pb-8 pt-2 flex flex-col gap-2.5 relative z-10 safe-bottom">
        {/* Primary */}
        <button 
          onClick={() => { onDispatchDrone(); onDismiss('confirmed'); }}
          className="w-full min-h-[56px] bg-threat-red hover:bg-red-500 text-white font-heading font-bold uppercase tracking-[0.15em] rounded-2xl flex items-center justify-center gap-3 active:scale-[0.97] transition-transform text-[15px] shadow-lg shadow-red-500/20"
        >
          <Crosshair size={20} />
          Dispatch Drone
        </button>
        
        {/* Secondary row */}
        <div className="flex gap-2.5">
          <button 
            onClick={() => onDismiss('false_alarm')}
            className="flex-1 min-h-[56px] glass-panel-elevated rounded-2xl flex flex-col items-center justify-center gap-1 active:scale-[0.97] transition-transform"
          >
            <Camera size={17} className="text-slate-400" />
            <span className="text-[10px] uppercase tracking-wider text-slate-400 font-medium">Cameras</span>
          </button>
          
          <button 
            onClick={() => onDismiss('confirmed')}
            className="flex-1 min-h-[56px] glass-panel-elevated rounded-2xl flex flex-col items-center justify-center gap-1 active:scale-[0.97] transition-transform"
          >
            <ShieldAlert size={17} className="text-slate-400" />
            <span className="text-[10px] uppercase tracking-wider text-slate-400 font-medium">Guards</span>
          </button>
        </div>

        {/* Dismiss — clearly de-emphasized */}
        <button 
          onClick={() => onDismiss('dismissed')}
          className="flex items-center justify-center gap-1.5 text-slate-600 hover:text-slate-400 text-[10px] uppercase tracking-[0.15em] py-2 mt-1 transition-colors"
        >
          <X size={12} />
          Dismiss
        </button>
      </div>
    </motion.div>
  );
}
