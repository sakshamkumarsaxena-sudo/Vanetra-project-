export function formatDuration(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ${mins % 60}m ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function timeAgoShort(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

import type { IncidentEvent } from './types';

export function timeGroup(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 5) return 'Just Now';
  if (mins < 60) return 'This Hour';
  const hrs = Math.floor(mins / 60);
  if (hrs < 3) return 'Recent';
  return 'Earlier';
}

export function getEventColor(type: IncidentEvent['type']): string {
  switch (type) {
    case 'THREAT_HIGH':      return '#FF2A55';
    case 'THREAT_LOW':       return '#FFB340';
    case 'DRONE_DISPATCHED': return '#00D4FF';
    case 'FALSE_ALARM':      return '#5A5D7A';
    case 'RESOLVED':         return '#00F5A0';
    default:                 return '#3A3D52';
  }
}

export function getEventTag(type: IncidentEvent['type']): string {
  switch (type) {
    case 'THREAT_HIGH': return 'CRITICAL';
    case 'THREAT_LOW': return 'CAUTION';
    case 'DRONE_DISPATCHED': return 'DISPATCH';
    case 'FALSE_ALARM': return 'FALSE ALARM';
    case 'RESOLVED': return 'RESOLVED';
    case 'SYSTEM': return 'SYS';
    default: return '';
  }
}
