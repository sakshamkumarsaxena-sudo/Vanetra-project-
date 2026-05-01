import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { BrainCircuit, Activity, ChevronRight, Zap, Map } from 'lucide-react';

export default function IntelAnalyticsScreen() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Canvas Heatmap Drawing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas dimensions
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    
    const w = canvas.width;
    const h = canvas.height;

    // Clear
    ctx.clearRect(0, 0, w, h);

    // Draw grid lines
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.05)'; // Cyan
    ctx.lineWidth = 1;
    for (let i = 0; i < w; i += 20) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
    }
    for (let i = 0; i < h; i += 20) {
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
    }

    // Draw "Risk Zones"
    const drawZone = (x: number, y: number, radius: number, intensity: number) => {
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
      gradient.addColorStop(0, `rgba(168, 85, 247, ${intensity})`); // Purple core
      gradient.addColorStop(0.4, `rgba(6, 182, 212, ${intensity * 0.5})`); // Cyan mid
      gradient.addColorStop(1, 'rgba(6, 182, 212, 0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    };

    drawZone(w * 0.3, h * 0.4, 80, 0.7);
    drawZone(w * 0.7, h * 0.6, 60, 0.5);
    drawZone(w * 0.5, h * 0.2, 40, 0.8);
    drawZone(w * 0.8, h * 0.8, 90, 0.3);

  }, []);

  return (
    <div className="w-full h-full flex flex-col bg-tactical-mesh overflow-y-auto pb-6 safe-top text-slate-200">
      <div className="sticky top-0 z-20 bg-tactical-dark/80 backdrop-blur-xl border-b border-cyan-500/10 px-4 py-4">
        <h1 className="text-xl font-heading font-bold flex items-center gap-2">
          <BrainCircuit className="text-cyan-400" />
          <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">Intel & Analytics</span>
        </h1>
        <p className="text-[10px] text-cyan-500/60 uppercase tracking-widest font-mono mt-1">Predictive Operational Matrix</p>
      </div>

      <div className="px-4 flex flex-col gap-5 mt-4">
        
        {/* AI Tactical Brief */}
        <div className="glass-panel rounded-2xl p-4 border border-purple-500/20 bg-gradient-to-br from-tactical-dark to-purple-900/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 blur-3xl rounded-full" />
          <div className="flex items-center gap-2 mb-3 relative z-10">
            <Zap size={14} className="text-purple-400" />
            <h3 className="text-[10px] font-heading font-bold text-purple-300 uppercase tracking-widest">AI Tactical Brief</h3>
          </div>
          <p className="text-[13px] text-slate-300 leading-relaxed relative z-10" style={{ fontFamily: '"Neue Montreal", Inter, sans-serif' }}>
            <span className="text-cyan-400 font-semibold">High probability (85%)</span> of poaching activity in Sector 4 tonight. Agentic correlation engine indicates heightened risk due to <span className="text-purple-400 font-semibold">high cloud cover</span> (muffling acoustics) and proximity to seasonal elephant migration corridors.
          </p>
        </div>

        {/* Predictive Heatmap */}
        <div>
          <h3 className="text-[9px] text-slate-500/80 uppercase font-heading tracking-[0.25em] mb-2 flex items-center gap-1.5">
            <Map size={12} className="text-cyan-500" /> Risk Heatmap
          </h3>
          <div className="w-full h-44 rounded-xl overflow-hidden glass-panel border border-cyan-500/20 relative bg-[#060b14]">
            <canvas ref={canvasRef} className="w-full h-full absolute inset-0 mix-blend-screen" />
            <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 pointer-events-none" />
            
            <div className="absolute bottom-2 right-2 bg-tactical-dark/80 backdrop-blur-sm border border-cyan-500/30 px-2 py-1 rounded text-[8px] text-cyan-400 font-mono shadow-[0_0_10px_rgba(6,182,212,0.2)]">
              PROBABILITY MATRIX
            </div>
            
            <div className="absolute top-2 left-2 flex flex-col gap-1">
              <span className="flex items-center gap-1 text-[7px] font-mono text-purple-300"><span className="w-1.5 h-1.5 rounded-full bg-purple-500" /> High Risk</span>
              <span className="flex items-center gap-1 text-[7px] font-mono text-cyan-300"><span className="w-1.5 h-1.5 rounded-full bg-cyan-500" /> Low Risk</span>
            </div>
          </div>
        </div>

        {/* Guard Post Optimization (Recalibration) */}
        <div className="grid grid-cols-2 gap-3">
          <div className="glass-panel rounded-xl p-3 border border-cyan-500/10 bg-gradient-to-br from-tactical-dark to-cyan-900/10 flex flex-col justify-between">
            <div>
              <h4 className="text-[9px] text-slate-500 uppercase tracking-widest mb-1">Avg Intercept Time</h4>
              <div className="flex items-end gap-1.5 mt-2">
                <span className="text-2xl font-mono font-bold text-cyan-400 leading-none">14.2</span>
                <span className="text-[10px] text-cyan-500/60 pb-0.5">MIN</span>
              </div>
              <p className="text-[8px] text-emerald-400 mt-2 flex items-center gap-1"><ChevronRight size={10}/> 2.1m faster than baseline</p>
            </div>
          </div>
          <div className="glass-panel rounded-xl p-3 border border-purple-500/10 bg-gradient-to-br from-tactical-dark to-purple-900/10">
            <h4 className="text-[9px] text-slate-500 uppercase tracking-widest mb-2">Recalibration Alert</h4>
            <p className="text-[10px] text-slate-300 leading-snug">
              Current positioning leaves a 12-minute blind spot in the Western Valley. 
            </p>
            <p className="text-[9px] text-purple-400 font-semibold mt-2 leading-tight">
              Recommend moving Patrol Alpha 2km South to minimize intercept time.
            </p>
          </div>
        </div>

        {/* Anomaly Stream */}
        <div>
          <h3 className="text-[9px] text-slate-500/80 uppercase font-heading tracking-[0.25em] mb-2 flex items-center gap-1.5 mt-2">
            <Activity size={12} className="text-purple-500" /> Behavioral Anomalies
          </h3>
          <div className="flex flex-col gap-2">
            {[
              { time: '2m ago', text: 'Anomaly detected: Elephant Herd #4 is moving 3x faster than average. Possible unflagged human presence in vicinity.', severity: 'cyan' },
              { time: '1h ago', text: 'Unusual radio silence from Drone Patrol B.', severity: 'purple' },
              { time: '3h ago', text: 'Vehicle speed anomaly on service road 4.', severity: 'cyan' },
            ].map((anom, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className={`glass-panel rounded-xl px-3 py-2.5 border-l-2 ${anom.severity === 'cyan' ? 'border-cyan-500 bg-cyan-500/5' : 'border-purple-500 bg-purple-500/5'}`}
              >
                <p className="text-[11px] text-slate-200 leading-snug">{anom.text}</p>
                <p className="text-[8px] font-mono text-slate-500 mt-1">{anom.time}</p>
              </motion.div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
