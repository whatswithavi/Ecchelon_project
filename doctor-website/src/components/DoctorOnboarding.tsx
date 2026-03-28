import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DocDB, type DoctorProfile } from '../lib/db';

const SPECS = ['General Physician', 'Cardiologist', 'Diabetologist', 'Pulmonologist', 'Emergency Medicine', 'Paediatrics'];
const HOSPITALS_LIST = ['AMRI Hospital, Patia', 'Apollo Clinic, KIIT Square', 'AIIMS Rasulgarh Outreach', 'Sum Hospital, Kalinga Nagar'];

interface Props { onComplete: (data: DoctorProfile) => void; }

export const DoctorOnboarding = ({ onComplete }: Props) => {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<DoctorProfile>({
    name: '', specialization: 'General Physician', hospital: HOSPITALS_LIST[0],
    address: '', email: '', licenseNo: '', phone: '',
  });
  const set = (k: keyof DoctorProfile, v: string) => setData(d => ({ ...d, [k]: v }));

  const steps = [
    {
      title: 'Doctor Verification',
      subtitle: 'Your identity for the Command Center.',
      content: (
        <div className="space-y-4">
          <Field label="Full Name" value={data.name} onChange={v => set('name', v)} placeholder="Dr. Priya Sharma" />
          <div className="grid grid-cols-2 gap-4">
            <Field label="License No." value={data.licenseNo} onChange={v => set('licenseNo', v)} placeholder="MCI-OD-2019-XXXXX" />
            <Field label="Phone" value={data.phone} onChange={v => set('phone', v)} placeholder="+91 98765 43210" type="tel" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">Specialization</label>
            <div className="space-y-2">
              {SPECS.map(s => <Chip key={s} active={data.specialization === s} label={s} onClick={() => set('specialization', s)} />)}
            </div>
          </div>
        </div>
      ),
      canNext: !!data.name,
    },
    {
      title: 'Hospital Affiliation',
      subtitle: 'Where you are stationed in Sector 06.',
      content: (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">Your Hospital</label>
            <div className="space-y-2">
              {HOSPITALS_LIST.map(h => <Chip key={h} active={data.hospital === h} label={h} onClick={() => set('hospital', h)} />)}
            </div>
          </div>
          <Field label="Hospital / Clinic Address" value={data.address} onChange={v => set('address', v)} placeholder="Plot 1, Patia, Bhubaneswar — 751024" />
          <Field label="Notification Email" value={data.email} onChange={v => set('email', v)} placeholder="dr.sharma@amri.org" type="email" />
          <InfoBanner text="UiPath Orchestrator sends real-time emergency alerts to this email when a critical patient is triaged in your sector." />
        </div>
      ),
      canNext: !!data.email && !!data.hospital,
    },
  ];

  const cur    = steps[step];
  const isLast = step === steps.length - 1;

  const handleComplete = () => {
    DocDB.saveProfile(data);
    onComplete(data);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4">
      {/* Background orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.35, 0.2] }} transition={{ duration: 6, repeat: Infinity }}
          className="absolute -top-32 -right-32 w-[600px] h-[600px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.2) 0%, transparent 70%)' }} />
        <motion.div animate={{ scale: [1, 1.15, 1], opacity: [0.15, 0.25, 0.15] }} transition={{ duration: 8, repeat: Infinity, delay: 2 }}
          className="absolute -bottom-32 -left-32 w-[500px] h-[500px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)' }} />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg,#10b981,#059669)', boxShadow: '0 0 24px rgba(16,185,129,0.4)' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
            </svg>
          </div>
          <div>
            <p className="font-black text-white text-lg tracking-tight">
              Vitals<span style={{ color: '#10b981' }}>Local</span>
            </p>
            <p className="text-xs text-slate-500 font-medium">Doctor Command Center</p>
          </div>
        </motion.div>

        {/* Progress */}
        <div className="flex gap-2 mb-8">
          {steps.map((_, i) => (
            <div key={i} className="h-1 flex-1 rounded-full transition-all duration-500"
              style={{ background: i <= step ? 'linear-gradient(90deg,#10b981,#059669)' : 'rgba(255,255,255,0.08)' }} />
          ))}
        </div>

        {/* Step card */}
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }}>
            <div className="mb-7">
              <h2 className="text-2xl font-bold text-white mb-2">{cur.title}</h2>
              <p className="text-slate-400 text-sm">{cur.subtitle}</p>
            </div>
            {cur.content}
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="mt-8 flex gap-3">
          {step > 0 && (
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
              onClick={() => setStep(s => s - 1)}
              className="px-5 py-3 rounded-2xl text-sm font-semibold text-slate-400"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', cursor: 'pointer' }}>
              ← Back
            </motion.button>
          )}
          <motion.button
            whileHover={{ scale: 1.02, boxShadow: '0 0 30px rgba(16,185,129,0.4)' }}
            whileTap={{ scale: 0.97 }}
            onClick={isLast ? handleComplete : () => setStep(s => s + 1)}
            disabled={!cur.canNext}
            className="flex-1 py-3 rounded-2xl text-sm font-bold text-white disabled:opacity-40"
            style={{
              background: 'linear-gradient(135deg,#10b981,#059669)',
              boxShadow: cur.canNext ? '0 0 20px rgba(16,185,129,0.25)' : 'none',
              cursor: cur.canNext ? 'pointer' : 'not-allowed',
            }}>
            {isLast ? 'Enter Command Center →' : `Continue (${step + 1}/${steps.length}) →`}
          </motion.button>
        </div>
      </div>
    </div>
  );
};

function Field({ label, value, onChange, placeholder, type = 'text' }: {
  label: string; value: string; onChange: (v: string) => void; placeholder: string; type?: string;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2">{label}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        className="w-full px-4 py-3 rounded-2xl text-white text-sm"
        style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', outline: 'none', fontFamily: 'inherit' }}
        onFocus={e => e.target.style.borderColor = 'rgba(16,185,129,0.5)'}
        onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'} />
    </div>
  );
}

function Chip({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) {
  return (
    <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.97 }} onClick={onClick}
      className="flex items-center gap-3 p-3.5 rounded-2xl text-sm font-medium text-left w-full"
      style={{ background: active ? 'rgba(16,185,129,0.1)' : 'rgba(255,255,255,0.03)',
        border: `1px solid ${active ? 'rgba(16,185,129,0.35)' : 'rgba(255,255,255,0.06)'}`,
        color: active ? '#10b981' : '#94a3b8', cursor: 'pointer' }}>
      <div className="w-4 h-4 rounded-full shrink-0 flex items-center justify-center"
        style={{ background: active ? '#10b981' : 'rgba(255,255,255,0.08)', border: `2px solid ${active ? '#10b981' : 'rgba(255,255,255,0.15)'}` }}>
        {active && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
      </div>
      {label}
    </motion.button>
  );
}

function InfoBanner({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-3 p-4 rounded-2xl"
      style={{ background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.15)' }}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" className="shrink-0 mt-0.5">
        <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>
      <p className="text-xs text-slate-400 leading-relaxed">{text}</p>
    </div>
  );
}
