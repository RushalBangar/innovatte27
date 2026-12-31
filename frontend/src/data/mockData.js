export const SERVICE_CENTRES = [
  // ───────── HOSPITALS (NASHIK — 10 REAL CENTRES) ─────────
  {
    id: 'hosp-1',
    name: 'Apollo Hospitals Nashik',
    category: 'hospital',
    address: 'Plot No. 1, Swaminarayan Nagar, New Adgaon Naka, Panchavati, Nashik 422003',
    description:
      'A multi-speciality private hospital in Panchavati, Nashik, offering outpatient and inpatient care across several medical and surgical departments, with emergency and critical-care support.',
    facilities:
      'OPD, IPD, 24×7 emergency care, critical care/ICU, ambulance, diagnostic laboratory, radiology/imaging, cardiac care, cancer care, neurology/neurosurgery, orthopaedics and kidney care.',
    distanceKm: 3.1,
    lat: 20.0148,
    lng: 73.8169,
    crowdLevel: 'High',
    avgServiceMins: 6,
    walkInQuotaPct: 70,
    departments: [
      { id: 'ap-ortho', name: 'Orthopaedics — Dr. Anil Pradeep Jadhav', prefix: 'ORT', avgMins: 7 },
      { id: 'ap-surg', name: 'General Surgery — Dr. Prashant Patil', prefix: 'SRG', avgMins: 8 },
      { id: 'ap-rad', name: 'Radiology — Dr. Harshal Suresh Dhongade', prefix: 'RAD', avgMins: 6 },
      { id: 'ap-card', name: 'Cardiology — Dr. Nirmal Kolte', prefix: 'CRD', avgMins: 9 },
      { id: 'ap-neph', name: 'Nephrology — Dr. Mohan Patel', prefix: 'NEP', avgMins: 8 },
    ],
    counters: [
      { id: 'AP1', name: 'OPD 1 · Dr. Anil Jadhav (Ortho)', status: 'open', currentToken: 'ORT-014', queueCount: 7, avgMins: 7 },
      { id: 'AP2', name: 'OPD 2 · Dr. Prashant Patil (Surg)', status: 'open', currentToken: 'SRG-009', queueCount: 4, avgMins: 8 },
      { id: 'AP3', name: 'OPD 3 · Dr. Nirmal Kolte (Cardio)', status: 'open', currentToken: 'CRD-011', queueCount: 3, avgMins: 9 },
    ],
  },
  {
    id: 'hosp-2',
    name: 'KIMS Manavata Hospital',
    category: 'hospital',
    address: 'Mumbai–Agra Road, Renuka Nagar, near Mumbai Naka, Nashik 422001',
    description:
      'A large NABH-accredited multi-speciality hospital in the Mumbai Naka/Renuka Nagar area, offering care across around 30 specialties and tertiary-care services.',
    facilities:
      '325 beds, critical-care beds, OPD units, modular operation theatres, endoscopy suites, cath lab, dialysis, mother-and-child care, labour rooms, NICU, PICU, emergency room and ambulance services.',
    distanceKm: 1.8,
    lat: 19.9859,
    lng: 73.7819,
    crowdLevel: 'High',
    avgServiceMins: 7,
    walkInQuotaPct: 70,
    departments: [
      { id: 'km-surg', name: 'General, Laparoscopic & Robotic Surgery — Dr. Pramod Premchand Shinde', prefix: 'SRG', avgMins: 8 },
      { id: 'km-med', name: 'Internal Medicine & Critical Care — Dr. Yatindra Kailashnath Dube', prefix: 'MED', avgMins: 6 },
      { id: 'km-gast', name: 'Gastroenterology — Dr. Tushar Hiralal Sankalecha', prefix: 'GAS', avgMins: 8 },
      { id: 'km-ctvs', name: 'Cardiothoracic & Vascular Surgery — Dr. Nitin Prakash Kochar', prefix: 'CTV', avgMins: 10 },
      { id: 'km-neph', name: 'Nephrology & Renal Transplant — Dr. Mohan Puna Patel', prefix: 'NEP', avgMins: 9 },
    ],
    counters: [
      { id: 'KM1', name: 'OPD 1 · Dr. Pramod Shinde (Surg)', status: 'open', currentToken: 'SRG-021', queueCount: 6, avgMins: 8 },
      { id: 'KM2', name: 'OPD 2 · Dr. Yatindra Dube (Med)', status: 'open', currentToken: 'MED-034', queueCount: 5, avgMins: 6 },
      { id: 'KM3', name: 'OPD 3 · Dr. Tushar Sankalecha (Gastro)', status: 'open', currentToken: 'GAS-012', queueCount: 3, avgMins: 8 },
    ],
  },
  {
    id: 'hosp-3',
    name: 'Ashoka Medicover Hospital',
    category: 'hospital',
    address: 'Shree Sant Savata Mali Marg, Parab Nagar, Nashik 422006',
    description:
      'A multi-speciality hospital in Parab Nagar, Nashik, formed through the Ashoka–Medicover collaboration. It provides advanced medical, surgical, maternity and critical-care services.',
    facilities:
      '350 beds, 70-bed ICU, advanced operation theatres, 24×7 emergency, pharmacy, ambulance, MRI, CT scan, cath lab, radiology, pathology, NICU, maternity services and robotic joint-replacement facilities.',
    distanceKm: 4.2,
    lat: 19.9698,
    lng: 73.7995,
    crowdLevel: 'Medium',
    avgServiceMins: 7,
    walkInQuotaPct: 70,
    departments: [
      { id: 'am-card', name: 'Cardiology — Dr. Sudhir Suryakant Shetkar', prefix: 'CRD', avgMins: 8 },
      { id: 'am-ortho', name: 'Orthopaedics — Dr. Sagar Kakatkar', prefix: 'ORT', avgMins: 7 },
      { id: 'am-gast', name: 'Medical Gastroenterology — Dr. Sandeep Pitambar Patil', prefix: 'GAS', avgMins: 8 },
      { id: 'am-cc', name: 'Critical Care — Dr. Bhavik Shah', prefix: 'CCR', avgMins: 9 },
      { id: 'am-paed', name: 'Paediatric Surgery — Dr. Babulal Agrawal', prefix: 'PED', avgMins: 7 },
    ],
    counters: [
      { id: 'AM1', name: 'OPD 1 · Dr. Sudhir Shetkar (Cardio)', status: 'open', currentToken: 'CRD-019', queueCount: 4, avgMins: 8 },
      { id: 'AM2', name: 'OPD 2 · Dr. Sagar Kakatkar (Ortho)', status: 'open', currentToken: 'ORT-016', queueCount: 3, avgMins: 7 },
      { id: 'AM3', name: 'OPD 3 · Dr. Sandeep Patil (Gastro)', status: 'open', currentToken: 'GAS-008', queueCount: 2, avgMins: 8 },
    ],
  },
  {
    id: 'hosp-4',
    name: 'Sahyadri Superspeciality Hospital',
    category: 'hospital',
    address: 'Mumbai–Agra Road, near Dwarka Circle, Wadala Road, Nashik 422011',
    description:
      'A tertiary and super-speciality hospital near Dwarka Circle, serving Nashik and nearby districts with advanced cardiac, surgical and critical-care services.',
    facilities:
      '204 beds, 54-bed ICU, OPD complex, two cath labs, robotic knee-replacement facility, cardiac services, emergency care, advanced diagnostics and ambulance support.',
    distanceKm: 2.3,
    lat: 19.9912,
    lng: 73.7998,
    crowdLevel: 'High',
    avgServiceMins: 7,
    walkInQuotaPct: 70,
    departments: [
      { id: 'sy-card1', name: 'Interventional Cardiology — Dr. Ashutosh Sahu', prefix: 'CRD', avgMins: 9 },
      { id: 'sy-ortho', name: 'Orthopaedics & Joint Replacement — Dr. Prakash Patil', prefix: 'ORT', avgMins: 7 },
      { id: 'sy-neuro', name: 'Neurology — Dr. Shripal Shah', prefix: 'NRG', avgMins: 8 },
      { id: 'sy-card2', name: 'Cardiology — Dr. Prashant Pawar', prefix: 'CR2', avgMins: 8 },
      { id: 'sy-pulm', name: 'Pulmonology / Chest Medicine — Dr. Bharat Ravindra Trivedi', prefix: 'PLM', avgMins: 7 },
    ],
    counters: [
      { id: 'SY1', name: 'OPD 1 · Dr. Ashutosh Sahu (Cardio)', status: 'open', currentToken: 'CRD-027', queueCount: 6, avgMins: 9 },
      { id: 'SY2', name: 'OPD 2 · Dr. Prakash Patil (Ortho)', status: 'open', currentToken: 'ORT-018', queueCount: 4, avgMins: 7 },
      { id: 'SY3', name: 'OPD 3 · Dr. Shripal Shah (Neuro)', status: 'open', currentToken: 'NRG-013', queueCount: 3, avgMins: 8 },
    ],
  },
  {
    id: 'hosp-5',
    name: 'SRV Hospitals Nashik',
    category: 'hospital',
    address: 'Plot No. 13–14 / 199, Tilak Road, Shalimar, Nashik 422001',
    description:
      'A multi-speciality tertiary-care hospital in the Shalimar/Tilak Road area, providing specialist consultations, inpatient treatment and advanced medical procedures.',
    facilities:
      '100+ beds, 19-bedded ICU and SICU, 24×7 emergency and pharmacy, dialysis, operation-theatre complex, cath lab, CT scan, pathology and diagnostic services.',
    distanceKm: 0.9,
    lat: 19.9977,
    lng: 73.7885,
    crowdLevel: 'Medium',
    avgServiceMins: 6,
    walkInQuotaPct: 70,
    departments: [
      { id: 'sr-card', name: 'Cardiology / Cardiac Sciences — Dr. Chetan Jain', prefix: 'CRD', avgMins: 8 },
      { id: 'sr-ortho1', name: 'Orthopaedics — Dr. Gaurav Gujarathi', prefix: 'ORT', avgMins: 6 },
      { id: 'sr-neuro', name: 'Neuro Spine / Neurosurgery — Dr. Harshal Chaudhari', prefix: 'NSG', avgMins: 9 },
      { id: 'sr-ortho2', name: 'Orthopaedics — Dr. Rakesh Gosavi', prefix: 'OR2', avgMins: 6 },
      { id: 'sr-uro', name: 'Urology — Dr. Amey Patil', prefix: 'URO', avgMins: 7 },
    ],
    counters: [
      { id: 'SR1', name: 'OPD 1 · Dr. Chetan Jain (Cardio)', status: 'open', currentToken: 'CRD-008', queueCount: 3, avgMins: 8 },
      { id: 'SR2', name: 'OPD 2 · Dr. Gaurav Gujarathi (Ortho)', status: 'open', currentToken: 'ORT-012', queueCount: 4, avgMins: 6 },
      { id: 'SR3', name: 'OPD 3 · Dr. Amey Patil (Urology)', status: 'open', currentToken: 'URO-006', queueCount: 2, avgMins: 7 },
    ],
  },
  {
    id: 'hosp-6',
    name: 'Vijan Hospital & Research Centre',
    category: 'hospital',
    address: 'Dr. Vijan Hospital Marg, College Road, Nashik 422005',
    description:
      'A long-established multi-speciality hospital on College Road, known for cardiac and critical-care services and a range of super-speciality consultations and treatments.',
    facilities:
      'Cardiac care, intensive care, emergency services, cardiology and cardiac surgery support, diagnostic services, specialist OPD, inpatient care and surgical services.',
    distanceKm: 2.0,
    lat: 20.0056,
    lng: 73.7646,
    crowdLevel: 'Medium',
    avgServiceMins: 7,
    walkInQuotaPct: 70,
    departments: [
      { id: 'vj-card1', name: 'Cardiology — Dr. Vinod Vijan', prefix: 'CRD', avgMins: 8 },
      { id: 'vj-card2', name: 'Cardiology — Dr. Vikrant Vijan', prefix: 'CR2', avgMins: 7 },
      { id: 'vj-oph', name: 'Ophthalmology — Dr. Srishti Vijan', prefix: 'OPH', avgMins: 6 },
      { id: 'vj-ctvs1', name: 'Cardiothoracic & Vascular Surgery — Dr. Nitin Kochar', prefix: 'CTV', avgMins: 9 },
      { id: 'vj-ctvs2', name: 'Cardiothoracic & Vascular Surgery — Dr. Pranav Mali', prefix: 'CV2', avgMins: 9 },
    ],
    counters: [
      { id: 'VJ1', name: 'OPD 1 · Dr. Vinod Vijan (Cardio)', status: 'open', currentToken: 'CRD-022', queueCount: 5, avgMins: 8 },
      { id: 'VJ2', name: 'OPD 2 · Dr. Vikrant Vijan (Cardio)', status: 'open', currentToken: 'CR2-015', queueCount: 3, avgMins: 7 },
      { id: 'VJ3', name: 'OPD 3 · Dr. Srishti Vijan (Eye)', status: 'open', currentToken: 'OPH-010', queueCount: 2, avgMins: 6 },
    ],
  },
  {
    id: 'hosp-7',
    name: 'UMC Hospitals Nashik',
    category: 'hospital',
    address: 'Plot No. 2, Survey No. 905/1/2/3A, Pathardi Phata, Mumbai–Agra Road, Nashik 422009',
    description:
      'A modern multi-speciality hospital at Pathardi Phata, offering care across more than 30 specialties with an emphasis on integrated diagnostics and specialist treatment.',
    facilities:
      '24×7 emergency, critical care, cardiac sciences, accident and emergency services, general and laparoscopic surgery, gastroenterology, nephrology, neurosciences, orthopaedics, paediatrics, urology and diagnostic services.',
    distanceKm: 5.4,
    lat: 19.9562,
    lng: 73.7681,
    crowdLevel: 'Low',
    avgServiceMins: 6,
    walkInQuotaPct: 70,
    departments: [
      { id: 'um-phy', name: 'Physiotherapy — Dr. Abdul Rehman', prefix: 'PHY', avgMins: 7 },
      { id: 'um-surg', name: 'General, GI & Hepatobiliary Surgery — Dr. Abhijeet Kharche', prefix: 'SRG', avgMins: 8 },
      { id: 'um-neph', name: 'Nephrology — Dr. Abhijeet More', prefix: 'NEP', avgMins: 8 },
      { id: 'um-cc1', name: 'Critical Care Medicine — Dr. Amol Kholamkar', prefix: 'CCR', avgMins: 9 },
      { id: 'um-cc2', name: 'Critical Care Medicine — Dr. Ankush Deshmukh', prefix: 'CC2', avgMins: 9 },
    ],
    counters: [
      { id: 'UM1', name: 'OPD 1 · Dr. Abdul Rehman (Physio)', status: 'open', currentToken: 'PHY-004', queueCount: 2, avgMins: 7 },
      { id: 'UM2', name: 'OPD 2 · Dr. Abhijeet Kharche (GI)', status: 'open', currentToken: 'SRG-007', queueCount: 2, avgMins: 8 },
      { id: 'UM3', name: 'OPD 3 · Dr. Abhijeet More (Nephro)', status: 'open', currentToken: 'NEP-005', queueCount: 1, avgMins: 8 },
    ],
  },
  {
    id: 'hosp-8',
    name: 'Shree Saibaba Heart Institute & Multispeciality Hospital',
    category: 'hospital',
    address: 'Opposite Wani House, Mumbai Naka, Mirajkar Nagar, Dr. Homi Bhabha Nagar, Nashik 422001',
    description:
      'A cardiac-care-focused multi-speciality hospital near Mumbai Naka, with heart-related services and additional medical, neurological and surgical specialities.',
    facilities:
      'Cardiac consultation and treatment, heart diagnostics, ICU/critical care, emergency services, neurology, neurosurgery, orthopaedics, urology, ophthalmology and surgical care.',
    distanceKm: 1.9,
    lat: 19.9882,
    lng: 73.7842,
    crowdLevel: 'Medium',
    avgServiceMins: 7,
    walkInQuotaPct: 70,
    departments: [
      { id: 'sb-rad', name: 'Radiology — Dr. Pallavi Aniruddha Dharmadhikari', prefix: 'RAD', avgMins: 6 },
      { id: 'sb-card', name: 'Interventional Cardiology — Dr. Aniruddha Vilas Dharmadhikari', prefix: 'CRD', avgMins: 9 },
      { id: 'sb-nsg', name: 'Neurosurgery & Neuro-Spine — Dr. Sumeet Ramdas Hire', prefix: 'NSG', avgMins: 9 },
      { id: 'sb-ent', name: 'Head & Neck Oncosurgery / ENT — Dr. Adhvaryu Vijay Kuthe', prefix: 'ENT', avgMins: 7 },
      { id: 'sb-med', name: 'General Medicine — Dr. Kirti Hire', prefix: 'MED', avgMins: 5 },
    ],
    counters: [
      { id: 'SB1', name: 'OPD 1 · Dr. Aniruddha Dharmadhikari', status: 'open', currentToken: 'CRD-017', queueCount: 4, avgMins: 9 },
      { id: 'SB2', name: 'OPD 2 · Dr. Sumeet Hire (Neuro)', status: 'open', currentToken: 'NSG-009', queueCount: 3, avgMins: 9 },
      { id: 'SB3', name: 'OPD 3 · Dr. Kirti Hire (Med)', status: 'open', currentToken: 'MED-021', queueCount: 2, avgMins: 5 },
    ],
  },
  {
    id: 'hosp-9',
    name: 'Six Sigma Medicare',
    category: 'hospital',
    address: "Satguru's Building, opposite Water Tank, Mahatma Nagar, Nashik 422007",
    description:
      'A super-speciality and multi-speciality hospital in the Mahatma Nagar area, providing specialist consultations, medical and surgical treatment and emergency support.',
    facilities:
      '24×7 emergency support, specialist OPD, inpatient care, surgical services, cardiac and vascular surgery-related care, urology, nephrology and diagnostic services.',
    distanceKm: 2.8,
    lat: 19.9958,
    lng: 73.7589,
    crowdLevel: 'Low',
    avgServiceMins: 7,
    walkInQuotaPct: 70,
    departments: [
      { id: 'ss-neph', name: 'Nephrology — Dr. Mohan Patel', prefix: 'NEP', avgMins: 8 },
      { id: 'ss-gast', name: 'Gastroenterology — Dr. Tushar Sanklecha', prefix: 'GAS', avgMins: 8 },
      { id: 'ss-anes1', name: 'Anaesthesiology — Dr. Rashmi Kochar', prefix: 'ANS', avgMins: 6 },
      { id: 'ss-anes2', name: 'Cardiac Anaesthesia — Dr. Omkar Tipre', prefix: 'CAN', avgMins: 7 },
      { id: 'ss-plas', name: 'Plastic Surgery — Dr. Rajendra Dhondge', prefix: 'PLS', avgMins: 8 },
    ],
    counters: [
      { id: 'SS1', name: 'OPD 1 · Dr. Mohan Patel (Nephro)', status: 'open', currentToken: 'NEP-011', queueCount: 2, avgMins: 8 },
      { id: 'SS2', name: 'OPD 2 · Dr. Tushar Sanklecha (Gastro)', status: 'open', currentToken: 'GAS-007', queueCount: 2, avgMins: 8 },
      { id: 'SS3', name: 'OPD 3 · Dr. Rajendra Dhondge (Plastic)', status: 'paused', currentToken: 'PLS-003', queueCount: 1, avgMins: 8 },
    ],
  },
  {
    id: 'hosp-10',
    name: 'Dr. Vasantrao Pawar Medical College Hospital & Research Centre',
    category: 'hospital',
    address: 'Agra–Mumbai Road, Vasantdadanagar, Adgaon, Nashik 422003',
    description:
      'A teaching hospital and research centre attached to a medical college in Adgaon. It provides medical services to urban, rural and nearby regional communities while supporting undergraduate and postgraduate medical education.',
    facilities:
      'Teaching-hospital OPDs, inpatient wards, emergency services, medical and surgical departments, operation theatres, laboratory and diagnostic services, specialist consultations and medical education/research facilities.',
    distanceKm: 6.1,
    lat: 20.0258,
    lng: 73.8412,
    crowdLevel: 'High',
    avgServiceMins: 5,
    walkInQuotaPct: 75,
    departments: [
      { id: 'vp-admin', name: 'Medical Administration — Dr. Bhamre Sudhir Dnyandeo', prefix: 'ADM', avgMins: 5 },
      { id: 'vp-anat1', name: 'General OPD / Anatomy — Dr. Dakhane Prafulla Sahebrao', prefix: 'OPD', avgMins: 5 },
      { id: 'vp-anat2', name: 'General OPD — Dr. Shinde Santosh Vaman', prefix: 'OP2', avgMins: 5 },
      { id: 'vp-anat3', name: 'General OPD — Dr. Rajale Manisha Bhausaheb', prefix: 'OP3', avgMins: 5 },
    ],
    counters: [
      { id: 'VP1', name: 'Counter 1 · General OPD A', status: 'open', currentToken: 'OPD-042', queueCount: 9, avgMins: 5 },
      { id: 'VP2', name: 'Counter 2 · General OPD B', status: 'open', currentToken: 'OP2-031', queueCount: 6, avgMins: 5 },
      { id: 'VP3', name: 'Counter 3 · Admin / Priority', status: 'open', currentToken: 'ADM-012', queueCount: 3, avgMins: 5 },
    ],
  },

  // ───────── BANKS (NASHIK — 10 REAL BRANCHES) ─────────
  {
    id: 'bank-1',
    name: 'State Bank of India (SBI) — Treasury Branch',
    category: 'bank',
    address: 'Treasury Branch, Collector Compound, Old Agra Road, near CBS Bus Stop, Nashik 422002',
    description:
      'A major public-sector bank providing personal, business, agricultural and government banking services through branches and digital channels.',
    facilities:
      'Savings and current accounts, deposits, loans, ATM/debit cards, internet and mobile banking, NEFT, RTGS, IMPS, lockers (branch-dependent), government banking services.',
    contact: '1800 1234 / 1800 2100',
    distanceKm: 0.7,
    lat: 19.9998,
    lng: 73.7854,
    crowdLevel: 'High',
    avgServiceMins: 5,
    walkInQuotaPct: 70,
    departments: [
      { id: 'sbi-cash', name: 'Cash Deposit & Withdrawal', prefix: 'BNK', avgMins: 4 },
      { id: 'sbi-kyc', name: 'KYC & Account Update', prefix: 'KYC', avgMins: 7 },
      { id: 'sbi-gov', name: 'Government Banking & Loans', prefix: 'GOV', avgMins: 9 },
    ],
    counters: [
      { id: 'B1', name: 'Teller 1 · Cash Desk', status: 'open', currentToken: 'BNK-041', queueCount: 7, avgMins: 4 },
      { id: 'B2', name: 'Teller 2 · KYC / Account', status: 'open', currentToken: 'KYC-019', queueCount: 4, avgMins: 7 },
      { id: 'B3', name: 'Branch Manager / Loans', status: 'open', currentToken: 'GOV-008', queueCount: 2, avgMins: 9 },
    ],
  },
  {
    id: 'bank-2',
    name: 'Bank of Maharashtra — Shalimar',
    category: 'bank',
    address: 'Janmangal, 2nd Floor, opposite Nehru Garden, Tilak Road, Shalimar, Nashik 422001',
    description:
      'A public-sector bank headquartered in Pune, offering retail, MSME, agricultural and corporate banking services.',
    facilities:
      'Savings/current accounts, term deposits, home/personal/vehicle/agriculture loans, ATM, debit cards, mobile and internet banking, NEFT, RTGS, IMPS, lockers (branch-dependent), government schemes.',
    contact: '1800 233 4526',
    distanceKm: 0.8,
    lat: 19.9986,
    lng: 73.7894,
    crowdLevel: 'Medium',
    avgServiceMins: 6,
    walkInQuotaPct: 70,
    departments: [
      { id: 'bom-cash', name: 'Cash & Term Deposits', prefix: 'BOM', avgMins: 5 },
      { id: 'bom-loan', name: 'Retail, Agri & MSME Loans', prefix: 'LON', avgMins: 9 },
      { id: 'bom-gov', name: 'Government Schemes Desk', prefix: 'SCH', avgMins: 7 },
    ],
    counters: [
      { id: 'BM1', name: 'Counter 1 · Cash Desk', status: 'open', currentToken: 'BOM-028', queueCount: 4, avgMins: 5 },
      { id: 'BM2', name: 'Counter 2 · Loans & MSME', status: 'open', currentToken: 'LON-011', queueCount: 3, avgMins: 9 },
    ],
  },
  {
    id: 'bank-3',
    name: 'HDFC Bank — College Link Road',
    category: 'bank',
    address: '3, Vastushree, College Link Road, Thattenagar, Nashik 422005',
    description:
      'A private-sector bank offering retail and business banking, lending, payments, investment and digital banking services.',
    facilities:
      'Savings/current accounts, fixed deposits, personal/home/vehicle loans, business banking, cards, ATM, net banking, mobile banking, UPI, NEFT, RTGS, lockers (branch-dependent).',
    contact: '9890603333 / 1800 1600',
    distanceKm: 2.1,
    lat: 20.0049,
    lng: 73.7689,
    crowdLevel: 'Medium',
    avgServiceMins: 5,
    walkInQuotaPct: 60,
    departments: [
      { id: 'hd-cash', name: 'Teller & Cash Services', prefix: 'HDF', avgMins: 4 },
      { id: 'hd-fd', name: 'Fixed Deposits & Accounts', prefix: 'ACC', avgMins: 7 },
      { id: 'hd-loan', name: 'Business & Personal Loans', prefix: 'LON', avgMins: 9 },
    ],
    counters: [
      { id: 'HD1', name: 'Teller 1 · Cash & UPI', status: 'open', currentToken: 'HDF-018', queueCount: 4, avgMins: 4 },
      { id: 'HD2', name: 'Desk 2 · Accounts & FD', status: 'open', currentToken: 'ACC-009', queueCount: 2, avgMins: 7 },
    ],
  },
  {
    id: 'bank-4',
    name: 'ICICI Bank — Sharanpur Road',
    category: 'bank',
    address: 'G18/19, Utility Centre, Sharanpur Road, opposite Rajiv Gandhi Bhavan (NMC), Nashik 422002',
    description:
      'A private-sector bank providing personal, business and corporate banking, lending, cards, payments and investment-related services.',
    facilities:
      'Savings/current accounts, loans, fixed deposits, ATM, locker facility (branch-dependent), demat services, gold loans, RTGS, NEFT, cards, mobile and internet banking.',
    contact: '1800 1080',
    distanceKm: 1.4,
    lat: 20.0024,
    lng: 73.7768,
    crowdLevel: 'Medium',
    avgServiceMins: 5,
    walkInQuotaPct: 60,
    departments: [
      { id: 'ic-cash', name: 'Cash, RTGS & NEFT', prefix: 'ICI', avgMins: 4 },
      { id: 'ic-gold', name: 'Gold Loans & Demat', prefix: 'GLD', avgMins: 8 },
      { id: 'ic-acc', name: 'Savings / Current Accounts', prefix: 'ACC', avgMins: 7 },
    ],
    counters: [
      { id: 'IC1', name: 'Teller 1 · Cash / RTGS', status: 'open', currentToken: 'ICI-032', queueCount: 3, avgMins: 4 },
      { id: 'IC2', name: 'Desk 2 · Demat & Gold Loan', status: 'open', currentToken: 'GLD-007', queueCount: 2, avgMins: 8 },
    ],
  },
  {
    id: 'bank-5',
    name: 'Axis Bank — Trimbak Naka',
    category: 'bank',
    address: 'Mazda Towers, Tryambaknaka, CTS No. 620/9, GPO Road, Trimbak Naka, Nashik 422001',
    description:
      'A private-sector bank offering retail, SME and corporate banking, lending, payments, investment and wealth-related services.',
    facilities:
      'Savings/current accounts, deposits, personal/home/business loans, cards, ATM, digital banking, NEFT, RTGS, forex, lockers and demat services (branch-dependent).',
    contact: '1800 103 5577 / 1860 419 5555',
    distanceKm: 1.1,
    lat: 19.9972,
    lng: 73.7815,
    crowdLevel: 'Low',
    avgServiceMins: 6,
    walkInQuotaPct: 65,
    departments: [
      { id: 'ax-cash', name: 'Cash & Digital Banking', prefix: 'AXS', avgMins: 4 },
      { id: 'ax-fx', name: 'Forex & Wealth Desk', prefix: 'FRX', avgMins: 8 },
      { id: 'ax-loan', name: 'SME & Home Loans', prefix: 'LON', avgMins: 9 },
    ],
    counters: [
      { id: 'AX1', name: 'Teller 1 · Cash Desk', status: 'open', currentToken: 'AXS-014', queueCount: 2, avgMins: 4 },
      { id: 'AX2', name: 'Desk 2 · Forex & Loans', status: 'open', currentToken: 'FRX-005', queueCount: 1, avgMins: 8 },
    ],
  },
  {
    id: 'bank-6',
    name: 'Canara Bank — Ashok Stambh',
    category: 'bank',
    address: 'Jadhav Sankul, Plot No. 35, near Circle Cinema, Old Agra Road, Ashok Stambh, Nashik 422002',
    description:
      'A public-sector bank offering retail, agriculture, MSME and corporate banking products and services.',
    facilities:
      'Savings/current accounts, deposits, agriculture and business loans, home/vehicle/personal loans, ATM, cards, mobile and internet banking, NEFT, RTGS, IMPS, lockers (branch-dependent).',
    contact: '0253 2573071',
    distanceKm: 1.2,
    lat: 20.0046,
    lng: 73.7867,
    crowdLevel: 'Medium',
    avgServiceMins: 6,
    walkInQuotaPct: 70,
    departments: [
      { id: 'cn-cash', name: 'Cash & Deposits', prefix: 'CNR', avgMins: 5 },
      { id: 'cn-agri', name: 'Agriculture & MSME Loans', prefix: 'AGR', avgMins: 9 },
      { id: 'cn-kyc', name: 'KYC & Cards Desk', prefix: 'KYC', avgMins: 7 },
    ],
    counters: [
      { id: 'CN1', name: 'Teller 1 · Cash Desk', status: 'open', currentToken: 'CNR-021', queueCount: 4, avgMins: 5 },
      { id: 'CN2', name: 'Desk 2 · Agri & KYC', status: 'open', currentToken: 'AGR-008', queueCount: 2, avgMins: 8 },
    ],
  },
  {
    id: 'bank-7',
    name: 'Union Bank of India — New Pandit Colony',
    category: 'bank',
    address: 'First Floor, The Capital Building, Lane No. 4, New Pandit Colony, Sharanpur Road, Nashik 422002',
    description:
      'A public-sector bank providing personal, agriculture, MSME and corporate banking services through branches and digital channels.',
    facilities:
      'Savings/current accounts, deposits, retail and agriculture loans, MSME loans, debit cards, ATM, mobile and internet banking, NEFT, RTGS, IMPS, bill payments.',
    contact: '1800 208 2244 / 1800 22 2244',
    distanceKm: 1.7,
    lat: 20.0029,
    lng: 73.7722,
    crowdLevel: 'Low',
    avgServiceMins: 6,
    walkInQuotaPct: 70,
    departments: [
      { id: 'ub-cash', name: 'Cash & Bill Payments', prefix: 'UBI', avgMins: 5 },
      { id: 'ub-loan', name: 'Retail & MSME Loans', prefix: 'LON', avgMins: 9 },
      { id: 'ub-acc', name: 'Accounts & Debit Cards', prefix: 'ACC', avgMins: 7 },
    ],
    counters: [
      { id: 'UB1', name: 'Teller 1 · Cash Desk', status: 'open', currentToken: 'UBI-012', queueCount: 2, avgMins: 5 },
      { id: 'UB2', name: 'Desk 2 · Accounts / Loans', status: 'open', currentToken: 'LON-006', queueCount: 2, avgMins: 8 },
    ],
  },
  {
    id: 'bank-8',
    name: 'Punjab National Bank (PNB) — Sharanpur Road',
    category: 'bank',
    address: '1366, Sharanpur Road, Nashik 422005',
    description:
      'A public-sector bank offering personal, agriculture, MSME and corporate banking, with digital and branch-based services.',
    facilities:
      'Savings/current accounts, fixed deposits, loans, agriculture finance, MSME banking, cards, ATM, lockers (branch-dependent), mobile and internet banking, NEFT, RTGS, IMPS.',
    contact: '1800 1800 / 1800 2021',
    distanceKm: 1.9,
    lat: 20.0014,
    lng: 73.7675,
    crowdLevel: 'Medium',
    avgServiceMins: 6,
    walkInQuotaPct: 70,
    departments: [
      { id: 'pn-cash', name: 'Cash & Fixed Deposits', prefix: 'PNB', avgMins: 5 },
      { id: 'pn-agri', name: 'Agriculture Finance & MSME', prefix: 'AGR', avgMins: 9 },
      { id: 'pn-kyc', name: 'KYC & Locker Services', prefix: 'KYC', avgMins: 7 },
    ],
    counters: [
      { id: 'PN1', name: 'Teller 1 · Cash & FD', status: 'open', currentToken: 'PNB-019', queueCount: 4, avgMins: 5 },
      { id: 'PN2', name: 'Desk 2 · MSME & KYC', status: 'open', currentToken: 'KYC-007', queueCount: 2, avgMins: 7 },
    ],
  },
  {
    id: 'bank-9',
    name: 'Bank of Baroda — Nasik City Branch',
    category: 'bank',
    address: 'Nasik City Branch, Tilak Road, Shalimar, Nashik 422001',
    description:
      'A public-sector bank providing personal, business, agriculture, MSME and corporate banking products and services.',
    facilities:
      'Savings/current accounts, deposits, personal/home/vehicle/agriculture loans, MSME services, cards, ATM, mobile and internet banking, NEFT, RTGS, lockers (branch-dependent), government schemes.',
    contact: '1800 5700 / 1800 5000',
    distanceKm: 0.9,
    lat: 19.9991,
    lng: 73.7908,
    crowdLevel: 'Medium',
    avgServiceMins: 6,
    walkInQuotaPct: 70,
    departments: [
      { id: 'bb-cash', name: 'Cash & Deposits', prefix: 'BOB', avgMins: 5 },
      { id: 'bb-loan', name: 'Personal, Home & Agri Loans', prefix: 'LON', avgMins: 8 },
      { id: 'bb-gov', name: 'Government Schemes Desk', prefix: 'GOV', avgMins: 7 },
    ],
    counters: [
      { id: 'BB1', name: 'Teller 1 · Cash Desk', status: 'open', currentToken: 'BOB-025', queueCount: 4, avgMins: 5 },
      { id: 'BB2', name: 'Desk 2 · Loans & Schemes', status: 'open', currentToken: 'LON-010', queueCount: 3, avgMins: 8 },
    ],
  },
  {
    id: 'bank-10',
    name: 'IDBI Bank — M.G. Road',
    category: 'bank',
    address: 'M.H. No. 430/C/1, Sathye Bagh, M.G. Road, Nashik 422001',
    description:
      'A private-sector bank providing retail, SME and corporate banking, deposits, loans, payments and digital banking services.',
    facilities:
      'Savings/current accounts, fixed deposits, personal/home/vehicle loans, business banking, cards, ATM, mobile and internet banking, NEFT, RTGS, lockers (branch-dependent).',
    contact: '1800 209 4324 / 1800 22 1070',
    distanceKm: 1.0,
    lat: 20.0012,
    lng: 73.7848,
    crowdLevel: 'Low',
    avgServiceMins: 5,
    walkInQuotaPct: 65,
    departments: [
      { id: 'id-cash', name: 'Cash & Payments Desk', prefix: 'IDB', avgMins: 4 },
      { id: 'id-fd', name: 'Fixed Deposits & Accounts', prefix: 'DEP', avgMins: 6 },
      { id: 'id-loan', name: 'Retail & SME Loans', prefix: 'LON', avgMins: 9 },
    ],
    counters: [
      { id: 'ID1', name: 'Teller 1 · Cash Desk', status: 'open', currentToken: 'IDB-015', queueCount: 2, avgMins: 4 },
      { id: 'ID2', name: 'Desk 2 · FD & Loans', status: 'open', currentToken: 'DEP-006', queueCount: 1, avgMins: 7 },
    ],
  },

  // ───────── RATION & GOVT (NASHIK) ─────────
  {
    id: 'ration-1',
    name: 'Janata Ration Distribution Kendra',
    category: 'ration',
    address: 'Panchavati Bazaar Road, Ward 14, Nashik 422003',
    distanceKm: 1.6,
    lat: 20.0085,
    lng: 73.7965,
    crowdLevel: 'High',
    avgServiceMins: 4,
    walkInQuotaPct: 80,
    departments: [
      { id: 'grain', name: 'Monthly Grain Distribution', prefix: 'RSN', avgMins: 4 },
      { id: 'ekyc', name: 'Ration Card e-KYC', prefix: 'RKY', avgMins: 6 },
    ],
    counters: [
      { id: 'R1', name: 'Window 1 (e-POS)', status: 'open', currentToken: 'RSN-082', queueCount: 8, avgMins: 4 },
      { id: 'R2', name: 'Window 2 (Priority)', status: 'open', currentToken: 'RSN-079', queueCount: 3, avgMins: 3.5 },
    ],
  },
  {
    id: 'govt-1',
    name: 'Regional Transport Office (RTO) Nashik',
    category: 'govt',
    address: 'Peth Road, Panchavati, Nashik 422003',
    distanceKm: 3.8,
    lat: 20.0221,
    lng: 73.7902,
    crowdLevel: 'Low',
    avgServiceMins: 7,
    walkInQuotaPct: 70,
    departments: [
      { id: 'dl', name: 'Driving License Renewal', prefix: 'RTO', avgMins: 7 },
      { id: 'doc', name: 'Document Verification', prefix: 'DOC', avgMins: 6 },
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
    tokenNumber: 'ORT-015',
    centreId: 'hosp-1',
    centreName: 'Apollo Hospitals Nashik',
    department: 'Orthopaedics — Dr. Anil Pradeep Jadhav',
    counterId: 'AP1',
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
    tokenNumber: 'SRG-010',
    centreId: 'hosp-1',
    centreName: 'Apollo Hospitals Nashik',
    department: 'General Surgery — Dr. Prashant Patil',
    counterId: 'AP2',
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
    tokenNumber: 'CRD-012',
    centreId: 'hosp-1',
    centreName: 'Apollo Hospitals Nashik',
    department: 'Cardiology — Dr. Nirmal Kolte',
    counterId: 'AP3',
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
    centreName: 'State Bank of India (SBI) — Treasury Branch',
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
  modelAccuracy: '80.0%',
  avgErrorMins: '±4.5m',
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
