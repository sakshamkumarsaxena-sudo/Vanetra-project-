import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSensorData } from './hooks/useSensorData';
import { SECTORS } from './data/sectors';
import type { Sector } from './types';
import LoginScreen from './components/LoginScreen';
import DashboardScreen from './components/DashboardScreen';
import CommandMapScreen from './components/CommandMapScreen';
import IncidentLogScreen from './components/IncidentLogScreen';
import DiagnosticsScreen from './components/DiagnosticsScreen';
import ThreatOverlay from './components/ThreatOverlay';
import SectorSelector from './components/SectorSelector';
import IntelAnalyticsScreen from './components/IntelAnalyticsScreen';
import { LayoutDashboard, Map, ShieldAlert, FileText, Activity, BrainCircuit } from 'lucide-react';

type Tab = 'dashboard' | 'map' | 'log' | 'diagnostics' | 'intel';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeSector, setActiveSector] = useState<Sector>(SECTORS[0]);
  const [sectorSelectorOpen, setSectorSelectorOpen] = useState(false);
  const [devMode, setDevMode] = useState(false);
  const { data, events, mapEntities, poachingIncidents, devices, resetThreat, triggerThreat, dispatchDrone, addManualReport } = useSensorData(activeSector);
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');

  // Show login screen until authenticated
  if (!isAuthenticated) {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key="login"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.5 }}
        >
          <LoginScreen onLogin={() => setIsAuthenticated(true)} />
        </motion.div>
      </AnimatePresence>
    );
  }

  const handleSectorChange = (sector: Sector) => {
    setActiveSector(sector);
    setActiveTab('dashboard');
  };

  // Nav glow based on system state
  const navGlow = data.threat.level === 'HIGH'
    ? 'nav-glow-red animate-[pulse_2s_ease-in-out_infinite]'
    : data.threat.level === 'LOW'
      ? 'nav-glow-yellow'
      : 'nav-glow-green';

  return (
    <div className="h-[100dvh] w-screen bg-tactical-mesh text-slate-200 flex flex-col relative overflow-hidden">
      
      {/* Dev Mode Toggle — hidden, triple-tap on VANetra label to show */}
      {devMode && (
        <motion.div 
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="absolute top-2 right-2 z-50 flex gap-1.5 items-center"
        >
          <span className="text-[8px] text-slate-600 font-mono mr-1">DEV</span>
          <button 
            onClick={() => triggerThreat('LOW')} 
            className="bg-yellow-500/10 text-yellow-500 text-[9px] px-2 py-1 rounded border border-yellow-500/20 font-mono"
          >
            Low
          </button>
          <button 
            onClick={() => triggerThreat('HIGH')} 
            className="bg-red-500/10 text-red-500 text-[9px] px-2 py-1 rounded border border-red-500/20 font-mono"
          >
            High
          </button>
          <button 
            onClick={() => setDevMode(false)} 
            className="text-slate-600 text-[9px] px-1"
          >
            ✕
          </button>
        </motion.div>
      )}

      {/* Global Alert Top Glow */}
      <div className={`absolute top-0 left-0 right-0 h-32 pointer-events-none z-[600] transition-opacity duration-1000 ${
        data.threat.level === 'HIGH' ? 'bg-gradient-to-b from-threat-red/30 to-transparent animate-[pulse_2s_ease-in-out_infinite]' : 
        data.threat.level === 'LOW' ? 'bg-gradient-to-b from-yellow-500/20 to-transparent' : 'opacity-0'
      }`} />

      {/* Persistent Map Foundation */}
      <div className="absolute inset-0 z-0">
        <CommandMapScreen 
          data={data} 
          mapEntities={mapEntities}
          poachingIncidents={poachingIncidents}
          isBackground={activeTab !== 'map'}
        />
      </div>

      {/* Environmental Red Shift Overlay */}
      <div className={`absolute inset-0 z-[5] pointer-events-none transition-colors duration-1000 ${data.threat.level === 'HIGH' ? 'bg-red-950/40' : 'bg-transparent'}`} />

      {/* Glassmorphic Overlay for non-map screens */}
      <div className={`absolute inset-0 z-[8] pointer-events-none transition-all duration-500 ${activeTab === 'map' ? 'bg-transparent backdrop-blur-none' : 'bg-tactical-dark/70 backdrop-blur-xl'}`} />

      {/* Main Content */}
      <main className={`flex-1 relative overflow-hidden z-10 ${activeTab === 'map' ? 'pointer-events-none' : ''}`}>
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div 
              key="dashboard" 
              initial={{ opacity: 0, scale: 0.95 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 1.05 }} 
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="w-full h-full pointer-events-auto"
            >
              <DashboardScreen 
                data={data} 
                events={events} 
                onNavigateToMap={() => setActiveTab('log')}
                onOpenSectorSelector={() => setSectorSelectorOpen(true)}
                onToggleDevMode={() => setDevMode((d) => !d)}
                onDismiss={() => resetThreat('dismissed')}
              />
            </motion.div>
          )}
          {activeTab === 'log' && (
            <motion.div 
              key="log" 
              initial={{ opacity: 0, scale: 0.95 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 1.05 }} 
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="w-full h-full pointer-events-auto"
            >
              <IncidentLogScreen 
                events={events}
                data={data}
                onAddManualReport={addManualReport}
              />
            </motion.div>
          )}
          {activeTab === 'diagnostics' && (
            <motion.div 
              key="diagnostics" 
              initial={{ opacity: 0, scale: 0.95 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 1.05 }} 
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="w-full h-full pointer-events-auto"
            >
              <DiagnosticsScreen data={data} devices={devices} />
            </motion.div>
          )}
          {activeTab === 'intel' && (
            <motion.div 
              key="intel" 
              initial={{ opacity: 0, scale: 0.95 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 1.05 }} 
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="w-full h-full pointer-events-auto"
            >
              <IntelAnalyticsScreen />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className={`h-[72px] flex justify-around items-center px-3 shrink-0 z-40 safe-bottom ${navGlow}`} style={{ background: 'rgba(19,20,31,0.97)', backdropFilter: 'blur(24px)', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <NavItem 
          icon={<LayoutDashboard size={20} />} 
          label="Home" 
          isActive={activeTab === 'dashboard'} 
          onClick={() => setActiveTab('dashboard')} 
        />
        <NavItem 
          icon={<Map size={20} />} 
          label="Map" 
          isActive={activeTab === 'map'} 
          onClick={() => setActiveTab('map')} 
        />
        <NavItem 
          icon={<FileText size={20} />} 
          label="Logs" 
          isActive={activeTab === 'log'} 
          onClick={() => setActiveTab('log')} 
          badge={events.filter(e => e.type === 'THREAT_HIGH').length || undefined}
        />
        <NavItem 
          icon={<BrainCircuit size={20} />} 
          label="Intel" 
          isActive={activeTab === 'intel'} 
          onClick={() => setActiveTab('intel')} 
        />
        <NavItem 
          icon={<Activity size={20} />} 
          label="System" 
          isActive={activeTab === 'diagnostics'} 
          onClick={() => setActiveTab('diagnostics')} 
        />
      </nav>

      {/* Low Threat Banner */}
      <AnimatePresence>
        {data.threat.level === 'LOW' && activeTab !== 'dashboard' && (
          <motion.div 
            initial={{ y: -80 }}
            animate={{ y: 0 }}
            exit={{ y: -80 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="absolute top-0 left-0 w-full bg-yellow-500/90 text-tactical-dark font-heading font-bold p-4 z-50 flex justify-between items-center shadow-lg shadow-yellow-500/20 safe-top"
          >
            <div className="flex items-center gap-3">
              <ShieldAlert size={20} />
              <div>
                <span className="text-sm block leading-tight">{data.threat.soundLabel || 'Audio Anomaly'}</span>
                <span className="text-[10px] font-normal opacity-70">Low threat — monitoring</span>
              </div>
            </div>
            <button 
              onClick={() => resetThreat('dismissed')} 
              className="px-4 py-2 bg-tactical-dark text-yellow-500 rounded-xl text-xs uppercase tracking-wider font-bold min-h-[44px] active:scale-95 transition-transform"
            >
              Dismiss
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* High Threat Overlay */}
      <AnimatePresence>
        {data.threat.level === 'HIGH' && (
          <ThreatOverlay 
            data={data} 
            onDismiss={resetThreat}
            onDispatchDrone={dispatchDrone}
          />
        )}
      </AnimatePresence>

      {/* Sector Selector Panel */}
      <SectorSelector 
        sectors={SECTORS}
        activeSectorId={activeSector.id}
        onSelectSector={handleSectorChange}
        isOpen={sectorSelectorOpen}
        onClose={() => setSectorSelectorOpen(false)}
      />
      
    </div>
  );
}

function NavItem({ icon, label, isActive, onClick, badge }: {
  icon: React.ReactNode; label: string; isActive: boolean; onClick: () => void; badge?: number;
}) {
  return (
    <button
      onClick={onClick}
      className="relative flex flex-col items-center justify-center gap-1 min-w-[52px] h-14 rounded-2xl transition-all active:scale-95"
      style={isActive ? { background: 'rgba(0,245,160,0.07)' } : {}}
    >
      {/* Active top indicator */}
      {isActive && (
        <span className="absolute top-1 left-1/2 -translate-x-1/2 w-4 h-[2px] rounded-full" style={{ background: '#00F5A0' }} />
      )}

      <span style={{ color: isActive ? '#00F5A0' : '#3A3D52' }}>{icon}</span>
      <span
        className="font-heading font-semibold tracking-wide uppercase"
        style={{ fontSize: '8px', color: isActive ? '#00F5A0' : '#3A3D52', letterSpacing: '0.12em' }}
      >
        {label}
      </span>

      {badge !== undefined && badge > 0 && (
        <span
          className="absolute top-1 right-1 w-[16px] h-[16px] rounded-full flex items-center justify-center font-bold"
          style={{ background: '#FF2A55', color: '#fff', fontSize: '7px', boxShadow: '0 0 8px rgba(255,42,85,0.5)' }}
        >
          {Math.min(badge, 9)}
        </span>
      )}
    </button>
  );
}

export default App;
