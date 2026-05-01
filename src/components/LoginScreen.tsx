import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Eye, EyeOff, Wifi, ChevronRight, Lock, AlertTriangle } from 'lucide-react';

interface LoginScreenProps {
  onLogin: () => void;
}

// Animated background canvas
function TacticalBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animFrame: number;
    let t = 0;

    function resize() {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    function draw() {
      if (!canvas || !ctx) return;
      const w = canvas.width;
      const h = canvas.height;
      t += 0.003;

      ctx.clearRect(0, 0, w, h);

      // Animated grid
      ctx.strokeStyle = 'rgba(0,212,255,0.04)';
      ctx.lineWidth = 1;
      const gridSize = 48;
      const offsetX = (t * 8) % gridSize;
      const offsetY = (t * 4) % gridSize;
      for (let x = -gridSize + offsetX; x < w + gridSize; x += gridSize) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = -gridSize + offsetY; y < h + gridSize; y += gridSize) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }

      // Central hex ring glow
      const cx = w / 2;
      const cy = h / 2;
      const pulse = 1 + 0.08 * Math.sin(t * 2);
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 320 * pulse);
      grad.addColorStop(0, 'rgba(124,92,252,0.08)');
      grad.addColorStop(0.5, 'rgba(0,212,255,0.04)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Scan line sweep
      const scanY = (t * 80) % (h + 80) - 40;
      const scanGrad = ctx.createLinearGradient(0, scanY - 40, 0, scanY + 40);
      scanGrad.addColorStop(0, 'rgba(0,245,160,0)');
      scanGrad.addColorStop(0.5, 'rgba(0,245,160,0.025)');
      scanGrad.addColorStop(1, 'rgba(0,245,160,0)');
      ctx.fillStyle = scanGrad;
      ctx.fillRect(0, scanY - 40, w, 80);

      animFrame = requestAnimationFrame(draw);
    }

    draw();
    return () => {
      cancelAnimationFrame(animFrame);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" style={{ zIndex: 0 }} />;
}

// VANetra Shield Logo SVG
function VanetraLogo({ size = 72 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 72 72" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="shieldGrad" x1="36" y1="4" x2="36" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00D4FF" />
          <stop offset="60%" stopColor="#7C5CFC" />
          <stop offset="100%" stopColor="#00F5A0" stopOpacity="0.8" />
        </linearGradient>
        <linearGradient id="innerGrad" x1="36" y1="18" x2="36" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00F5A0" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#00D4FF" stopOpacity="0.6" />
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
          <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      {/* Shield outline */}
      <path
        d="M36 4L8 16V36C8 50.4 20 62.8 36 68C52 62.8 64 50.4 64 36V16L36 4Z"
        stroke="url(#shieldGrad)"
        strokeWidth="1.5"
        fill="rgba(0,212,255,0.04)"
        filter="url(#glow)"
      />
      {/* Inner shield */}
      <path
        d="M36 12L16 22V36C16 47.2 25 57.2 36 61C47 57.2 56 47.2 56 36V22L36 12Z"
        stroke="url(#innerGrad)"
        strokeWidth="1"
        fill="rgba(124,92,252,0.06)"
      />
      {/* V mark */}
      <path
        d="M24 28L36 46L48 28"
        stroke="url(#innerGrad)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter="url(#glow)"
      />
      {/* Top tick mark */}
      <line x1="36" y1="4" x2="36" y2="10" stroke="#00D4FF" strokeWidth="1.5" opacity="0.6" />
      {/* Corner dots */}
      <circle cx="8" cy="16" r="1.5" fill="#00D4FF" opacity="0.7" />
      <circle cx="64" cy="16" r="1.5" fill="#00D4FF" opacity="0.7" />
    </svg>
  );
}

// Demo credentials
const VALID_CREDENTIALS = [
  { id: 'R-001', pin: '4729' },
  { id: 'R-002', pin: '1156' },
  { id: 'ADMIN', pin: '0000' },
];

export default function LoginScreen({ onLogin }: LoginScreenProps) {
  const [operatorId, setOperatorId] = useState('R-001');
  const [pin, setPin] = useState('4729');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [systemTime, setSystemTime] = useState(new Date());
  const [bootPhase, setBootPhase] = useState(0);

  // Boot sequence animation
  useEffect(() => {
    const timers = [
      setTimeout(() => setBootPhase(1), 300),
      setTimeout(() => setBootPhase(2), 800),
      setTimeout(() => setBootPhase(3), 1400),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  // Live clock
  useEffect(() => {
    const id = setInterval(() => setSystemTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const handleLogin = () => {
    if (!operatorId.trim() || pin.length < 4) {
      setError('Operator ID and 4-digit PIN are required.');
      return;
    }
    setIsLoading(true);
    setError('');

    setTimeout(() => {
      const match = VALID_CREDENTIALS.find(
        c => c.id === operatorId.toUpperCase() && c.pin === pin
      );
      if (match) {
        onLogin();
      } else {
        setIsLoading(false);
        setError('Access denied. Invalid credentials.');
        setPin('');
      }
    }, 1600);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleLogin();
  };

  const timeStr = systemTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const dateStr = systemTime.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();

  return (
    <div
      className="relative h-[100dvh] w-screen flex flex-col items-center justify-center overflow-hidden"
      style={{ background: '#0B0C14', fontFamily: '"Inter", sans-serif' }}
      onKeyDown={handleKeyDown}
    >
      {/* Animated background */}
      <TacticalBackground />

      {/* Top system bar */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: bootPhase >= 1 ? 1 : 0, y: bootPhase >= 1 ? 0 : -20 }}
        transition={{ duration: 0.5 }}
        className="absolute top-0 left-0 right-0 flex items-center justify-between px-6 py-3"
        style={{ zIndex: 10, borderBottom: '1px solid rgba(255,255,255,0.05)' }}
      >
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#00F5A0' }} />
          <span className="font-mono text-[9px] tracking-widest" style={{ color: '#5A5D7A' }}>SYS·ACTIVE</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="font-mono text-[9px] tracking-wider" style={{ color: '#3A3D52' }}>{dateStr}</span>
          <span className="font-mono text-[10px] tabular-nums font-semibold" style={{ color: '#5A5D7A' }}>{timeStr}</span>
        </div>
        <div className="flex items-center gap-2">
          <Wifi size={11} style={{ color: '#5A5D7A' }} />
          <span className="font-mono text-[9px] tracking-widest" style={{ color: '#5A5D7A' }}>ENCRYPTED</span>
        </div>
      </motion.div>

      {/* Corner brackets */}
      {[
        { top: 12, left: 12, rotate: 0 },
        { top: 12, right: 12, rotate: 90 },
        { bottom: 12, left: 12, rotate: 270 },
        { bottom: 12, right: 12, rotate: 180 },
      ].map((pos, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: bootPhase >= 2 ? 0.4 : 0, scale: bootPhase >= 2 ? 1 : 0.7 }}
          transition={{ duration: 0.4, delay: i * 0.05 }}
          className="absolute w-6 h-6 pointer-events-none"
          style={{
            ...pos,
            zIndex: 5,
            transform: `rotate(${pos.rotate}deg)`,
            borderTop: '1.5px solid #00D4FF',
            borderLeft: '1.5px solid #00D4FF',
          }}
        />
      ))}

      {/* Main card */}
      <motion.div
        initial={{ opacity: 0, y: 32, scale: 0.96 }}
        animate={{ opacity: bootPhase >= 2 ? 1 : 0, y: bootPhase >= 2 ? 0 : 32, scale: bootPhase >= 2 ? 1 : 0.96 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-sm mx-4 rounded-3xl overflow-hidden"
        style={{ zIndex: 10 }}
      >
        {/* Card surface */}
        <div
          className="relative"
          style={{
            background: 'linear-gradient(145deg, #16182A 0%, #13141F 60%, #0E0F1A 100%)',
            border: '1px solid rgba(255,255,255,0.07)',
            boxShadow: '0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(0,212,255,0.04), inset 0 1px 0 rgba(255,255,255,0.06)',
          }}
        >
          {/* Top accent gradient strip */}
          <div
            className="absolute top-0 left-0 right-0 h-px"
            style={{ background: 'linear-gradient(90deg, transparent, #00D4FF, #7C5CFC, transparent)' }}
          />

          {/* Subtle glow orbs */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 rounded-full blur-3xl pointer-events-none" style={{ background: 'rgba(0,212,255,0.04)' }} />

          {/* Logo + branding */}
          <div className="flex flex-col items-center pt-10 pb-6 px-8">
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: bootPhase >= 2 ? 1 : 0.6, opacity: bootPhase >= 2 ? 1 : 0 }}
              transition={{ duration: 0.6, delay: 0.1, type: 'spring', stiffness: 200, damping: 20 }}
              className="mb-5 relative"
            >
              {/* Logo halo */}
              <div className="absolute inset-0 -m-4 rounded-full blur-2xl" style={{ background: 'rgba(0,212,255,0.12)' }} />
              <VanetraLogo size={76} />
            </motion.div>

            <h1 className="font-heading font-black tracking-tight" style={{ color: '#E2E4F0', fontSize: '26px', letterSpacing: '-0.03em' }}>
              VANetra
            </h1>
            <p className="font-mono text-[9px] tracking-[0.35em] mt-1" style={{ color: '#5A5D7A' }}>
              CONTROL CENTRE · C2
            </p>

            {/* Classification strip */}
            <div
              className="mt-4 px-4 py-1.5 rounded-lg flex items-center gap-2"
              style={{ background: 'rgba(255,179,64,0.06)', border: '1px solid rgba(255,179,64,0.1)' }}
            >
              <Lock size={9} style={{ color: '#FFB340' }} />
              <span className="font-mono text-[8px] tracking-widest font-bold" style={{ color: '#FFB340' }}>
                RESTRICTED ACCESS — AUTHORISED PERSONNEL ONLY
              </span>
            </div>
          </div>

          {/* Form */}
          <div className="px-8 pb-10 flex flex-col gap-4">

            {/* Operator ID */}
            <div className="flex flex-col gap-1.5">
              <label className="font-mono text-[9px] tracking-widest" style={{ color: '#5A5D7A' }}>
                OPERATOR ID
              </label>
              <div
                className="relative rounded-xl overflow-hidden"
                style={{ background: '#0B0C14', border: '1px solid rgba(255,255,255,0.08)' }}
              >
                <Shield size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: '#3A3D52' }} />
                <input
                  type="text"
                  value={operatorId}
                  onChange={e => { setOperatorId(e.target.value); setError(''); }}
                  placeholder="R-001"
                  autoComplete="off"
                  maxLength={8}
                  style={{
                    width: '100%',
                    background: 'transparent',
                    border: 'none',
                    outline: 'none',
                    paddingLeft: '36px',
                    paddingRight: '16px',
                    paddingTop: '13px',
                    paddingBottom: '13px',
                    color: '#E2E4F0',
                    fontFamily: '"JetBrains Mono", monospace',
                    fontSize: '14px',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                  }}
                />
              </div>
            </div>

            {/* PIN */}
            <div className="flex flex-col gap-1.5">
              <label className="font-mono text-[9px] tracking-widest" style={{ color: '#5A5D7A' }}>
                ACCESS PIN
              </label>
              <div
                className="relative rounded-xl overflow-hidden"
                style={{ background: '#0B0C14', border: '1px solid rgba(255,255,255,0.08)' }}
              >
                <Lock size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: '#3A3D52' }} />
                <input
                  type={showPin ? 'text' : 'password'}
                  value={pin}
                  onChange={e => { const v = e.target.value.replace(/\D/g, '').slice(0, 4); setPin(v); setError(''); }}
                  placeholder="• • • •"
                  autoComplete="off"
                  maxLength={4}
                  inputMode="numeric"
                  style={{
                    width: '100%',
                    background: 'transparent',
                    border: 'none',
                    outline: 'none',
                    paddingLeft: '36px',
                    paddingRight: '48px',
                    paddingTop: '13px',
                    paddingBottom: '13px',
                    color: '#E2E4F0',
                    fontFamily: '"JetBrains Mono", monospace',
                    fontSize: '16px',
                    letterSpacing: '0.25em',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPin(!showPin)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 active:scale-90 transition-transform"
                  style={{ color: '#5A5D7A' }}
                >
                  {showPin ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            {/* PIN indicator dots */}
            <div className="flex justify-center gap-3">
              {[0, 1, 2, 3].map(i => (
                <motion.div
                  key={i}
                  animate={{ scale: pin.length > i ? 1 : 0.6, opacity: pin.length > i ? 1 : 0.2 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                  className="w-2 h-2 rounded-full"
                  style={{ background: pin.length > i ? '#00F5A0' : '#3A3D52' }}
                />
              ))}
            </div>

            {/* Error */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="rounded-xl px-4 py-3 flex items-center gap-2.5"
                  style={{ background: 'rgba(255,42,85,0.07)', border: '1px solid rgba(255,42,85,0.15)' }}
                >
                  <AlertTriangle size={13} style={{ color: '#FF2A55', flexShrink: 0 }} />
                  <span className="font-mono text-[10px]" style={{ color: '#FF2A55' }}>{error}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Submit button */}
            <motion.button
              onClick={handleLogin}
              disabled={isLoading}
              whileTap={{ scale: 0.97 }}
              className="relative w-full py-4 rounded-xl flex items-center justify-center gap-2.5 overflow-hidden transition-all"
              style={{
                background: isLoading
                  ? 'rgba(0,245,160,0.08)'
                  : 'linear-gradient(135deg, rgba(0,245,160,0.15) 0%, rgba(0,212,255,0.1) 100%)',
                border: `1px solid ${isLoading ? 'rgba(0,245,160,0.15)' : 'rgba(0,245,160,0.25)'}`,
              }}
            >
              {/* Button shimmer */}
              {!isLoading && (
                <div
                  className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity"
                  style={{ background: 'linear-gradient(135deg, rgba(0,245,160,0.05) 0%, rgba(0,212,255,0.08) 100%)' }}
                />
              )}

              <AnimatePresence mode="wait">
                {isLoading ? (
                  <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2.5">
                    {/* Tactical spinner */}
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      className="w-4 h-4 rounded-full"
                      style={{ border: '2px solid rgba(0,245,160,0.2)', borderTopColor: '#00F5A0' }}
                    />
                    <span className="font-mono text-[11px] tracking-widest" style={{ color: '#00F5A0' }}>AUTHENTICATING...</span>
                  </motion.div>
                ) : (
                  <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
                    <span className="font-heading font-bold text-sm tracking-wider" style={{ color: '#00F5A0' }}>AUTHENTICATE</span>
                    <ChevronRight size={16} style={{ color: '#00F5A0' }} />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>

            {/* Demo hint */}
            <p className="text-center font-mono text-[8px] tracking-wider" style={{ color: '#3A3D52' }}>
              DEMO: ID R-001 · PIN 4729
            </p>

          </div>
        </div>
      </motion.div>

      {/* Bottom system status bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: bootPhase >= 3 ? 1 : 0, y: bootPhase >= 3 ? 0 : 20 }}
        transition={{ duration: 0.5 }}
        className="absolute bottom-0 left-0 right-0 flex items-center justify-center gap-6 px-6 py-3"
        style={{ zIndex: 10, borderTop: '1px solid rgba(255,255,255,0.04)' }}
      >
        {[
          { label: 'GPS', ok: true },
          { label: 'AUDIO', ok: true },
          { label: 'DRONE', ok: true },
          { label: 'MESH NET', ok: true },
        ].map(item => (
          <div key={item.label} className="flex items-center gap-1.5">
            <span className="w-1 h-1 rounded-full" style={{ background: item.ok ? '#00F5A0' : '#FF2A55' }} />
            <span className="font-mono text-[8px] tracking-widest" style={{ color: '#3A3D52' }}>{item.label}</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
