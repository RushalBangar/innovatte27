export const SERVICE_CENTRES = [
  {
    id: 'hosp-1',
    name: 'District Civil Hospital',
    category: 'hospital',
    address: 'Station Road, Central Zone',
    distanceKm: 1.2,
    lat: 18.5204,
    lng: 73.8567,
    crowdLevel: 'High',
    avgServiceMins: 5,
    walkInQuotaPct: 70,
    departments: [
      { id: 'opd-gen', name: 'General OPD Checkup', prefix: 'OPD', avgMins: 5 },
      { id: 'diag-lab', name: 'Diagnostic Blood Lab', prefix: 'LAB', avgMins: 6 },
      { id: 'pharm', name: 'Pharmacy Dispensary', prefix: 'PHM', avgMins: 3 },
    ],
    counters: [
      { id: 'C1', name: 'Counter 1 (OPD-A)', status: 'open', currentToken: 'OPD-015', queueCount: 8, avgMins: 5 },
      { id: 'C2', name: 'Counter 2 (OPD-B)', status: 'open', currentToken: 'OPD-016', queueCount: 4, avgMins: 4.5 },
      { id: 'C3', name: 'Counter 3 (Priority)', status: 'open', currentToken: 'OPD-012', queueCount: 2, avgMins: 4 },
    ],
  },
  {
    id: 'bank-1',
    name: 'State Public Bank — Main Branch',
    category: 'bank',
    address: 'MG Road, Commercial Hub',
    distanceKm: 2.1,
    lat: 18.5284,
    lng: 73.8478,
    crowdLevel: 'Medium',
    avgServiceMins: 6,
    departments: [
      { id: 'cash', name: 'Cash Deposit & Withdrawal', prefix: 'BNK', avgMins: 4 },
      { id: 'kyc', name: 'KYC & Account Update', prefix: 'KYC', avgMins: 8 },
      { id: 'loan', name: 'Pension & Loan Desk', prefix: 'LON', avgMins: 10 },
    ],
    counters: [
      { id: 'B1', name: 'Teller 1 (Cash)', status: 'open', currentToken: 'BNK-041', queueCount: 5, avgMins: 4 },
      { id: 'B2', name: 'Teller 2 (KYC)', status: 'open', currentToken: 'KYC-019', queueCount: 3, avgMins: 7 },
      { id: 'B3', name: 'Teller 3 (Senior)', status: 'paused', currentToken: 'BNK-038', queueCount: 1, avgMins: 5 },
    ],
  },
  {
    id: 'ration-1',
    name: 'Janata Ration Distribution Kendra',
    category: 'ration',
    address: 'Shivaji Nagar, Ward 14',
    distanceKm: 0.8,
    lat: 18.5314,
    lng: 73.8446,
    crowdLevel: 'High',
    avgServiceMins: 4,
    departments: [
      { id: 'grain', name: 'Monthly Grain Distribution', prefix: 'RSN', avgMins: 4 },
      { id: 'ekyc', name: 'Ration Card e-KYC', prefix: 'RKY', avgMins: 6 },
    ],
    counters: [
      { id: 'R1', name: 'Window 1 (e-POS)', status: 'open', currentToken: 'RSN-082', queueCount: 9, avgMins: 4 },
      { id: 'R2', name: 'Window 2 (Priority)', status: 'open', currentToken: 'RSN-079', queueCount: 3, avgMins: 3.5 },
    ],
  },
  {
    id: 'govt-1',
    name: 'Regional Transport & Citizen Seva',
    category: 'govt',
    address: 'Sangamwadi Civic Complex',
    distanceKm: 3.4,
    lat: 18.5362,
    lng: 73.8615,
    crowdLevel: 'Low',
    avgServiceMins: 7,
    departments: [
      { id: 'dl', name: 'Driving License Renewal', prefix: 'RTO', avgMins: 7 },
      { id: 'aadhaar', name: 'Document Verification', prefix: 'DOC', avgMins: 6 },
    ],
    counters: [
      { id: 'G1', name: 'Desk 1 (Biometrics)', status: 'open', currentToken: 'RTO-024', queueCount: 2, avgMins: 6.5 },
      { id: 'G2', name: 'Desk 2 (Documents)', status: 'open', currentToken: 'DOC-011', queueCount: 3, avgMins: 6 },
    ],
  },
];

export const INITIAL_QUEUE_TOKENS = [
  {
    id: 't-101',
    tokenNumber: 'OPD-017',
    centreId: 'hosp-1',
    centreName: 'District Civil Hospital',
    department: 'General OPD Checkup',
    counterId: 'C2',
    visitorName: 'Ramesh Kulkarni',
    priority: 'elderly',
    priorityStatus: 'pending',
    checkedIn: true,
    checkInBeforeAhead: 10,
    status: 'waiting',
    noShowRisk: 0.08,
    bookedAt: '09:12 AM',
    missedCount: 0,
  },
  {
    id: 't-102',
    tokenNumber: 'OPD-018',
    centreId: 'hosp-1',
    centreName: 'District Civil Hospital',
    department: 'General OPD Checkup',
    counterId: 'C1',
    visitorName: 'Sneha Patil',
    priority: 'standard',
    priorityStatus: 'none',
    checkedIn: false,
    checkInBeforeAhead: 10,
    status: 'waiting',
    noShowRisk: 0.14,
    bookedAt: '09:15 AM',
    missedCount: 0,
  },
  {
    id: 't-103',
    tokenNumber: 'OPD-019',
    centreId: 'hosp-1',
    centreName: 'District Civil Hospital',
    department: 'Diagnostic Blood Lab',
    counterId: 'C1',
    visitorName: 'Arjun Verma',
    priority: 'pwd',
    priorityStatus: 'approved',
    checkedIn: true,
    checkInBeforeAhead: 10,
    status: 'waiting',
    noShowRisk: 0.05,
    bookedAt: '09:18 AM',
    missedCount: 0,
  },
  {
    id: 't-104',
    tokenNumber: 'RSN-083',
    centreId: 'ration-1',
    centreName: 'Janata Ration Distribution Kendra',
    department: 'Monthly Grain Distribution',
    counterId: 'R1',
    visitorName: 'Sunita Devi',
    priority: 'elderly',
    status: 'waiting',
    noShowRisk: 0.04,
    bookedAt: '09:20 AM',
  },
  {
    id: 't-105',
    tokenNumber: 'BNK-042',
    centreId: 'bank-1',
    centreName: 'State Public Bank — Main Branch',
    department: 'Cash Deposit & Withdrawal',
    counterId: 'B1',
    visitorName: 'Vikram Joshi',
    priority: 'standard',
    status: 'waiting',
    noShowRisk: 0.21,
    bookedAt: '09:24 AM',
  },
];

export const PEAK_HOUR_FORECAST = [
  { hour: '8 AM', hospital: 38, bank: 15, ration: 55, label: 'Low' },
  { hour: '9 AM', hospital: 86, bank: 52, ration: 92, label: 'High' },
  { hour: '10 AM', hospital: 94, bank: 78, ration: 88, label: 'High' },
  { hour: '11 AM', hospital: 74, bank: 84, ration: 68, label: 'Medium' },
  { hour: '12 PM', hospital: 52, bank: 64, ration: 44, label: 'Medium' },
  { hour: '1 PM', hospital: 34, bank: 30, ration: 28, label: 'Low' },
  { hour: '2 PM', hospital: 48, bank: 58, ration: 46, label: 'Medium' },
  { hour: '3 PM', hospital: 79, bank: 72, ration: 82, label: 'High' },
  { hour: '4 PM', hospital: 62, bank: 45, ration: 60, label: 'Medium' },
  { hour: '5 PM', hospital: 28, bank: 12, ration: 35, label: 'Low' },
];

export const AI_METRICS = {
  modelAccuracy: '91.4%',
  avgErrorMins: '±2.3m',
  noShowsPrevented: 142,
  avgWaitSavedMins: 34,
};

/**
 * Computes an AI-style wait estimate with confidence bounds and smart counter recommendation
 */
export function predictWaitAndCounter(centre, priority = 'standard') {
  const openCounters = centre.counters.filter((c) => c.status === 'open');
  if (openCounters.length === 0) {
    return {
      minWait: 0,
      maxWait: 0,
      midWait: 0,
      confidence: 72,
      recommendedCounter: centre.counters[0],
      peopleAhead: 0,
    };
  }

  // Smart counter allocation: pick open counter with lowest estimated wait load
  const sorted = [...openCounters].sort(
    (a, b) => a.queueCount * a.avgMins - b.queueCount * b.avgMins
  );
  const recommendedCounter = sorted[0];

  const totalAhead = openCounters.reduce((acc, c) => acc + c.queueCount, 0);
  const effectiveAhead =
    priority === 'emergency'
      ? 0
      : priority === 'elderly' || priority === 'pwd'
      ? Math.max(1, Math.floor(recommendedCounter.queueCount * 0.45))
      : recommendedCounter.queueCount;

  const baseMins = Math.round(effectiveAhead * recommendedCounter.avgMins);
  const minWait = Math.max(2, Math.round(baseMins * 0.85));
  const maxWait = Math.max(minWait + 3, Math.round(baseMins * 1.18));
  const confidence = Math.min(96, Math.max(79, 94 - Math.floor(totalAhead * 0.4)));

  return {
    minWait,
    maxWait,
    midWait: Math.round((minWait + maxWait) / 2),
    confidence,
    recommendedCounter,
    peopleAhead: effectiveAhead,
  };
}
