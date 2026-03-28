import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DocDB, SECTOR_STATS, type TriageAlert, type DoctorProfile } from '../lib/db';
import { AlertFeed } from './AlertFeed';
import { BedDashboard } from './BedDashboard';

/* ─── Helpers ─── */
function Toast({ msg, show }: { msg: string; show: boolean }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
          className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl text-sm font-bold text-white"
          style={{ background: 'linear-gradient(135deg,#10b981,#059669)', boxShadow: '0 12px 32px rgba(16,185,129,0.4)' }}>
          ✓ {msg}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function SettingInput({ label, value, onChange, type = 'text' }: {
  label: string; value: string; onChange: (v: string) => void; type?: string;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-500 mb-2">{label}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)}
        className="w-full px-4 py-3 rounded-2xl text-white text-sm"
        style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', outline: 'none', fontFamily: 'inherit' }}
        onFocus={e => e.target.style.borderColor = 'rgba(16,185,129,0.5)'}
        onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
      />
    </div>
  );
}

/* ─── Roster ─── */
const ROSTER = [
  { name: 'Dr. S. Mohapatra', spec: 'Cardiologist',       status: 'active',  hours: '07:00 – 19:00' },
  { name: 'Dr. P. Nanda',     spec: 'Emergency Medicine',  status: 'active',  hours: '07:00 – 19:00' },
  { name: 'Dr. A. Behera',    spec: 'Pulmonologist',       status: 'active',  hours: '07:00 – 19:00' },
  { name: 'Dr. R. Swain',     spec: 'General Physician',   status: 'standby', hours: '19:00 – 07:00' },
  { name: 'Dr. M. Satpathy',  spec: 'Diabetologist',       status: 'off',     hours: 'Off today'      },
  { name: 'Dr. L. Das',       spec: 'Paediatrics',         status: 'active',  hours: '08:00 – 20:00' },
];

const TABS = [
  { id: 'alerts',   emoji: '🚨', label: 'Alerts'   },
  { id: 'beds',     emoji: '🛏️', label: 'Beds'     },
  { id: 'roster',   emoji: '👥', label: 'Roster'   },
  { id: 'settings', emoji: '⚙️', label: 'Settings' },
] as const;

type TabId = typeof TABS[number]['id'];

interface Props { doctor: DoctorProfile; onReset: () => void; }

export const CommandCenter = ({ doctor, onReset }: Props) => {
  const [alerts,   setAlerts]   = useState<TriageAlert[]>(() => DocDB.getAlerts());
  const [tab,      setTab]      = useState<TabId>('alerts');
  const [toastMsg, setToastMsg] = useState('');
  const [settings, setSettings] = useState({ ...doctor });
  const [saved,    setSaved]    = useState(false);

  const pending  = alerts.filter(a => a.status === 'pending').length;
  const critical = alerts.filter(a => a.severity === 'critical' && a.status !== 'resolved').length;
  const active   = alerts.filter(a => a.status !== 'resolved').length;

  useEffect(() => {
    document.title = critical > 0 ? `🚨 ${critical} Critical — VitalsLocal MD` : 'VitalsLocal — Doctor Portal';
  }, [critical]);

  const toast = (msg: string) => { setToastMsg(msg); setTimeout(() => setToastMsg(''), 2500); };

  const saveSettings = () => {
    DocDB.saveProfile(settings as DoctorProfile);
    setSaved(true); setTimeout(() => setSaved(false), 2000);
    toast('Profile saved!');
  };

  const STATS = [
    { label: 'Active Alerts', value: active,                        color: '#ef4444', icon: '🚨' },
    { label: 'Pending',        value: pending,                       color: '#f59e0b', icon: '⏳' },
    { label: 'Docs On-Call',   value: SECTOR_STATS.doctorsOnCall,    color: '#10b981', icon: '👩‍⚕️' },
    { label: 'Beds Free',      value: 120 - 82,                      color: '#a78bfa', icon: '🛏️' },
  ];

  return (
    <div className="min-h-screen pb-24" style={{ background: '#060912' }}>
      <Toast msg={toastMsg} show={!!toastMsg} />

      {/* Ambient glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <motion.div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.12) 0%, transparent 70%)' }}
          animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 8, repeat: Infinity }} />
        <motion.div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)' }}
          animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 10, repeat: Infinity, delay: 3 }} />
      </div>

      {/* ── Navbar ── */}
      <motion.nav initial={{ y: -16, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
        className="flex items-center justify-between px-6 py-4 max-w-2xl mx-auto relative z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg,#10b981,#059669)', boxShadow: '0 0 20px rgba(16,185,129,0.4)' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
            </svg>
          </div>
          <span className="font-black text-white text-lg tracking-tight">
            Vitals<span style={{ color: '#10b981' }}>Local</span>
            <span className="ml-1.5 text-xs font-bold px-2 py-0.5 rounded-lg align-middle"
              style={{ background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.2)', color: '#10b981' }}>MD</span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <motion.div animate={{ scale: [1, 1.4, 1], opacity: [1, 0.5, 1] }} transition={{ duration: 2, repeat: Infinity }}
            className="w-2 h-2 rounded-full" style={{ background: '#10b981' }} />
          <span className="text-xs text-slate-500">On Duty</span>
        </div>
      </motion.nav>

      {/* ── Page content ── */}
      <div className="px-6 pb-4 max-w-2xl mx-auto space-y-5 relative z-10">

        {/* Greeting */}
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <h2 className="text-2xl font-bold text-white">
            Good morning, <span style={{ color: '#10b981' }}>{doctor.name}</span> 👋
          </h2>
          <p className="text-sm text-slate-500 mt-1">{doctor.specialization} · {doctor.hospital}</p>
        </motion.div>

        {/* ── Critical banner (only if critical alerts exist) ── */}
        <AnimatePresence>
          {critical > 0 && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="flex items-center gap-3 px-5 py-4 rounded-2xl overflow-hidden"
              style={{ background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.25)' }}>
              <motion.div animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 1, repeat: Infinity }}
                className="w-3 h-3 rounded-full shrink-0" style={{ background: '#ef4444' }} />
              <p className="text-sm font-semibold text-red-300">
                <span className="font-black">{critical} critical alert{critical > 1 ? 's' : ''}</span> require immediate attention
              </p>
              <motion.button whileTap={{ scale: 0.95 }} onClick={() => setTab('alerts')}
                className="ml-auto text-xs font-bold text-red-300 px-3 py-1.5 rounded-xl shrink-0"
                style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', cursor: 'pointer' }}>
                View Now
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Stats — 2 × 2 grid with lots of breathing room ── */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="grid grid-cols-2 gap-3">
          {STATS.map((s, i) => (
            <motion.div key={s.label}
              initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.12 + i * 0.08 }}
              whileHover={{ scale: 1.02 }}
              className="p-5 rounded-3xl"
              style={{ background: '#111827', border: '1px solid rgba(255,255,255,0.06)' }}>
              <p className="text-2xl mb-3">{s.icon}</p>
              <motion.p key={s.value} initial={{ scale: 1.2 }} animate={{ scale: 1 }}
                className="text-4xl font-black mb-1" style={{ color: s.color }}>
                {s.value}
              </motion.p>
              <p className="text-sm text-slate-500">{s.label}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* ── Sector hero card — like the patient AI Guardian ── */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="rounded-3xl p-7 relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #071a12 0%, #0c2a1e 50%, #071a12 100%)', border: '1px solid rgba(16,185,129,0.2)' }}>
          {/* Scan line animation */}
          <motion.div animate={{ y: ['-100%', '200%'] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'linear', repeatDelay: 3 }}
            className="absolute inset-x-0 h-px pointer-events-none"
            style={{ background: 'linear-gradient(90deg,transparent,rgba(16,185,129,0.5),transparent)' }} />
          <motion.div animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.4, 0.2] }}
            transition={{ duration: 4, repeat: Infinity }}
            className="absolute -top-20 -right-20 w-64 h-64 rounded-full pointer-events-none"
            style={{ background: 'radial-gradient(circle,rgba(16,185,129,0.3) 0%,transparent 70%)' }} />

          <div className="flex items-start justify-between relative z-10">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-4">
                <motion.div animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1.5, repeat: Infinity }}
                  className="w-2 h-2 rounded-full" style={{ background: '#10b981' }} />
                <span className="text-xs font-bold uppercase tracking-widest" style={{ color: '#10b981' }}>
                  Bhubaneswar North · Sector 06
                </span>
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Sector Command</h3>
              <p className="text-slate-400 text-sm leading-relaxed max-w-xs">
                3 hospitals monitored · UiPath RPA active · Avg response {SECTOR_STATS.avgResponseMin}m
              </p>
            </div>
            <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 2.5, repeat: Infinity }}
              className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ml-4"
              style={{ background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.25)', boxShadow: '0 0 30px rgba(16,185,129,0.2)' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                <polyline points="9 22 9 12 15 12 15 22"/>
              </svg>
            </motion.div>
          </div>
        </motion.div>

        {/* ── Tab bar ── */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}
          className="flex gap-1 p-1 rounded-2xl"
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
          {TABS.map(t => (
            <motion.button key={t.id} onClick={() => setTab(t.id)}
              className="flex-1 py-3 rounded-xl text-xs font-semibold relative"
              style={{ color: tab === t.id ? 'white' : '#64748b', border: 'none', background: 'none', cursor: 'pointer' }}>
              {tab === t.id && (
                <motion.div layoutId="dt" className="absolute inset-0 rounded-xl"
                  style={{ background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.25)' }}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }} />
              )}
              <span className="relative z-10 flex flex-col items-center gap-0.5">
                <span>{t.emoji}</span>
                <span>{t.label}
                  {t.id === 'alerts' && pending > 0 && (
                    <span className="ml-1 px-1.5 py-0.5 rounded-full font-black"
                      style={{ background: '#ef4444', color: 'white', fontSize: 9 }}>{pending}</span>
                  )}
                </span>
              </span>
            </motion.button>
          ))}
        </motion.div>

        {/* ── Tab content ── */}
        <AnimatePresence mode="wait">

          {tab === 'alerts' && (
            <motion.div key="alerts"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }}>
              <AlertFeed alerts={alerts} onUpdateAlerts={setAlerts} />
            </motion.div>
          )}

          {tab === 'beds' && (
            <motion.div key="beds"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }}>
              <BedDashboard />
            </motion.div>
          )}

          {tab === 'roster' && (
            <motion.div key="roster"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }}
              className="space-y-3">
              {ROSTER.map((doc, i) => {
                const color = doc.status === 'active' ? '#10b981' : doc.status === 'standby' ? '#f59e0b' : '#475569';
                const ini   = doc.name.replace('Dr. ', '').trim().split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
                return (
                  <motion.div key={doc.name}
                    initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06 }}
                    className="flex items-center gap-4 p-5 rounded-2xl"
                    style={{ background: '#111827', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center font-black text-sm shrink-0"
                      style={{ background: `${color}12`, color, border: `1px solid ${color}20` }}>
                      {ini}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-white">{doc.name}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{doc.spec}</p>
                      <p className="text-xs text-slate-600 mt-0.5">{doc.hours}</p>
                    </div>
                    <span className="text-xs font-bold capitalize px-3 py-1.5 rounded-xl shrink-0"
                      style={{ background: `${color}12`, color, border: `1px solid ${color}20` }}>
                      {doc.status}
                    </span>
                  </motion.div>
                );
              })}
            </motion.div>
          )}

          {tab === 'settings' && (
            <motion.div key="settings"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }}
              className="p-6 rounded-3xl space-y-5"
              style={{ background: '#111827', border: '1px solid rgba(255,255,255,0.06)' }}>

              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">My Profile</p>
                <div className="space-y-4">
                  <SettingInput label="Full Name"   value={settings.name}       onChange={v => setSettings(s => ({ ...s, name: v }))} />
                  <SettingInput label="License No." value={settings.licenseNo}  onChange={v => setSettings(s => ({ ...s, licenseNo: v }))} />
                  <SettingInput label="Phone"       value={settings.phone}      onChange={v => setSettings(s => ({ ...s, phone: v }))}     type="tel" />
                  <SettingInput label="Hospital"    value={settings.hospital}   onChange={v => setSettings(s => ({ ...s, hospital: v }))} />
                </div>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">Emergency Notifications</p>
                <SettingInput label="Email for UiPath Alerts"
                  value={settings.email}
                  onChange={v => setSettings(s => ({ ...s, email: v }))}
                  type="email" />
                <p className="text-xs text-slate-600 mt-2 px-1">
                  Critical patient alerts are sent here automatically via UiPath Orchestrator.
                </p>
              </div>

              <div className="flex gap-3 pt-1">
                <motion.button onClick={saveSettings} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                  className="flex-1 py-3.5 rounded-2xl text-sm font-bold text-white"
                  style={{
                    background: saved ? 'rgba(16,185,129,0.15)' : 'linear-gradient(135deg,#10b981,#059669)',
                    border: saved ? '1px solid rgba(16,185,129,0.3)' : 'none',
                    cursor: 'pointer',
                  }}>
                  {saved ? '✓ Saved!' : 'Save Changes'}
                </motion.button>
                <motion.button onClick={onReset} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                  className="px-5 py-3.5 rounded-2xl text-sm font-semibold text-red-400"
                  style={{ background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.15)', cursor: 'pointer' }}>
                  Logout
                </motion.button>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
};
