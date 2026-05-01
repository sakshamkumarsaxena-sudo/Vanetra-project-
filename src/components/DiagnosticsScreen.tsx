import React, { useState } from 'react';
import type { SensorData, FieldDevice, DeviceType } from '../types';
import { AreaChart, Area, ResponsiveContainer, YAxis, Tooltip, XAxis } from 'recharts';
import { Radio, MapPin, Activity, Wifi, Clock, Zap, CheckCircle2, AlertTriangle, Camera, ChevronDown, ChevronUp, WifiOff, Settings } from 'lucide-react';

type DeviceFilter = 'all' | DeviceType;

function getHealthScore(data: SensorData): number {
  let score = 100;
  if (!data.system.gpsLinked) score -= 20;
  if (!data.system.audioMonitoring) score -= 20;
  if (data.system.mainBattery < 30) score -= 15;
  if (data.system.audioBattery < 30) score -= 15;
  if (data.system.latencyMs > 120) score -= 10;
  if (data.system.camerasOnline < data.system.camerasTotal) score -= 10;
  return Math.max(0, score);
}

import { timeAgoShort } from '../utils';

function getDeviceIcon(type: DeviceType) {
  switch (type) {
    case 'audio_detector': return <Radio size={14} />;
    case 'gps_bn220': return <MapPin size={14} />;
    case 'camera_trap': return <Camera size={14} />;
  }
}

function getDeviceTypeLabel(type: DeviceType): string {
  switch (type) {
    case 'audio_detector': return 'Audio Detector';
    case 'gps_bn220': return 'BN-220 GPS';
    case 'camera_trap': return 'Camera Trap';
  }
}

export default function DiagnosticsScreen({ data, devices }: { data: SensorData; devices: FieldDevice[] }) {
  const [deviceFilter, setDeviceFilter] = useState<DeviceFilter>('all');
  const [expandedDevice, setExpandedDevice] = useState<string | null>(null);

  const health = getHealthScore(data);
  const healthLabel = health > 80 ? 'Nominal' : health > 50 ? 'Degraded' : 'Critical';
  const HealthIcon = health > 80 ? CheckCircle2 : AlertTriangle;

  const filteredDevices = deviceFilter === 'all' ? devices : devices.filter(d => d.type === deviceFilter);
  const onlineCount = devices.filter(d => d.status === 'ONLINE').length;
  const degradedCount = devices.filter(d => d.status === 'DEGRADED').length;
  const offlineCount = devices.filter(d => d.status === 'OFFLINE').length;

  return (
    <div className="w-full h-full flex flex-col bg-tactical-mesh overflow-y-auto pb-24 safe-top" style={{ fontFamily: '"Inter", sans-serif' }}>
      {/* Header */}
      <div className="px-5 pt-5 pb-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: '#1C1E2E', border: '1px solid rgba(255,255,255,0.08)' }}>
              <Activity style={{ color: '#00D4FF' }} size={16} />
            </div>
            <div>
              <h2 className="font-heading font-bold" style={{ color: '#E2E4F0', fontSize: '20px', letterSpacing: '-0.02em' }}>System</h2>
              <p className="font-mono text-[9px] tracking-widest mt-0.5" style={{ color: '#5A5D7A' }}>{data.patrol.sectorName}</p>
            </div>
          </div>

          {/* Health Badge */}
          <div className="rounded-xl px-3.5 py-2 flex items-center gap-2.5" style={{
            background: health > 80 ? 'rgba(0,245,160,0.07)' : health > 50 ? 'rgba(255,179,64,0.07)' : 'rgba(255,42,85,0.07)',
            border: `1px solid ${health > 80 ? 'rgba(0,245,160,0.15)' : health > 50 ? 'rgba(255,179,64,0.15)' : 'rgba(255,42,85,0.15)'}`,
          }}>
            <HealthIcon size={14} style={{ color: health > 80 ? '#00F5A0' : health > 50 ? '#FFB340' : '#FF2A55' }} />
            <div className="text-right">
              <p className="font-mono font-bold tabular-nums leading-none" style={{ color: health > 80 ? '#00F5A0' : health > 50 ? '#FFB340' : '#FF2A55', fontSize: '18px' }}>{health}%</p>
              <p className="font-heading text-[8px] uppercase tracking-wider font-bold" style={{ color: health > 80 ? '#00F5A0' : health > 50 ? '#FFB340' : '#FF2A55' }}>{healthLabel}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 flex flex-col gap-4 mt-2">
        {/* Quick Stats Row */}
        <div className="grid grid-cols-4 gap-2">
          <StatCard
            icon={<Wifi size={13} />}
            label="Latency"
            value={`${data.system.latencyMs.toFixed(0)}ms`}
            ok={data.system.latencyMs < 100}
          />
          <StatCard
            icon={<Clock size={13} />}
            label="Uptime"
            value={`${data.system.audioUptimeHours.toFixed(1)}h`}
            ok={true}
          />
          <StatCard
            icon={<Settings size={13} />}
            label="Devices"
            value={`${onlineCount}/${devices.length}`}
            ok={offlineCount === 0}
          />
          <StatCard
            icon={<Zap size={13} />}
            label="Drone"
            value={data.system.droneStatus}
            ok={data.system.droneStatus !== 'IDLE'}
          />
        </div>

        {/* Power Management */}
        <div>
          <div className="section-header mb-3">Power & Forecast</div>
          <div className="grid grid-cols-2 gap-2">
            <BatteryIndicator label="Main Unit" level={data.system.mainBattery} icon={<MapPin size={10} />} dischargeRate={0.8} />
            <BatteryIndicator label="Audio Mod" level={data.system.audioBattery} icon={<Radio size={10} />} dischargeRate={1.2} />
          </div>
        </div>

        {/* Signal History */}
        <div>
          <div className="section-header mb-3">Signal History (24h)</div>
          <div className="p-4 rounded-2xl" style={{ background: '#13141F', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono font-bold tabular-nums leading-none" style={{ fontSize: '26px', color: '#00F5A0' }}>
                  {data.system.signalStrengthHistory[data.system.signalStrengthHistory.length - 1]?.strength.toFixed(0)}%
                </span>
                <span className="text-[9px] text-slate-500/80">now</span>
              </div>
              <div className="flex items-center gap-1.5 text-[9px] text-operational-green/80 bg-operational-green/6 px-2 py-1 rounded-lg">
                <span className="w-1 h-1 rounded-full bg-operational-green animate-live-dot" />
                Stable
              </div>
            </div>

            <div style={{ width: '100%', height: 100 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.system.signalStrengthHistory}>
                  <defs>
                    <linearGradient id="signalGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="time" hide />
                  <YAxis domain={[0, 100]} hide />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0c1322',
                      border: '1px solid rgba(148, 163, 184, 0.08)',
                      borderRadius: '10px',
                      fontSize: 10,
                      padding: '6px 10px',
                      boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
                    }}
                    itemStyle={{ color: '#10b981' }}
                    labelStyle={{ color: '#64748b', fontSize: 9 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="strength"
                    stroke="#00F5A0"
                    strokeWidth={1.5}
                    fill="url(#signalGrad)"
                    dot={false}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* ──── Deployed Assets ──── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="section-header flex-1">Deployed Assets</div>
            <div className="flex items-center gap-2 text-[8px] font-mono">
              <span className="flex items-center gap-1 text-operational-green">
                <span className="w-1.5 h-1.5 rounded-full bg-operational-green" />
                {onlineCount}
              </span>
              <span className="flex items-center gap-1 text-yellow-400">
                <span className="w-1.5 h-1.5 rounded-full bg-yellow-400" />
                {degradedCount}
              </span>
              <span className="flex items-center gap-1 text-threat-red">
                <span className="w-1.5 h-1.5 rounded-full bg-threat-red" />
                {offlineCount}
              </span>
            </div>
          </div>

          {/* Device Type Filter */}
          <div className="flex gap-1.5 mb-3 overflow-x-auto no-scrollbar">
            {([
              { value: 'all' as DeviceFilter, label: 'All', count: devices.length },
              { value: 'audio_detector' as DeviceFilter, label: 'Audio', count: devices.filter(d => d.type === 'audio_detector').length },
              { value: 'gps_bn220' as DeviceFilter, label: 'GPS', count: devices.filter(d => d.type === 'gps_bn220').length },
              { value: 'camera_trap' as DeviceFilter, label: 'Camera', count: devices.filter(d => d.type === 'camera_trap').length },
            ]).map(f => (
              <button
                key={f.value}
                onClick={() => setDeviceFilter(f.value)}
                className={`px-2.5 py-1.5 rounded-lg text-[9px] uppercase tracking-wider font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  deviceFilter === f.value
                    ? 'bg-operational-green/10 text-operational-green border border-operational-green/15'
                    : 'bg-tactical-gray-light/30 text-slate-500 border border-transparent'
                }`}
              >
                {f.label}
                <span className={`px-1 rounded text-[8px] ${deviceFilter === f.value ? 'bg-operational-green/15' : 'bg-slate-700/50'}`}>
                  {f.count}
                </span>
              </button>
            ))}
          </div>

          {/* Device Cards */}
          <div className="flex flex-col gap-2">
            {filteredDevices.map(device => (
              <DeviceCard
                key={device.id}
                device={device}
                isExpanded={expandedDevice === device.id}
                onToggleExpand={() => setExpandedDevice(expandedDevice === device.id ? null : device.id)}
              />
            ))}
            {filteredDevices.length === 0 && (
              <div className="glass-panel rounded-xl p-6 text-center">
                <WifiOff size={20} className="text-slate-600 mx-auto mb-2" />
                <p className="text-slate-500 text-[12px]">No devices in this category</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function DeviceCard({ device, isExpanded, onToggleExpand }: { device: FieldDevice; isExpanded: boolean; onToggleExpand: () => void }) {
  const statusColor = device.status === 'ONLINE' ? 'text-operational-green' : device.status === 'DEGRADED' ? 'text-yellow-400' : 'text-threat-red';
  const statusBg = device.status === 'ONLINE' ? 'bg-operational-green' : device.status === 'DEGRADED' ? 'bg-yellow-400' : 'bg-threat-red';
  const isLow = device.battery < 20;
  const isMid = device.battery < 50;

  return (
    <div className={`glass-panel rounded-xl overflow-hidden transition-all ${device.status === 'OFFLINE' ? 'opacity-50' : ''}`}>
      <button
        onClick={onToggleExpand}
        className="w-full p-3 flex items-center gap-3 text-left active:bg-white/[0.02] transition-colors"
      >
        {/* Icon */}
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
          device.status === 'ONLINE' ? 'bg-operational-green/8 text-operational-green'
            : device.status === 'DEGRADED' ? 'bg-yellow-400/8 text-yellow-400'
            : 'bg-threat-red/8 text-threat-red'
        }`}>
          {getDeviceIcon(device.type)}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <p className="text-[12px] font-heading font-semibold text-slate-200 truncate leading-tight">{device.name}</p>
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusBg} ${device.status === 'ONLINE' ? 'animate-breathe' : ''}`} />
          </div>
          <div className="flex items-center gap-3 text-[9px] text-slate-500/60">
            <span className={`font-bold uppercase tracking-wider ${statusColor} text-[8px]`}>{device.status}</span>
            <span className="font-mono tabular-nums">{Math.round(device.battery)}%</span>
            <span className="font-mono tabular-nums">{timeAgoShort(device.lastPing)}</span>
          </div>
        </div>

        {/* Status Rings */}
        <div className="flex items-center gap-2.5 mr-2">
          <div className="flex flex-col items-center gap-1">
            <RadialGauge level={device.signalStrength} colorClass={device.status === 'OFFLINE' ? 'text-threat-red' : 'text-operational-green'} size={22} hideText />
            <span className="text-[6px] text-slate-500 uppercase tracking-widest">SIG</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <RadialGauge level={device.battery} colorClass={isLow ? 'text-threat-red' : isMid ? 'text-yellow-400' : 'text-operational-green'} size={22} hideText />
            <span className="text-[6px] text-slate-500 uppercase tracking-widest">PWR</span>
          </div>
        </div>

        {/* Expand icon */}
        {isExpanded ? <ChevronUp size={14} className="text-slate-500 shrink-0" /> : <ChevronDown size={14} className="text-slate-500 shrink-0" />}
      </button>

      {/* Expanded Details */}
      {isExpanded && (
        <div className="px-3 pb-3 pt-1 border-t border-white/[0.03]">
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[10px]">
            <DetailRow label="Type" value={getDeviceTypeLabel(device.type)} />
            <DetailRow label="Firmware" value={device.firmwareVersion} />
            <DetailRow label="Deployed" value={device.deployedDate} />
            <DetailRow label="Signal" value={`${Math.round(device.signalStrength)}%`} />
            <DetailRow label="Sector" value={device.sectorId} />
            <DetailRow label="Battery" value={`${Math.round(device.battery)}%`} />
            <DetailRow label="Est. Life" value={`~${Math.floor(device.battery / 0.4)} hrs`} />
            <DetailRow label="Heartbeat" value={timeAgoShort(device.lastPing)} />
            {Object.entries(device.metadata).slice(0, 4).map(([k, v]) => (
              <DetailRow key={k} label={k} value={v} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-slate-500/60 capitalize">{label}</span>
      <span className="text-slate-300 font-mono text-[9px] tabular-nums">{value}</span>
    </div>
  );
}

function StatCard({ icon, label, value, ok }: { icon: React.ReactNode; label: string; value: string; ok: boolean }) {
  return (
    <div className="glass-panel rounded-xl p-2.5 flex flex-col items-center justify-center gap-1 text-center">
      <div className={ok ? 'text-operational-green' : 'text-yellow-400'}>{icon}</div>
      <span className="text-[13px] font-bold text-slate-200 font-mono tabular-nums">{value}</span>
      <span className="text-[8px] text-slate-500/80 uppercase font-heading tracking-wider">{label}</span>
    </div>
  );
}

function RadialGauge({ level, colorClass, size = 50, hideText = false }: { level: number; colorClass: string; size?: number; hideText?: boolean }) {
  const strokeWidth = Math.max(2, size / 10);
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (Math.max(0, Math.min(100, level)) / 100) * circumference;
  
  const colorHex = colorClass.includes('threat-red') ? '#ef4444' : colorClass.includes('yellow-400') ? '#facc15' : '#10b981';

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90" width={size} height={size}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={colorHex}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      {!hideText && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-[11px] font-bold text-slate-200 tabular-nums leading-none mt-0.5">{Math.round(level)}</span>
          <span className="text-[5px] text-slate-500 uppercase font-bold tracking-widest mt-px">pct</span>
        </div>
      )}
    </div>
  );
}

function BatteryIndicator({ label, level, icon, dischargeRate = 0.5 }: { label: string; level: number; icon: React.ReactNode; dischargeRate?: number }) {
  const isLow = level < 20;
  const isMid = level < 50;
  const colorClass = isLow ? 'text-threat-red' : isMid ? 'text-yellow-400' : 'text-operational-green';
  const statusText = isLow ? 'Critical' : isMid ? 'Low' : 'Healthy';
  const estHoursRemaining = Math.floor(level / dischargeRate);

  return (
    <div className="glass-panel p-2.5 rounded-xl flex items-center justify-between">
      <div className="flex items-center gap-3">
        <RadialGauge level={level} colorClass={colorClass} size={38} />
        <div>
          <h4 className="font-heading font-medium text-slate-200 text-[11px] leading-tight flex items-center gap-1.5 mb-0.5">
            <span className={colorClass}>{icon}</span>
            {label}
          </h4>
          <div className="flex items-center gap-1.5">
            <span className={`text-[8px] font-bold uppercase tracking-wider ${colorClass}`}>{statusText}</span>
            <span className="text-[7px] text-slate-500 font-mono tracking-widest uppercase bg-tactical-dark/50 px-1 py-0.5 rounded">~{estHoursRemaining}H LEFT</span>
          </div>
        </div>
      </div>
    </div>
  );
}
