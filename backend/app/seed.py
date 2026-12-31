from copy import deepcopy
import json

SEED_CENTRES = json.loads(r'''[
  {
    "id": "hosp-1",
    "name": "Apollo Hospitals Nashik",
    "category": "hospital",
    "address": "Plot No. 1, Swaminarayan Nagar, New Adgaon Naka, Panchavati, Nashik 422003",
    "distanceKm": 3.1,
    "lat": 20.0148,
    "lng": 73.8169,
    "crowdLevel": "Low",
    "avgServiceMins": 6,
    "walkInQuotaPct": 70,
    "departments": [
      {
        "id": "ap-ortho",
        "name": "Orthopaedics \u2014 Dr. Anil Pradeep Jadhav",
        "prefix": "ORT",
        "avgMins": 7,
        "available": true
      },
      {
        "id": "ap-surg",
        "name": "General Surgery \u2014 Dr. Prashant Patil",
        "prefix": "SRG",
        "avgMins": 8,
        "available": true
      },
      {
        "id": "ap-rad",
        "name": "Radiology \u2014 Dr. Harshal Suresh Dhongade",
        "prefix": "RAD",
        "avgMins": 6,
        "available": true
      },
      {
        "id": "ap-card",
        "name": "Cardiology \u2014 Dr. Nirmal Kolte",
        "prefix": "CRD",
        "avgMins": 9,
        "available": true
      },
      {
        "id": "ap-neph",
        "name": "Nephrology \u2014 Dr. Mohan Patel",
        "prefix": "NEP",
        "avgMins": 8,
        "available": true
      }
    ],
    "counters": [
      {
        "id": "AP1",
        "name": "OPD 1 \u00b7 Dr. Anil Jadhav (Ortho)",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 7
      },
      {
        "id": "AP2",
        "name": "OPD 2 \u00b7 Dr. Prashant Patil (Surg)",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 8
      },
      {
        "id": "AP3",
        "name": "OPD 3 \u00b7 Dr. Nirmal Kolte (Cardio)",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 9
      }
    ]
  },
  {
    "id": "hosp-2",
    "name": "KIMS Manavata Hospital",
    "category": "hospital",
    "address": "Mumbai\u2013Agra Road, Renuka Nagar, near Mumbai Naka, Nashik 422001",
    "distanceKm": 1.8,
    "lat": 19.9859,
    "lng": 73.7819,
    "crowdLevel": "Low",
    "avgServiceMins": 7,
    "walkInQuotaPct": 70,
    "departments": [
      {
        "id": "km-surg",
        "name": "General, Laparoscopic & Robotic Surgery \u2014 Dr. Pramod Premchand Shinde",
        "prefix": "SRG",
        "avgMins": 8,
        "available": true
      },
      {
        "id": "km-med",
        "name": "Internal Medicine & Critical Care \u2014 Dr. Yatindra Kailashnath Dube",
        "prefix": "MED",
        "avgMins": 6,
        "available": true
      },
      {
        "id": "km-gast",
        "name": "Gastroenterology \u2014 Dr. Tushar Hiralal Sankalecha",
        "prefix": "GAS",
        "avgMins": 8,
        "available": true
      },
      {
        "id": "km-ctvs",
        "name": "Cardiothoracic & Vascular Surgery \u2014 Dr. Nitin Prakash Kochar",
        "prefix": "CTV",
        "avgMins": 10,
        "available": true
      },
      {
        "id": "km-neph",
        "name": "Nephrology & Renal Transplant \u2014 Dr. Mohan Puna Patel",
        "prefix": "NEP",
        "avgMins": 9,
        "available": true
      }
    ],
    "counters": [
      {
        "id": "KM1",
        "name": "OPD 1 \u00b7 Dr. Pramod Shinde (Surg)",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 8
      },
      {
        "id": "KM2",
        "name": "OPD 2 \u00b7 Dr. Yatindra Dube (Med)",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 6
      },
      {
        "id": "KM3",
        "name": "OPD 3 \u00b7 Dr. Tushar Sankalecha (Gastro)",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 8
      }
    ]
  },
  {
    "id": "hosp-3",
    "name": "Ashoka Medicover Hospital",
    "category": "hospital",
    "address": "Shree Sant Savata Mali Marg, Parab Nagar, Nashik 422006",
    "distanceKm": 4.2,
    "lat": 19.9698,
    "lng": 73.7995,
    "crowdLevel": "Low",
    "avgServiceMins": 7,
    "walkInQuotaPct": 70,
    "departments": [
      {
        "id": "am-card",
        "name": "Cardiology \u2014 Dr. Sudhir Suryakant Shetkar",
        "prefix": "CRD",
        "avgMins": 8,
        "available": true
      },
      {
        "id": "am-ortho",
        "name": "Orthopaedics \u2014 Dr. Sagar Kakatkar",
        "prefix": "ORT",
        "avgMins": 7,
        "available": true
      },
      {
        "id": "am-gast",
        "name": "Medical Gastroenterology \u2014 Dr. Sandeep Pitambar Patil",
        "prefix": "GAS",
        "avgMins": 8,
        "available": true
      },
      {
        "id": "am-cc",
        "name": "Critical Care \u2014 Dr. Bhavik Shah",
        "prefix": "CCR",
        "avgMins": 9,
        "available": true
      },
      {
        "id": "am-paed",
        "name": "Paediatric Surgery \u2014 Dr. Babulal Agrawal",
        "prefix": "PED",
        "avgMins": 7,
        "available": true
      }
    ],
    "counters": [
      {
        "id": "AM1",
        "name": "OPD 1 \u00b7 Dr. Sudhir Shetkar (Cardio)",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 8
      },
      {
        "id": "AM2",
        "name": "OPD 2 \u00b7 Dr. Sagar Kakatkar (Ortho)",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 7
      },
      {
        "id": "AM3",
        "name": "OPD 3 \u00b7 Dr. Sandeep Patil (Gastro)",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 8
      }
    ]
  },
  {
    "id": "hosp-4",
    "name": "Sahyadri Superspeciality Hospital",
    "category": "hospital",
    "address": "Mumbai\u2013Agra Road, near Dwarka Circle, Wadala Road, Nashik 422011",
    "distanceKm": 2.3,
    "lat": 19.9912,
    "lng": 73.7998,
    "crowdLevel": "Low",
    "avgServiceMins": 7,
    "walkInQuotaPct": 70,
    "departments": [
      {
        "id": "sy-card1",
        "name": "Interventional Cardiology \u2014 Dr. Ashutosh Sahu",
        "prefix": "CRD",
        "avgMins": 9,
        "available": true
      },
      {
        "id": "sy-ortho",
        "name": "Orthopaedics & Joint Replacement \u2014 Dr. Prakash Patil",
        "prefix": "ORT",
        "avgMins": 7,
        "available": true
      },
      {
        "id": "sy-neuro",
        "name": "Neurology \u2014 Dr. Shripal Shah",
        "prefix": "NRG",
        "avgMins": 8,
        "available": true
      },
      {
        "id": "sy-card2",
        "name": "Cardiology \u2014 Dr. Prashant Pawar",
        "prefix": "CR2",
        "avgMins": 8,
        "available": true
      },
      {
        "id": "sy-pulm",
        "name": "Pulmonology / Chest Medicine \u2014 Dr. Bharat Ravindra Trivedi",
        "prefix": "PLM",
        "avgMins": 7,
        "available": true
      }
    ],
    "counters": [
      {
        "id": "SY1",
        "name": "OPD 1 \u00b7 Dr. Ashutosh Sahu (Cardio)",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 9
      },
      {
        "id": "SY2",
        "name": "OPD 2 \u00b7 Dr. Prakash Patil (Ortho)",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 7
      },
      {
        "id": "SY3",
        "name": "OPD 3 \u00b7 Dr. Shripal Shah (Neuro)",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 8
      }
    ]
  },
  {
    "id": "hosp-5",
    "name": "SRV Hospitals Nashik",
    "category": "hospital",
    "address": "Plot No. 13\u201314 / 199, Tilak Road, Shalimar, Nashik 422001",
    "distanceKm": 0.9,
    "lat": 19.9977,
    "lng": 73.7885,
    "crowdLevel": "Low",
    "avgServiceMins": 6,
    "walkInQuotaPct": 70,
    "departments": [
      {
        "id": "sr-card",
        "name": "Cardiology / Cardiac Sciences \u2014 Dr. Chetan Jain",
        "prefix": "CRD",
        "avgMins": 8,
        "available": true
      },
      {
        "id": "sr-ortho1",
        "name": "Orthopaedics \u2014 Dr. Gaurav Gujarathi",
        "prefix": "ORT",
        "avgMins": 6,
        "available": true
      },
      {
        "id": "sr-neuro",
        "name": "Neuro Spine / Neurosurgery \u2014 Dr. Harshal Chaudhari",
        "prefix": "NSG",
        "avgMins": 9,
        "available": true
      },
      {
        "id": "sr-ortho2",
        "name": "Orthopaedics \u2014 Dr. Rakesh Gosavi",
        "prefix": "OR2",
        "avgMins": 6,
        "available": true
      },
      {
        "id": "sr-uro",
        "name": "Urology \u2014 Dr. Amey Patil",
        "prefix": "URO",
        "avgMins": 7,
        "available": true
      }
    ],
    "counters": [
      {
        "id": "SR1",
        "name": "OPD 1 \u00b7 Dr. Chetan Jain (Cardio)",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 8
      },
      {
        "id": "SR2",
        "name": "OPD 2 \u00b7 Dr. Gaurav Gujarathi (Ortho)",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 6
      },
      {
        "id": "SR3",
        "name": "OPD 3 \u00b7 Dr. Amey Patil (Urology)",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 7
      }
    ]
  },
  {
    "id": "hosp-6",
    "name": "Vijan Hospital & Research Centre",
    "category": "hospital",
    "address": "Dr. Vijan Hospital Marg, College Road, Nashik 422005",
    "distanceKm": 2,
    "lat": 20.0056,
    "lng": 73.7646,
    "crowdLevel": "Low",
    "avgServiceMins": 7,
    "walkInQuotaPct": 70,
    "departments": [
      {
        "id": "vj-card1",
        "name": "Cardiology \u2014 Dr. Vinod Vijan",
        "prefix": "CRD",
        "avgMins": 8,
        "available": true
      },
      {
        "id": "vj-card2",
        "name": "Cardiology \u2014 Dr. Vikrant Vijan",
        "prefix": "CR2",
        "avgMins": 7,
        "available": true
      },
      {
        "id": "vj-oph",
        "name": "Ophthalmology \u2014 Dr. Srishti Vijan",
        "prefix": "OPH",
        "avgMins": 6,
        "available": true
      },
      {
        "id": "vj-ctvs1",
        "name": "Cardiothoracic & Vascular Surgery \u2014 Dr. Nitin Kochar",
        "prefix": "CTV",
        "avgMins": 9,
        "available": true
      },
      {
        "id": "vj-ctvs2",
        "name": "Cardiothoracic & Vascular Surgery \u2014 Dr. Pranav Mali",
        "prefix": "CV2",
        "avgMins": 9,
        "available": true
      }
    ],
    "counters": [
      {
        "id": "VJ1",
        "name": "OPD 1 \u00b7 Dr. Vinod Vijan (Cardio)",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 8
      },
      {
        "id": "VJ2",
        "name": "OPD 2 \u00b7 Dr. Vikrant Vijan (Cardio)",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 7
      },
      {
        "id": "VJ3",
        "name": "OPD 3 \u00b7 Dr. Srishti Vijan (Eye)",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 6
      }
    ]
  },
  {
    "id": "hosp-7",
    "name": "UMC Hospitals Nashik",
    "category": "hospital",
    "address": "Plot No. 2, Survey No. 905/1/2/3A, Pathardi Phata, Mumbai\u2013Agra Road, Nashik 422009",
    "distanceKm": 5.4,
    "lat": 19.9562,
    "lng": 73.7681,
    "crowdLevel": "Low",
    "avgServiceMins": 6,
    "walkInQuotaPct": 70,
    "departments": [
      {
        "id": "um-phy",
        "name": "Physiotherapy \u2014 Dr. Abdul Rehman",
        "prefix": "PHY",
        "avgMins": 7,
        "available": true
      },
      {
        "id": "um-surg",
        "name": "General, GI & Hepatobiliary Surgery \u2014 Dr. Abhijeet Kharche",
        "prefix": "SRG",
        "avgMins": 8,
        "available": true
      },
      {
        "id": "um-neph",
        "name": "Nephrology \u2014 Dr. Abhijeet More",
        "prefix": "NEP",
        "avgMins": 8,
        "available": true
      },
      {
        "id": "um-cc1",
        "name": "Critical Care Medicine \u2014 Dr. Amol Kholamkar",
        "prefix": "CCR",
        "avgMins": 9,
        "available": true
      },
      {
        "id": "um-cc2",
        "name": "Critical Care Medicine \u2014 Dr. Ankush Deshmukh",
        "prefix": "CC2",
        "avgMins": 9,
        "available": true
      }
    ],
    "counters": [
      {
        "id": "UM1",
        "name": "OPD 1 \u00b7 Dr. Abdul Rehman (Physio)",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 7
      },
      {
        "id": "UM2",
        "name": "OPD 2 \u00b7 Dr. Abhijeet Kharche (GI)",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 8
      },
      {
        "id": "UM3",
        "name": "OPD 3 \u00b7 Dr. Abhijeet More (Nephro)",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 8
      }
    ]
  },
  {
    "id": "hosp-8",
    "name": "Shree Saibaba Heart Institute & Multispeciality Hospital",
    "category": "hospital",
    "address": "Opposite Wani House, Mumbai Naka, Mirajkar Nagar, Dr. Homi Bhabha Nagar, Nashik 422001",
    "distanceKm": 1.9,
    "lat": 19.9882,
    "lng": 73.7842,
    "crowdLevel": "Low",
    "avgServiceMins": 7,
    "walkInQuotaPct": 70,
    "departments": [
      {
        "id": "sb-rad",
        "name": "Radiology \u2014 Dr. Pallavi Aniruddha Dharmadhikari",
        "prefix": "RAD",
        "avgMins": 6,
        "available": true
      },
      {
        "id": "sb-card",
        "name": "Interventional Cardiology \u2014 Dr. Aniruddha Vilas Dharmadhikari",
        "prefix": "CRD",
        "avgMins": 9,
        "available": true
      },
      {
        "id": "sb-nsg",
        "name": "Neurosurgery & Neuro-Spine \u2014 Dr. Sumeet Ramdas Hire",
        "prefix": "NSG",
        "avgMins": 9,
        "available": true
      },
      {
        "id": "sb-ent",
        "name": "Head & Neck Oncosurgery / ENT \u2014 Dr. Adhvaryu Vijay Kuthe",
        "prefix": "ENT",
        "avgMins": 7,
        "available": true
      },
      {
        "id": "sb-med",
        "name": "General Medicine \u2014 Dr. Kirti Hire",
        "prefix": "MED",
        "avgMins": 5,
        "available": true
      }
    ],
    "counters": [
      {
        "id": "SB1",
        "name": "OPD 1 \u00b7 Dr. Aniruddha Dharmadhikari",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 9
      },
      {
        "id": "SB2",
        "name": "OPD 2 \u00b7 Dr. Sumeet Hire (Neuro)",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 9
      },
      {
        "id": "SB3",
        "name": "OPD 3 \u00b7 Dr. Kirti Hire (Med)",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 5
      }
    ]
  },
  {
    "id": "hosp-9",
    "name": "Six Sigma Medicare",
    "category": "hospital",
    "address": "Satguru's Building, opposite Water Tank, Mahatma Nagar, Nashik 422007",
    "distanceKm": 2.8,
    "lat": 19.9958,
    "lng": 73.7589,
    "crowdLevel": "Low",
    "avgServiceMins": 7,
    "walkInQuotaPct": 70,
    "departments": [
      {
        "id": "ss-neph",
        "name": "Nephrology \u2014 Dr. Mohan Patel",
        "prefix": "NEP",
        "avgMins": 8,
        "available": true
      },
      {
        "id": "ss-gast",
        "name": "Gastroenterology \u2014 Dr. Tushar Sanklecha",
        "prefix": "GAS",
        "avgMins": 8,
        "available": true
      },
      {
        "id": "ss-anes1",
        "name": "Anaesthesiology \u2014 Dr. Rashmi Kochar",
        "prefix": "ANS",
        "avgMins": 6,
        "available": true
      },
      {
        "id": "ss-anes2",
        "name": "Cardiac Anaesthesia \u2014 Dr. Omkar Tipre",
        "prefix": "CAN",
        "avgMins": 7,
        "available": true
      },
      {
        "id": "ss-plas",
        "name": "Plastic Surgery \u2014 Dr. Rajendra Dhondge",
        "prefix": "PLS",
        "avgMins": 8,
        "available": true
      }
    ],
    "counters": [
      {
        "id": "SS1",
        "name": "OPD 1 \u00b7 Dr. Mohan Patel (Nephro)",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 8
      },
      {
        "id": "SS2",
        "name": "OPD 2 \u00b7 Dr. Tushar Sanklecha (Gastro)",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 8
      },
      {
        "id": "SS3",
        "name": "OPD 3 \u00b7 Dr. Rajendra Dhondge (Plastic)",
        "status": "paused",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 8
      }
    ]
  },
  {
    "id": "hosp-10",
    "name": "Dr. Vasantrao Pawar Medical College Hospital & Research Centre",
    "category": "hospital",
    "address": "Agra\u2013Mumbai Road, Vasantdadanagar, Adgaon, Nashik 422003",
    "distanceKm": 6.1,
    "lat": 20.0258,
    "lng": 73.8412,
    "crowdLevel": "Low",
    "avgServiceMins": 5,
    "walkInQuotaPct": 75,
    "departments": [
      {
        "id": "vp-admin",
        "name": "Medical Administration \u2014 Dr. Bhamre Sudhir Dnyandeo",
        "prefix": "ADM",
        "avgMins": 5,
        "available": true
      },
      {
        "id": "vp-anat1",
        "name": "General OPD / Anatomy \u2014 Dr. Dakhane Prafulla Sahebrao",
        "prefix": "OPD",
        "avgMins": 5,
        "available": true
      },
      {
        "id": "vp-anat2",
        "name": "General OPD \u2014 Dr. Shinde Santosh Vaman",
        "prefix": "OP2",
        "avgMins": 5,
        "available": true
      },
      {
        "id": "vp-anat3",
        "name": "General OPD \u2014 Dr. Rajale Manisha Bhausaheb",
        "prefix": "OP3",
        "avgMins": 5,
        "available": true
      }
    ],
    "counters": [
      {
        "id": "VP1",
        "name": "Counter 1 \u00b7 General OPD A",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 5
      },
      {
        "id": "VP2",
        "name": "Counter 2 \u00b7 General OPD B",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 5
      },
      {
        "id": "VP3",
        "name": "Counter 3 \u00b7 Admin / Priority",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 5
      }
    ]
  },
  {
    "id": "bank-1",
    "name": "State Bank of India (SBI) \u2014 Treasury Branch",
    "category": "bank",
    "address": "Treasury Branch, Collector Compound, Old Agra Road, near CBS Bus Stop, Nashik 422002",
    "distanceKm": 0.7,
    "lat": 19.9998,
    "lng": 73.7854,
    "crowdLevel": "Low",
    "avgServiceMins": 5,
    "walkInQuotaPct": 70,
    "departments": [
      {
        "id": "sbi-cash",
        "name": "Cash Deposit & Withdrawal",
        "prefix": "BNK",
        "avgMins": 4,
        "available": true
      },
      {
        "id": "sbi-kyc",
        "name": "KYC & Account Update",
        "prefix": "KYC",
        "avgMins": 7,
        "available": true
      },
      {
        "id": "sbi-gov",
        "name": "Government Banking & Loans",
        "prefix": "GOV",
        "avgMins": 9,
        "available": true
      }
    ],
    "counters": [
      {
        "id": "B1",
        "name": "Teller 1 \u00b7 Cash Desk",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 4
      },
      {
        "id": "B2",
        "name": "Teller 2 \u00b7 KYC / Account",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 7
      },
      {
        "id": "B3",
        "name": "Branch Manager / Loans",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 9
      }
    ]
  },
  {
    "id": "bank-2",
    "name": "Bank of Maharashtra \u2014 Shalimar",
    "category": "bank",
    "address": "Janmangal, 2nd Floor, opposite Nehru Garden, Tilak Road, Shalimar, Nashik 422001",
    "distanceKm": 0.8,
    "lat": 19.9986,
    "lng": 73.7894,
    "crowdLevel": "Low",
    "avgServiceMins": 6,
    "walkInQuotaPct": 70,
    "departments": [
      {
        "id": "bom-cash",
        "name": "Cash & Term Deposits",
        "prefix": "BOM",
        "avgMins": 5,
        "available": true
      },
      {
        "id": "bom-loan",
        "name": "Retail, Agri & MSME Loans",
        "prefix": "LON",
        "avgMins": 9,
        "available": true
      },
      {
        "id": "bom-gov",
        "name": "Government Schemes Desk",
        "prefix": "SCH",
        "avgMins": 7,
        "available": true
      }
    ],
    "counters": [
      {
        "id": "BM1",
        "name": "Counter 1 \u00b7 Cash Desk",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 5
      },
      {
        "id": "BM2",
        "name": "Counter 2 \u00b7 Loans & MSME",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 9
      }
    ]
  },
  {
    "id": "bank-3",
    "name": "HDFC Bank \u2014 College Link Road",
    "category": "bank",
    "address": "3, Vastushree, College Link Road, Thattenagar, Nashik 422005",
    "distanceKm": 2.1,
    "lat": 20.0049,
    "lng": 73.7689,
    "crowdLevel": "Low",
    "avgServiceMins": 5,
    "walkInQuotaPct": 60,
    "departments": [
      {
        "id": "hd-cash",
        "name": "Teller & Cash Services",
        "prefix": "HDF",
        "avgMins": 4,
        "available": true
      },
      {
        "id": "hd-fd",
        "name": "Fixed Deposits & Accounts",
        "prefix": "ACC",
        "avgMins": 7,
        "available": true
      },
      {
        "id": "hd-loan",
        "name": "Business & Personal Loans",
        "prefix": "LON",
        "avgMins": 9,
        "available": true
      }
    ],
    "counters": [
      {
        "id": "HD1",
        "name": "Teller 1 \u00b7 Cash & UPI",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 4
      },
      {
        "id": "HD2",
        "name": "Desk 2 \u00b7 Accounts & FD",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 7
      }
    ]
  },
  {
    "id": "bank-4",
    "name": "ICICI Bank \u2014 Sharanpur Road",
    "category": "bank",
    "address": "G18/19, Utility Centre, Sharanpur Road, opposite Rajiv Gandhi Bhavan (NMC), Nashik 422002",
    "distanceKm": 1.4,
    "lat": 20.0024,
    "lng": 73.7768,
    "crowdLevel": "Low",
    "avgServiceMins": 5,
    "walkInQuotaPct": 60,
    "departments": [
      {
        "id": "ic-cash",
        "name": "Cash, RTGS & NEFT",
        "prefix": "ICI",
        "avgMins": 4,
        "available": true
      },
      {
        "id": "ic-gold",
        "name": "Gold Loans & Demat",
        "prefix": "GLD",
        "avgMins": 8,
        "available": true
      },
      {
        "id": "ic-acc",
        "name": "Savings / Current Accounts",
        "prefix": "ACC",
        "avgMins": 7,
        "available": true
      }
    ],
    "counters": [
      {
        "id": "IC1",
        "name": "Teller 1 \u00b7 Cash / RTGS",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 4
      },
      {
        "id": "IC2",
        "name": "Desk 2 \u00b7 Demat & Gold Loan",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 8
      }
    ]
  },
  {
    "id": "bank-5",
    "name": "Axis Bank \u2014 Trimbak Naka",
    "category": "bank",
    "address": "Mazda Towers, Tryambaknaka, CTS No. 620/9, GPO Road, Trimbak Naka, Nashik 422001",
    "distanceKm": 1.1,
    "lat": 19.9972,
    "lng": 73.7815,
    "crowdLevel": "Low",
    "avgServiceMins": 6,
    "walkInQuotaPct": 65,
    "departments": [
      {
        "id": "ax-cash",
        "name": "Cash & Digital Banking",
        "prefix": "AXS",
        "avgMins": 4,
        "available": true
      },
      {
        "id": "ax-fx",
        "name": "Forex & Wealth Desk",
        "prefix": "FRX",
        "avgMins": 8,
        "available": true
      },
      {
        "id": "ax-loan",
        "name": "SME & Home Loans",
        "prefix": "LON",
        "avgMins": 9,
        "available": true
      }
    ],
    "counters": [
      {
        "id": "AX1",
        "name": "Teller 1 \u00b7 Cash Desk",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 4
      },
      {
        "id": "AX2",
        "name": "Desk 2 \u00b7 Forex & Loans",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 8
      }
    ]
  },
  {
    "id": "bank-6",
    "name": "Canara Bank \u2014 Ashok Stambh",
    "category": "bank",
    "address": "Jadhav Sankul, Plot No. 35, near Circle Cinema, Old Agra Road, Ashok Stambh, Nashik 422002",
    "distanceKm": 1.2,
    "lat": 20.0046,
    "lng": 73.7867,
    "crowdLevel": "Low",
    "avgServiceMins": 6,
    "walkInQuotaPct": 70,
    "departments": [
      {
        "id": "cn-cash",
        "name": "Cash & Deposits",
        "prefix": "CNR",
        "avgMins": 5,
        "available": true
      },
      {
        "id": "cn-agri",
        "name": "Agriculture & MSME Loans",
        "prefix": "AGR",
        "avgMins": 9,
        "available": true
      },
      {
        "id": "cn-kyc",
        "name": "KYC & Cards Desk",
        "prefix": "KYC",
        "avgMins": 7,
        "available": true
      }
    ],
    "counters": [
      {
        "id": "CN1",
        "name": "Teller 1 \u00b7 Cash Desk",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 5
      },
      {
        "id": "CN2",
        "name": "Desk 2 \u00b7 Agri & KYC",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 8
      }
    ]
  },
  {
    "id": "bank-7",
    "name": "Union Bank of India \u2014 New Pandit Colony",
    "category": "bank",
    "address": "First Floor, The Capital Building, Lane No. 4, New Pandit Colony, Sharanpur Road, Nashik 422002",
    "distanceKm": 1.7,
    "lat": 20.0029,
    "lng": 73.7722,
    "crowdLevel": "Low",
    "avgServiceMins": 6,
    "walkInQuotaPct": 70,
    "departments": [
      {
        "id": "ub-cash",
        "name": "Cash & Bill Payments",
        "prefix": "UBI",
        "avgMins": 5,
        "available": true
      },
      {
        "id": "ub-loan",
        "name": "Retail & MSME Loans",
        "prefix": "LON",
        "avgMins": 9,
        "available": true
      },
      {
        "id": "ub-acc",
        "name": "Accounts & Debit Cards",
        "prefix": "ACC",
        "avgMins": 7,
        "available": true
      }
    ],
    "counters": [
      {
        "id": "UB1",
        "name": "Teller 1 \u00b7 Cash Desk",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 5
      },
      {
        "id": "UB2",
        "name": "Desk 2 \u00b7 Accounts / Loans",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 8
      }
    ]
  },
  {
    "id": "bank-8",
    "name": "Punjab National Bank (PNB) \u2014 Sharanpur Road",
    "category": "bank",
    "address": "1366, Sharanpur Road, Nashik 422005",
    "distanceKm": 1.9,
    "lat": 20.0014,
    "lng": 73.7675,
    "crowdLevel": "Low",
    "avgServiceMins": 6,
    "walkInQuotaPct": 70,
    "departments": [
      {
        "id": "pn-cash",
        "name": "Cash & Fixed Deposits",
        "prefix": "PNB",
        "avgMins": 5,
        "available": true
      },
      {
        "id": "pn-agri",
        "name": "Agriculture Finance & MSME",
        "prefix": "AGR",
        "avgMins": 9,
        "available": true
      },
      {
        "id": "pn-kyc",
        "name": "KYC & Locker Services",
        "prefix": "KYC",
        "avgMins": 7,
        "available": true
      }
    ],
    "counters": [
      {
        "id": "PN1",
        "name": "Teller 1 \u00b7 Cash & FD",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 5
      },
      {
        "id": "PN2",
        "name": "Desk 2 \u00b7 MSME & KYC",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 7
      }
    ]
  },
  {
    "id": "bank-9",
    "name": "Bank of Baroda \u2014 Nasik City Branch",
    "category": "bank",
    "address": "Nasik City Branch, Tilak Road, Shalimar, Nashik 422001",
    "distanceKm": 0.9,
    "lat": 19.9991,
    "lng": 73.7908,
    "crowdLevel": "Low",
    "avgServiceMins": 6,
    "walkInQuotaPct": 70,
    "departments": [
      {
        "id": "bb-cash",
        "name": "Cash & Deposits",
        "prefix": "BOB",
        "avgMins": 5,
        "available": true
      },
      {
        "id": "bb-loan",
        "name": "Personal, Home & Agri Loans",
        "prefix": "LON",
        "avgMins": 8,
        "available": true
      },
      {
        "id": "bb-gov",
        "name": "Government Schemes Desk",
        "prefix": "GOV",
        "avgMins": 7,
        "available": true
      }
    ],
    "counters": [
      {
        "id": "BB1",
        "name": "Teller 1 \u00b7 Cash Desk",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 5
      },
      {
        "id": "BB2",
        "name": "Desk 2 \u00b7 Loans & Schemes",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 8
      }
    ]
  },
  {
    "id": "bank-10",
    "name": "IDBI Bank \u2014 M.G. Road",
    "category": "bank",
    "address": "M.H. No. 430/C/1, Sathye Bagh, M.G. Road, Nashik 422001",
    "distanceKm": 1,
    "lat": 20.0012,
    "lng": 73.7848,
    "crowdLevel": "Low",
    "avgServiceMins": 5,
    "walkInQuotaPct": 65,
    "departments": [
      {
        "id": "id-cash",
        "name": "Cash & Payments Desk",
        "prefix": "IDB",
        "avgMins": 4,
        "available": true
      },
      {
        "id": "id-fd",
        "name": "Fixed Deposits & Accounts",
        "prefix": "DEP",
        "avgMins": 6,
        "available": true
      },
      {
        "id": "id-loan",
        "name": "Retail & SME Loans",
        "prefix": "LON",
        "avgMins": 9,
        "available": true
      }
    ],
    "counters": [
      {
        "id": "ID1",
        "name": "Teller 1 \u00b7 Cash Desk",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 4
      },
      {
        "id": "ID2",
        "name": "Desk 2 \u00b7 FD & Loans",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 7
      }
    ]
  },
  {
    "id": "ration-1",
    "name": "Janata Ration Distribution Kendra",
    "category": "ration",
    "address": "Panchavati Bazaar Road, Ward 14, Nashik 422003",
    "distanceKm": 1.6,
    "lat": 20.0085,
    "lng": 73.7965,
    "crowdLevel": "Low",
    "avgServiceMins": 4,
    "walkInQuotaPct": 80,
    "departments": [
      {
        "id": "grain",
        "name": "Monthly Grain Distribution",
        "prefix": "RSN",
        "avgMins": 4,
        "available": true
      },
      {
        "id": "ekyc",
        "name": "Ration Card e-KYC",
        "prefix": "RKY",
        "avgMins": 6,
        "available": true
      }
    ],
    "counters": [
      {
        "id": "R1",
        "name": "Window 1 (e-POS)",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 4
      },
      {
        "id": "R2",
        "name": "Window 2 (Priority)",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 3.5
      }
    ]
  },
  {
    "id": "govt-1",
    "name": "Regional Transport Office (RTO) Nashik",
    "category": "govt",
    "address": "Peth Road, Panchavati, Nashik 422003",
    "distanceKm": 3.8,
    "lat": 20.0221,
    "lng": 73.7902,
    "crowdLevel": "Low",
    "avgServiceMins": 7,
    "walkInQuotaPct": 70,
    "departments": [
      {
        "id": "dl",
        "name": "Driving License Renewal",
        "prefix": "RTO",
        "avgMins": 7,
        "available": true
      },
      {
        "id": "doc",
        "name": "Document Verification",
        "prefix": "DOC",
        "avgMins": 6,
        "available": true
      }
    ],
    "counters": [
      {
        "id": "G1",
        "name": "Desk 1 (Biometrics)",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 6.5
      },
      {
        "id": "G2",
        "name": "Desk 2 (Documents)",
        "status": "open",
        "currentToken": "-",
        "queueCount": 0,
        "avgMins": 6
      }
    ]
  }
]''')

SEED_TOKENS = []

SEED_SMS_LOG = []


def clone_seed():
    return deepcopy(SEED_CENTRES), deepcopy(SEED_TOKENS), deepcopy(SEED_SMS_LOG)
