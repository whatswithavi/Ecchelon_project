import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DocDB, type TriageAlert } from '../lib/db';

const SEV: Record<TriageAlert['severity'], { color: string; bg: string; border: string; emoji: string }> = {
  critical: { color: '#ef4444', bg: 'rgba(239,68,68,0.07)',  border: 'rgba(239,68,68,0.22)',  emoji: '🚨' },
  high:     { color: '#f59e0b', bg: 'rgba(245,158,11,0.07)', border: 'rgba(245,158,11,0.18)', emoji: '⚠️' },
  moderate: { color: '#3b82f6', bg: 'rgba(59,130,246,0.06)', border: 'rgba(59,130,246,0.14)', emoji: '🔵' },
  low:      { color: '#10b981', bg: 'rgba(16,185,129,0.06)', border: 'rgba(16,185,129,0.12)', emoji: '🟢' },
};

const STATUS: Record<TriageAlert['status'], { color: string; label: string }> = {
  pending:      { color: '#f59e0b', label: 'Pending'      },
  acknowledged: { color: '#3b82f6', label: 'Acknowledged' },
  dispatched:   { color: '#a78bfa', label: 'Dispatched'   },
  resolved:     { color: '#10b981', label: 'Resolved'     },
};

function ago(ts: string) {
  const d = Math.floor((Date.now() - +new Date(ts)) / 1000);
  if (d < 60)   return `${d}s ago`;
  if (d < 3600) return `${Math.floor(d / 60)}m ago`;
  return `${Math.floor(d / 3600)}h ago`;
}

interface Props { alerts: TriageAlert[]; onUpdateAlerts: (a: TriageAlert[]) => void; }

export const AlertFeed = ({ alerts, onUpdateAlerts }: Props) => {
  const [filter,   setFilter]   = useState<'all' | 'pending' | 'critical'>('all');
  const [expanded, setExpanded] = useState<string | null>(null);

  const list = alerts.filter(a =>
    filter === 'pending'  ? a.status === 'pending' :
    filter === 'critical' ? a.severity === 'critical' : true
  );

  const update = (id: string, status: TriageAlert['status']) => {
    onUpdateAlerts(DocDB.updateAlert(id, status));
  };

  return (
    <div className="space-y-3">
      {/* Filter chips */}
      <div className="flex gap-2">
        {(['all', 'pending', 'critical'] as const).map(f => (
          <motion.button key={f} whileTap={{ scale: 0.95 }} onClick={() => setFilter(f)}
            className="px-3 py-1.5 rounded-xl text-xs font-bold capitalize"
            style={{
              background: filter === f ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.04)',
              border: `1px solid ${filter === f ? 'rgba(16,185,129,0.35)' : 'rgba(255,255,255,0.07)'}`,
              color: filter === f ? '#10b981' : '#64748b',
              cursor: 'pointer',
            }}>
            {f}
          </motion.button>
        ))}
        <span className="ml-auto text-xs text-slate-600 self-center">{list.length} alerts</span>
      </div>

      {/* Cards */}
      <div className="space-y-3">
        {list.map((a, i) => {
          const sev    = SEV[a.severity];
          const status = STATUS[a.status];
          const open   = expanded === a.id;

          return (
            <motion.div key={a.id}
              initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="rounded-3xl overflow-hidden"
              style={{ background: sev.bg, border: `1px solid ${sev.border}` }}>

              {/* ── Card header ── */}
              <button onClick={() => setExpanded(open ? null : a.id)}
                style={{ border: 'none', background: 'none', cursor: 'pointer', width: '100%', textAlign: 'left' }}>
                <div className="flex items-center gap-4 px-5 py-5">
                  {/* Icon */}
                  <div className="relative shrink-0">
                    <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-xl"
                      style={{ background: `${sev.color}18`, border: `1px solid ${sev.color}25` }}>
                      {sev.emoji}
                    </div>
                    {a.severity === 'critical' && a.status !== 'resolved' && (
                      <motion.div animate={{ scale: [1, 1.6, 1], opacity: [1, 0.4, 1] }}
                        transition={{ duration: 1.2, repeat: Infinity }}
                        className="absolute -top-1 -right-1 w-3 h-3 rounded-full"
                        style={{ background: sev.color }} />
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <p className="text-base font-bold text-white">{a.patientName}</p>
                      <span className="text-xs font-bold px-2 py-0.5 rounded-lg"
                        style={{ background: `${sev.color}18`, color: sev.color }}>
                        {a.severity.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-sm text-slate-400 truncate">{a.symptoms}</p>
                    <div className="flex items-center gap-3 mt-2 flex-wrap">
                      <span className="text-xs font-semibold" style={{ color: status.color }}>● {status.label}</span>
                      <span className="text-xs text-slate-600">{ago(a.timestamp)}</span>
                      {a.rpaTriggered && <span className="text-xs font-semibold text-purple-400">⚡ UiPath</span>}
                    </div>
                  </div>

                  <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}
                    className="text-slate-600 shrink-0">▾</motion.span>
                </div>
              </button>

              {/* ── Expanded detail ── */}
              <AnimatePresence>
                {open && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}>
                    <div className="px-5 pb-5 space-y-4" style={{ borderTop: `1px solid ${sev.border}` }}>

                      {/* Patient details grid */}
                      <div className="grid grid-cols-2 gap-3 pt-4">
                        {[
                          { icon: '👤', label: 'Patient',     val: `${a.patientName}, ${a.age} · ${a.gender}` },
                          { icon: '📍', label: 'Address',     val: a.address },
                          { icon: '🩺', label: 'Diagnosis',   val: a.diagnosis,  color: '#60a5fa' },
                          { icon: '🏥', label: 'Hospital',    val: a.hospital },
                          { icon: '⚠️', label: 'Allergies',   val: a.allergies,  color: '#f87171' },
                          { icon: '💊', label: 'Medications', val: a.medications, color: '#fbbf24' },
                        ].map(d => (
                          <div key={d.label} className="p-3 rounded-xl"
                            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                            <p className="text-xs text-slate-600 mb-1">{d.icon} {d.label}</p>
                            <p className="text-xs font-semibold truncate" style={{ color: d.color || '#94a3b8' }}>{d.val}</p>
                          </div>
                        ))}
                      </div>

                      {/* Symptoms text box */}
                      <div className="p-4 rounded-2xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                        <p className="text-xs text-slate-500 uppercase tracking-wide font-semibold mb-2">Reported Symptoms</p>
                        <p className="text-sm text-slate-200 leading-relaxed">"{a.symptoms}"</p>
                      </div>

                      {/* Triage score */}
                      <div>
                        <div className="flex justify-between mb-2">
                          <p className="text-xs text-slate-500 uppercase tracking-wide font-semibold">Triage Score</p>
                          <p className="text-sm font-black" style={{ color: sev.color }}>{a.score} / 10</p>
                        </div>
                        <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                          <motion.div initial={{ width: 0 }} animate={{ width: `${a.score * 10}%` }}
                            transition={{ duration: 0.8 }}
                            className="h-full rounded-full" style={{ background: sev.color }} />
                        </div>
                      </div>

                      {/* Action buttons */}
                      {a.status !== 'resolved' ? (
                        <div className="flex gap-2 flex-wrap">
                          {a.status === 'pending' && (
                            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}
                              onClick={() => update(a.id, 'acknowledged')}
                              className="flex-1 py-3 rounded-2xl text-sm font-bold text-blue-300"
                              style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)', cursor: 'pointer' }}>
                              Acknowledge
                            </motion.button>
                          )}
                          {(a.status === 'pending' || a.status === 'acknowledged') && (
                            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}
                              onClick={() => update(a.id, 'dispatched')}
                              className="flex-1 py-3 rounded-2xl text-sm font-bold text-purple-300"
                              style={{ background: 'rgba(167,139,250,0.1)', border: '1px solid rgba(167,139,250,0.2)', cursor: 'pointer' }}>
                              Dispatch Unit
                            </motion.button>
                          )}
                          <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}
                            onClick={() => update(a.id, 'resolved')}
                            className="flex-1 py-3 rounded-2xl text-sm font-bold text-emerald-300"
                            style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', cursor: 'pointer' }}>
                            Resolve
                          </motion.button>
                        </div>
                      ) : (
                        <p className="text-sm text-emerald-400 font-semibold text-center py-1">✓ Case resolved</p>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
