import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { IncidentEvent, ManualReport, SensorData, ReportCategory } from '../types';
import { MapPin, FileText, Plus, X, Zap, PenLine, Send, Eye, AlertTriangle, PawPrint, Wrench, CheckCircle2, Search, Layers } from 'lucide-react';

type FilterType = 'ALL' | 'THREATS' | 'SYSTEM' | 'RESOLVED' | 'AUTO' | 'MANUAL';

import { timeAgo, timeGroup, getEventColor, getEventTag } from '../utils';

function matchesFilter(event: IncidentEvent, filter: FilterType): boolean {
  if (filter === 'ALL') return true;
  if (filter === 'THREATS') return event.type === 'THREAT_HIGH' || event.type === 'THREAT_LOW';
  if (filter === 'SYSTEM') return event.type === 'SYSTEM' || event.type === 'DRONE_DISPATCHED';
  if (filter === 'RESOLVED') return event.type === 'RESOLVED' || event.type === 'FALSE_ALARM';
  if (filter === 'AUTO') return event.source === 'HARDWARE';
  if (filter === 'MANUAL') return event.source === 'MANUAL';
  return true;
}

const CATEGORY_OPTIONS: { value: ReportCategory; label: string; icon: React.ReactNode }[] = [
  { value: 'observation', label: 'Observation', icon: <Eye size={14} /> },
  { value: 'threat', label: 'Threat', icon: <AlertTriangle size={14} /> },
  { value: 'wildlife', label: 'Wildlife', icon: <PawPrint size={14} /> },
  { value: 'equipment', label: 'Equipment', icon: <Wrench size={14} /> },
];

interface IncidentLogProps {
  events: IncidentEvent[];
  data: SensorData;
  onAddManualReport: (report: ManualReport) => void;
}

export default function IncidentLogScreen({ events, data, onAddManualReport }: IncidentLogProps) {
  const [filter, setFilter] = useState<FilterType>('ALL');
  const [timeFilter, setTimeFilter] = useState<'ALL' | '5M' | '1H'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showReportForm, setShowReportForm] = useState(false);
  const [showToast, setShowToast] = useState(false);

  // Report form state
  const [reportCategory, setReportCategory] = useState<ReportCategory>('observation');
  const [reportDescription, setReportDescription] = useState('');
  const [reportSeverity, setReportSeverity] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('LOW');

  const filteredEvents = events.filter((e) => {
    if (!matchesFilter(e, filter)) return false;
    if (timeFilter === '5M' && Date.now() - e.timestamp > 5 * 60000) return false;
    if (timeFilter === '1H' && Date.now() - e.timestamp > 60 * 60000) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return e.title.toLowerCase().includes(q) || 
             e.description.toLowerCase().includes(q) ||
             e.id.toLowerCase().includes(q) ||
             e.lat.toString().includes(q) ||
             e.lng.toString().includes(q);
    }
    return true;
  });
  const threatCount = events.filter(e => e.type === 'THREAT_HIGH' || e.type === 'THREAT_LOW').length;
  const manualCount = events.filter(e => e.source === 'MANUAL').length;

  // Group events by time period
  let lastGroup = '';

  const handleSubmitReport = () => {
    if (!reportDescription.trim()) return;
    onAddManualReport({
      category: reportCategory,
      description: reportDescription.trim(),
      lat: data.gps.lat,
      lng: data.gps.lng,
      severity: reportSeverity,
    });
    setReportDescription('');
    setReportCategory('observation');
    setReportSeverity('LOW');
    setShowReportForm(false);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2500);
  };

  const filterCounts: Record<FilterType, number> = {
    ALL: events.length,
    THREATS: events.filter(e => e.type === 'THREAT_HIGH' || e.type === 'THREAT_LOW').length,
    SYSTEM: events.filter(e => e.type === 'SYSTEM' || e.type === 'DRONE_DISPATCHED').length,
    RESOLVED: events.filter(e => e.type === 'RESOLVED' || e.type === 'FALSE_ALARM').length,
    AUTO: events.filter(e => e.source === 'HARDWARE').length,
    MANUAL: manualCount,
  };

  const renderDescription = (text: string) => {
    return text.split(/(-\d+\s*dB)/g).map((part, i) => 
      part.match(/-\d+\s*dB/) 
        ? <span key={i} className="font-mono text-slate-300 font-bold bg-white/5 px-1 py-0.5 rounded tracking-wide border border-white/10">{part}</span> 
        : part
    );
  };

  return (
    <div className="w-full h-full flex flex-col bg-tactical-mesh overflow-hidden safe-top relative" style={{ fontFamily: '"Inter", sans-serif' }}>
      {/* Header */}
      <div className="px-5 pt-5 pb-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-heading font-bold" style={{ color: '#E2E4F0', letterSpacing: '-0.02em' }}>Field Logs</h2>
            <p className="font-mono text-[9px] tracking-widest mt-0.5" style={{ color: '#5A5D7A' }}>
              {events.length} EVENTS · {threatCount} THREATS · {manualCount} FIELD REPORTS
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full animate-live-dot" style={{ background: '#00F5A0' }} />
            <span className="font-mono text-[9px] tracking-widest" style={{ color: '#5A5D7A' }}>LIVE</span>
          </div>
        </div>
      </div>

      {/* Search & Time Filters */}
      <div className="px-4 pb-3 flex flex-col gap-2">
        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#5A5D7A' }} />
          <input
            type="text"
            placeholder="Search ID, coordinates, keywords..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 text-[11px] focus:outline-none transition-colors rounded-xl"
            style={{ background: '#1C1E2E', border: '1px solid rgba(255,255,255,0.06)', color: '#E2E4F0', fontFamily: '"Inter", sans-serif' }}
          />
        </div>
        <div className="flex gap-1.5">
          {(['ALL', '5M', '1H'] as const).map(tf => (
            <button
              key={tf}
              onClick={() => setTimeFilter(tf)}
              className="flex-1 py-1.5 rounded-lg font-mono text-[9px] tracking-widest uppercase transition-all"
              style={timeFilter === tf
                ? { background: 'rgba(0,212,255,0.1)', color: '#00D4FF', border: '1px solid rgba(0,212,255,0.2)' }
                : { background: '#1C1E2E', color: '#5A5D7A', border: '1px solid rgba(255,255,255,0.04)' }
              }
            >
              {tf === 'ALL' ? 'All Time' : tf === '5M' ? '< 5 Mins' : '< 1 Hour'}
            </button>
          ))}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="px-4 pb-3 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {(['ALL', 'THREATS', 'SYSTEM', 'RESOLVED', 'AUTO', 'MANUAL'] as FilterType[]).map((f) => {
          const isActive = filter === f;
          const count = filterCounts[f];
          const activeStyle = f === 'AUTO'
            ? { background: 'rgba(0,212,255,0.1)', color: '#00D4FF', border: '1px solid rgba(0,212,255,0.2)' }
            : f === 'MANUAL'
              ? { background: 'rgba(124,92,252,0.1)', color: '#7C5CFC', border: '1px solid rgba(124,92,252,0.2)' }
              : f === 'THREATS'
                ? { background: 'rgba(255,42,85,0.08)', color: '#FF2A55', border: '1px solid rgba(255,42,85,0.2)' }
                : { background: 'rgba(0,245,160,0.08)', color: '#00F5A0', border: '1px solid rgba(0,245,160,0.18)' };
          return (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="px-2.5 py-1.5 rounded-lg font-heading text-[9px] tracking-wider font-bold whitespace-nowrap transition-all flex items-center gap-1.5"
              style={isActive ? activeStyle : { background: '#1C1E2E', color: '#5A5D7A', border: '1px solid rgba(255,255,255,0.04)' }}
            >
              {f === 'AUTO' && <Zap size={9} />}
              {f === 'MANUAL' && <PenLine size={9} />}
              {f}
              {count > 0 && (
                <span className="px-1 rounded" style={{ background: 'rgba(255,255,255,0.08)', fontSize: '8px' }}>{count}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Timeline */}
      <div className="flex-1 overflow-y-auto px-4 pb-24">
        <AnimatePresence mode="popLayout">
          {filteredEvents.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16 flex flex-col items-center"
            >
              <div className="w-12 h-12 rounded-xl bg-tactical-gray-light/40 flex items-center justify-center mb-3">
                <FileText size={20} className="text-slate-600" />
              </div>
              <p className="text-slate-400 text-[13px] font-medium">No matching events</p>
              <p className="text-slate-600 text-[10px] mt-1">Try selecting a different filter</p>
            </motion.div>
          )}

          {filteredEvents.map((event, idx) => {
            const color = getEventColor(event.type);
            const tag = getEventTag(event.type);
            const group = timeGroup(event.timestamp);
            const showGroupLabel = group !== lastGroup;
            lastGroup = group;

            return (
              <motion.div
                key={event.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: idx * 0.02 }}
              >
                {/* Time group label */}
                {showGroupLabel && (
                  <div className="flex items-center gap-2 mt-3 mb-2 first:mt-0">
                    <span className="text-[8px] text-slate-500/60 uppercase font-heading tracking-[0.2em] font-bold">{group}</span>
                    <div className="flex-1 h-px bg-gradient-to-r from-slate-700/30 to-transparent" />
                  </div>
                )}

                <div className="relative pl-6 pb-3">
                  {/* Timeline connector */}
                  {idx < filteredEvents.length - 1 && (
                    <div className="absolute left-[3.5px] top-5 bottom-0 w-px bg-slate-700/20" />
                  )}

                  {/* Timeline dot */}
                  <div
                    className="absolute left-0 top-3.5 w-2 h-2 rounded-full ring-2 ring-tactical-dark"
                    style={{ backgroundColor: color }}
                  />

                  <div
                    className="p-3.5 rounded-xl"
                    style={{
                      background: '#13141F',
                      borderLeft: `3px solid ${color}`,
                      border: `1px solid rgba(255,255,255,0.05)`,
                      borderLeftWidth: '3px',
                      borderLeftColor: color,
                      ...(event.type === 'THREAT_HIGH' ? { boxShadow: '0 0 20px rgba(255,42,85,0.08)' } : {}),
                    }}
                  >
                    <div className="flex justify-between items-start gap-2 mb-1">
                      <h3 className="font-heading font-semibold text-slate-200 text-[12px] leading-tight flex-1">{event.title}</h3>
                      <div className="flex items-center gap-1 shrink-0">
                        {/* Source badge */}
                        <span className={`text-[7px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider flex items-center gap-0.5 ${
                          event.source === 'MANUAL'
                            ? 'bg-purple-500/10 text-purple-400 border border-purple-500/15'
                            : 'bg-blue-500/10 text-blue-400 border border-blue-500/15'
                        }`}>
                          {event.source === 'MANUAL' ? <PenLine size={7} /> : <Zap size={7} />}
                          {event.source === 'MANUAL' ? 'FIELD' : 'AUTO'}
                        </span>
                        {/* Type badge */}
                        <span
                          className="text-[7px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider"
                          style={{
                            color: event.type === 'SYSTEM' ? '#64748b' : color,
                            backgroundColor: event.type === 'SYSTEM' ? 'rgba(100,116,139,0.1)' : `${color}10`,
                            border: `1px solid ${event.type === 'SYSTEM' ? 'rgba(100,116,139,0.15)' : `${color}20`}`
                          }}
                        >
                          {tag}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      {event.confidence && (
                        <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded tracking-wider border ${
                          event.confidence > 90 ? 'bg-threat-red/10 text-threat-red border-threat-red/20' :
                          event.confidence > 80 ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' :
                          'bg-slate-700/30 text-slate-400 border-slate-600/30'
                        }`}>
                          {event.confidence}% CONF
                        </span>
                      )}
                      {event.type === 'THREAT_HIGH' && (
                        <span className="text-[8px] font-mono font-bold px-1.5 py-0.5 rounded tracking-wider border bg-purple-500/10 text-purple-400 border-purple-500/30 flex items-center gap-1 shadow-[0_0_10px_rgba(168,85,247,0.15)]">
                          <Layers size={8} /> 3-NODE CLUSTER
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-400/80 mb-2 leading-relaxed">{renderDescription(event.description)}</p>
                    
                    {event.type === 'THREAT_HIGH' && (
                      <div className="relative w-full h-16 bg-[#0b1221] rounded-lg border border-threat-red/20 overflow-hidden mb-2 mt-1 shadow-inner shadow-black/50">
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_#0b1221_100%)] opacity-80 z-10" />
                        <svg className="absolute inset-0 w-full h-full opacity-40" xmlns="http://www.w3.org/2000/svg">
                          <defs>
                            <pattern id={`minimap-grid-${event.id}`} width="10" height="10" patternUnits="userSpaceOnUse">
                              <path d="M 10 0 L 0 0 0 10" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-threat-red" />
                            </pattern>
                          </defs>
                          <rect width="100%" height="100%" fill={`url(#minimap-grid-${event.id})`} />
                          <circle cx="50%" cy="50%" r="20" fill="none" stroke="#ef4444" strokeWidth="0.5" strokeOpacity="0.8" />
                          <circle cx="50%" cy="50%" r="40" fill="none" stroke="#ef4444" strokeWidth="0.5" strokeOpacity="0.3" />
                          <line x1="50%" y1="0" x2="50%" y2="100%" stroke="#ef4444" strokeWidth="0.5" strokeOpacity="0.5" />
                          <line x1="0" y1="50%" x2="100%" y2="50%" stroke="#ef4444" strokeWidth="0.5" strokeOpacity="0.5" />
                        </svg>
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
                          <svg width="10" height="10" viewBox="0 0 24 24"><polygon points="12,2 22,12 12,22 2,12" fill="#ef4444" /></svg>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between text-[9px] text-slate-500/60">
                      <div className="flex items-center gap-1">
                        <MapPin size={8} />
                        <span className="font-mono tabular-nums">{event.lat.toFixed(4)}°N</span>
                      </div>
                      <span className="font-mono">{timeAgo(event.timestamp)}</span>
                    </div>

                    {/* Verification Workflow */}
                    {(event.type === 'THREAT_HIGH' || event.type === 'THREAT_LOW') && !event.resolved && (
                      <div className="mt-3 pt-3 border-t border-white/[0.04] flex gap-1.5">
                        <button className="flex-1 py-1.5 rounded-lg bg-threat-red/10 text-threat-red border border-threat-red/30 text-[8px] uppercase tracking-[0.1em] font-bold active:scale-95 transition-all">Unverified</button>
                        <button className="flex-1 py-1.5 rounded-lg bg-tactical-gray-light/30 text-slate-400 hover:text-yellow-400 hover:bg-yellow-500/10 border border-transparent hover:border-yellow-500/30 text-[8px] uppercase tracking-[0.1em] font-bold active:scale-95 transition-all">Investigating</button>
                        <button className="flex-1 py-1.5 rounded-lg bg-tactical-gray-light/30 text-slate-400 hover:text-operational-green hover:bg-operational-green/10 border border-transparent hover:border-operational-green/30 text-[8px] uppercase tracking-[0.1em] font-bold active:scale-95 transition-all">Resolved</button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* FAB */}
      <button
        onClick={() => setShowReportForm(true)}
        className="absolute bottom-20 right-4 z-[500] h-14 w-14 rounded-2xl flex items-center justify-center active:scale-90 transition-transform"
        style={{ background: '#7C5CFC', boxShadow: '0 8px 24px rgba(124,92,252,0.35)' }}
      >
        <Plus size={22} style={{ color: '#fff' }} />
      </button>

      {/* Manual Report Bottom Sheet */}
      <AnimatePresence>
        {showReportForm && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowReportForm(false)}
              className="absolute inset-0 bg-black/60 z-[600] backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="absolute bottom-0 left-0 right-0 z-[650] rounded-t-3xl"
              style={{ background: '#0B0C14', borderTop: '1px solid rgba(255,255,255,0.08)' }}
            >
              {/* Handle */}
              <div className="flex justify-center pt-3 pb-1">
                <div className="w-8 h-0.5 rounded-full bg-slate-600/60" />
              </div>

              {/* Form Header */}
              <div className="px-5 pt-1 pb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-heading font-bold text-slate-100">New Field Report</h3>
                  <p className="text-[9px] text-slate-500/80 uppercase tracking-[0.2em] font-heading mt-0.5">Manual Entry</p>
                </div>
                <button
                  onClick={() => setShowReportForm(false)}
                  className="w-9 h-9 rounded-xl bg-tactical-gray-light/40 flex items-center justify-center text-slate-500 active:scale-90 transition-transform"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="px-5 pb-8 flex flex-col gap-4">
                {/* Category */}
                <div>
                  <label className="text-[9px] text-slate-500/80 uppercase tracking-[0.25em] font-heading block mb-2">Category</label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {CATEGORY_OPTIONS.map(opt => (
                      <button
                        key={opt.value}
                        onClick={() => setReportCategory(opt.value)}
                        className={`flex flex-col items-center gap-1 py-2.5 rounded-xl text-[9px] uppercase tracking-wider font-bold transition-all ${
                          reportCategory === opt.value
                            ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                            : 'glass-panel text-slate-500 border border-transparent'
                        }`}
                      >
                        {opt.icon}
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="text-[9px] text-slate-500/80 uppercase tracking-[0.25em] font-heading block mb-2">Description</label>
                  <textarea
                    value={reportDescription}
                    onChange={(e) => setReportDescription(e.target.value)}
                    placeholder="Describe what you observed..."
                    rows={3}
                    className="w-full bg-tactical-gray-light/30 border border-white/[0.06] rounded-xl px-3.5 py-2.5 text-[12px] text-slate-200 placeholder-slate-500/50 focus:outline-none focus:border-purple-500/30 transition-colors resize-none"
                  />
                </div>

                {/* Severity */}
                <div>
                  <label className="text-[9px] text-slate-500/80 uppercase tracking-[0.25em] font-heading block mb-2">Severity</label>
                  <div className="flex gap-2">
                    {(['LOW', 'MEDIUM', 'HIGH'] as const).map(s => (
                      <button
                        key={s}
                        onClick={() => setReportSeverity(s)}
                        className={`flex-1 py-2 rounded-xl text-[10px] uppercase tracking-wider font-bold transition-all border ${
                          reportSeverity === s
                            ? s === 'HIGH'
                              ? 'bg-threat-red/10 text-threat-red border-threat-red/20'
                              : s === 'MEDIUM'
                                ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                                : 'bg-operational-green/10 text-operational-green border-operational-green/20'
                            : 'glass-panel text-slate-500 border-transparent'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Location */}
                <div className="flex items-center gap-2 text-[10px] text-slate-500/60">
                  <MapPin size={10} />
                  <span className="font-mono tabular-nums">{data.gps.lat.toFixed(5)}°N, {data.gps.lng.toFixed(5)}°E</span>
                  <span className="text-[8px] bg-operational-green/10 text-operational-green px-1.5 py-0.5 rounded font-bold uppercase">GPS Auto</span>
                </div>

                {/* Submit */}
                <button
                  onClick={handleSubmitReport}
                  disabled={!reportDescription.trim()}
                  className={`w-full min-h-[48px] rounded-2xl font-heading font-bold uppercase tracking-[0.15em] flex items-center justify-center gap-2 active:scale-[0.97] transition-all text-[13px] ${
                    reportDescription.trim()
                      ? 'bg-purple-500 hover:bg-purple-400 text-white shadow-lg shadow-purple-500/20'
                      : 'bg-tactical-gray-light/40 text-slate-600 cursor-not-allowed'
                  }`}
                >
                  <Send size={16} />
                  Submit Report
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ y: -60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -60, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="absolute top-4 left-4 right-4 z-[700] glass-panel-elevated rounded-xl px-4 py-3 flex items-center gap-2.5 safe-top"
          >
            <div className="w-7 h-7 rounded-lg bg-operational-green/10 flex items-center justify-center">
              <CheckCircle2 size={15} className="text-operational-green" />
            </div>
            <div>
              <p className="text-[12px] font-heading font-semibold text-slate-200">Report Submitted</p>
              <p className="text-[9px] text-slate-500/80">Added to field log feed</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
