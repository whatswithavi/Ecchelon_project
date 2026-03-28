// ── Doctor-side persistence & mock data ──

export interface DoctorProfile {
  name: string;
  specialization: string;
  hospital: string;
  address: string;
  email: string;
  licenseNo: string;
  phone: string;
}

export interface TriageAlert {
  id:         string;
  patientName: string;
  age:        string;
  gender:     string;
  address:    string;
  diagnosis:  string;
  symptoms:   string;
  severity:   'critical' | 'high' | 'moderate' | 'low';
  score:      number;
  hospital:   string;
  timestamp:  string;
  allergies:  string;
  medications: string;
  status:     'pending' | 'acknowledged' | 'dispatched' | 'resolved';
  rpaTriggered: boolean;
}

export interface BedStatus {
  ward:       string;
  total:      number;
  occupied:   number;
  reserved:   number;
}

const KEY_DOC    = 'doc_profile';
const KEY_ALERTS = 'doc_alerts';

export const DocDB = {
  saveProfile: (p: DoctorProfile): DoctorProfile => {
    localStorage.setItem(KEY_DOC, JSON.stringify(p));
    return p;
  },
  getProfile: (): DoctorProfile | null => {
    try { return JSON.parse(localStorage.getItem(KEY_DOC)!); } catch { return null; }
  },
  clearProfile: () => localStorage.removeItem(KEY_DOC),

  getAlerts: (): TriageAlert[] => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY_ALERTS) || '[]');
      return saved.length ? saved : MOCK_ALERTS;
    } catch { return MOCK_ALERTS; }
  },
  updateAlert: (id: string, status: TriageAlert['status']) => {
    const alerts = DocDB.getAlerts().map(a => a.id === id ? { ...a, status } : a);
    localStorage.setItem(KEY_ALERTS, JSON.stringify(alerts));
    return alerts;
  },
  addAlert: (alert: TriageAlert) => {
    const alerts = [alert, ...DocDB.getAlerts()];
    localStorage.setItem(KEY_ALERTS, JSON.stringify(alerts.slice(0, 30)));
  },
};

export const BED_DATA: BedStatus[] = [
  { ward: 'Emergency',      total: 20, occupied: 17, reserved: 1 },
  { ward: 'General Ward',   total: 40, occupied: 28, reserved: 4 },
  { ward: 'ICU',            total: 12, occupied: 10, reserved: 1 },
  { ward: 'Cardiology',     total: 16, occupied: 9,  reserved: 2 },
  { ward: 'Paediatrics',    total: 18, occupied: 7,  reserved: 3 },
  { ward: 'Orthopaedics',   total: 14, occupied: 11, reserved: 0 },
];

export const SECTOR_STATS = {
  activeAlerts:  7,
  doctorsOnCall: 12,
  avgResponseMin: 8,
  bedsTotal:    120,
  bedsOccupied:  82,
};

export const MOCK_ALERTS: TriageAlert[] = [
  {
    id: 'A001', patientName: 'Suresh Patra', age: '62', gender: 'Male',
    address: 'Unit-4, Bhubaneswar', diagnosis: 'Hypertension',
    symptoms: 'Severe chest pain, shortness of breath, dizziness for 2 hours',
    severity: 'critical', score: 9, hospital: 'AMRI Hospital, Patia',
    timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
    allergies: 'Penicillin', medications: 'Amlodipine, Metformin',
    status: 'pending', rpaTriggered: true,
  },
  {
    id: 'A002', patientName: 'Priya Nayak', age: '34', gender: 'Female',
    address: 'Patia, Bhubaneswar', diagnosis: 'Asthma',
    symptoms: 'Severe wheezing, unable to speak full sentences, low SpO2',
    severity: 'high', score: 7, hospital: 'Apollo Clinic, KIIT Square',
    timestamp: new Date(Date.now() - 22 * 60000).toISOString(),
    allergies: 'None', medications: 'Salbutamol inhaler',
    status: 'acknowledged', rpaTriggered: false,
  },
  {
    id: 'A003', patientName: 'Ramesh Das', age: '55', gender: 'Male',
    address: 'Rasulgarh, Bhubaneswar', diagnosis: 'Type 2 Diabetes',
    symptoms: 'Sudden blurred vision, trembling, blood sugar 42 mg/dL',
    severity: 'high', score: 8, hospital: 'AIIMS Rasulgarh Outreach',
    timestamp: new Date(Date.now() - 48 * 60000).toISOString(),
    allergies: 'Sulfonamides', medications: 'Metformin, Glipizide',
    status: 'dispatched', rpaTriggered: true,
  },
  {
    id: 'A004', patientName: 'Anita Behera', age: '28', gender: 'Female',
    address: 'Chandrasekharpur', diagnosis: 'None / Not diagnosed',
    symptoms: 'High fever (104°F), severe headache, neck stiffness — 3 days',
    severity: 'critical', score: 9, hospital: 'AMRI Hospital, Patia',
    timestamp: new Date(Date.now() - 90 * 60000).toISOString(),
    allergies: 'None', medications: 'Paracetamol 500mg',
    status: 'pending', rpaTriggered: false,
  },
  {
    id: 'A005', patientName: 'Bijay Kumar', age: '71', gender: 'Male',
    address: 'Nayapalli, Bhubaneswar', diagnosis: 'Heart Disease',
    symptoms: 'Palpitations, mild chest tightness, history of MI last year',
    severity: 'moderate', score: 6, hospital: 'AMRI Hospital, Patia',
    timestamp: new Date(Date.now() - 3 * 3600000).toISOString(),
    allergies: 'Aspirin', medications: 'Atorvastatin, Clopidogrel',
    status: 'resolved', rpaTriggered: true,
  },
  {
    id: 'A006', patientName: 'Sita Sahoo', age: '19', gender: 'Female',
    address: 'Vani Vihar, Bhubaneswar', diagnosis: 'None / Not diagnosed',
    symptoms: 'Skin rash after eating shrimp, mild facial swelling',
    severity: 'moderate', score: 5, hospital: 'Apollo Clinic, KIIT Square',
    timestamp: new Date(Date.now() - 5 * 3600000).toISOString(),
    allergies: 'Shellfish', medications: 'None',
    status: 'resolved', rpaTriggered: false,
  },
];
