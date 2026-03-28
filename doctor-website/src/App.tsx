import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DocDB, type DoctorProfile } from './lib/db';
import { DoctorOnboarding } from './components/DoctorOnboarding';
import { CommandCenter } from './components/CommandCenter';

function App() {
  const [doctor, setDoctor] = useState<DoctorProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Restore session
  useEffect(() => {
    const saved = DocDB.getProfile();
    if (saved?.name) setDoctor(saved);
    setLoading(false);
  }, []);

  const reset = () => { DocDB.clearProfile(); setDoctor(null); };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#040a0f' }}>
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-8 h-8 border-2 rounded-full"
          style={{ borderColor: 'rgba(16,185,129,0.2)', borderTopColor: '#10b981' }} />
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#040a0f' }}>
      <AnimatePresence mode="wait">
        {!doctor ? (
          <motion.div key="onboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <DoctorOnboarding onComplete={d => setDoctor(d)} />
          </motion.div>
        ) : (
          <motion.div key="dashboard" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
            <CommandCenter doctor={doctor} onReset={reset} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
