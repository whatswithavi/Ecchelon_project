import { motion } from 'framer-motion';
import { BED_DATA } from '../lib/db';

export const BedDashboard = () => {
  const totalBeds = BED_DATA.reduce((s, b) => s + b.total, 0);
  const totalOcc  = BED_DATA.reduce((s, b) => s + b.occupied, 0);
  const totalFree = totalBeds - totalOcc;
  const overallPct = Math.round((totalOcc / totalBeds) * 100);
  const overallColor = overallPct > 85 ? '#ef4444' : overallPct > 70 ? '#f59e0b' : '#10b981';

  return (
    <div className="space-y-4">
      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Total Beds',  value: totalBeds, color: '#94a3b8', icon: '🛏️' },
          { label: 'Occupied',    value: totalOcc,  color: '#f59e0b', icon: '🔴' },
          { label: 'Available',   value: totalFree, color: '#10b981', icon: '✅' },
        ].map((s, i) => (
          <motion.div key={s.label}
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="text-center p-4 rounded-2xl"
            style={{ background: '#111827', border: '1px solid rgba(255,255,255,0.06)' }}>
            <p className="text-xl mb-1">{s.icon}</p>
            <p className="text-2xl font-black" style={{ color: s.color }}>{s.value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Overall occupancy */}
      <div className="p-5 rounded-3xl" style={{ background: '#111827', border: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Overall Occupancy</p>
          <p className="text-sm font-black" style={{ color: overallColor }}>{overallPct}%</p>
        </div>
        <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
          <motion.div initial={{ width: 0 }} animate={{ width: `${overallPct}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="h-full rounded-full"
            style={{ background: `linear-gradient(90deg, #10b981, ${overallColor})` }} />
        </div>
      </div>

      {/* Per-ward list */}
      <div className="space-y-3">
        {BED_DATA.map((bed, i) => {
          const pct   = Math.round((bed.occupied / bed.total) * 100);
          const color = pct > 90 ? '#ef4444' : pct > 70 ? '#f59e0b' : '#10b981';
          const free  = bed.total - bed.occupied - bed.reserved;

          return (
            <motion.div key={bed.ward}
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.07 }}
              className="p-4 rounded-2xl"
              style={{ background: '#111827', border: `1px solid ${pct > 90 ? 'rgba(239,68,68,0.2)' : 'rgba(255,255,255,0.06)'}` }}>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-sm font-bold text-white">{bed.ward}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{free} free · {bed.reserved} reserved</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-black" style={{ color }}>{bed.occupied}</p>
                  <p className="text-xs text-slate-600">/ {bed.total}</p>
                </div>
              </div>
              <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.05)' }}>
                <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.7, delay: 0.2 + i * 0.07 }}
                  className="h-full rounded-full" style={{ background: color }} />
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
