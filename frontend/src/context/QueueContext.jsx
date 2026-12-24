import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import {
  SERVICE_CENTRES,
  INITIAL_QUEUE_TOKENS,
  predictWaitAndCounter,
} from '../data/mockData';
import { TRANSLATIONS } from '../data/translations';

const QueueContext = createContext(null);

const STORAGE_KEY = 'queueless_state_v1';

const INITIAL_CENTRE_ADMINS = [
  {
    id: 'adm-1',
    name: 'Dr. Meera Rao',
    email: 'admin@hospital.gov.in',
    centreId: 'hosp-1',
  },
  {
    id: 'adm-2',
    name: 'Rajesh Verma',
    email: 'manager@bank.in',
    centreId: 'bank-1',
  },
  {
    id: 'adm-3',
    name: 'Kavita Joshi',
    email: 'officer@ration.gov.in',
    centreId: 'ration-1',
  },
];

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function playTurnChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      gain.gain.setValueAtTime(0.08, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.36);
    });
  } catch {
    // Ignore audio errors when blocked by browser autoplay policy
  }
}

function sendBrowserNotification(title, body) {
  try {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, { body, icon: '/pwa-icon.svg' });
    }
  } catch {
    // Ignore notification errors
  }
}

export function QueueProvider({ children }) {
  const saved = loadSavedState();

  const [centres, setCentres] = useState(
    saved?.centres || SERVICE_CENTRES.map((c) => ({ ...c, active: true }))
  );
  const [centreAdmins, setCentreAdmins] = useState(
    saved?.centreAdmins || INITIAL_CENTRE_ADMINS
  );
  const [tokens, setTokens] = useState(saved?.tokens || INITIAL_QUEUE_TOKENS);
  const [activeUserTokenId, setActiveUserTokenId] = useState(
    saved?.activeUserTokenId || null
  );
  const [role, setRole] = useState('citizen');
  const [lang, setLang] = useState(saved?.lang || 'en');
  const [user, setUser] = useState(
    saved?.user || {
      name: 'Aarav Sharma',
      email: 'aarav.sharma@queueless.in',
      provider: 'Firebase OAuth',
      assignedCentreId: 'hosp-1',
    }
  );
  const [toasts, setToasts] = useState([]);
  const [smsLog, setSmsLog] = useState(
    saved?.smsLog || [
      {
        id: 'sms-1',
        time: '09:12 AM',
        to: 'Ramesh Kulkarni',
        message:
          'QueueLess: Token OPD-017 confirmed at District Civil Hospital (Counter C2). Est. wait: 16-21 mins.',
      },
    ]
  );

  // Persist state in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          centres,
          centreAdmins,
          tokens,
          activeUserTokenId,
          lang,
          user,
          smsLog: smsLog.slice(0, 15),
        })
      );
    } catch {
      // Ignore quota errors
    }
  }, [centres, centreAdmins, tokens, activeUserTokenId, lang, user, smsLog]);

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const pushToast = useCallback((title, body, tone = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, title, body, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  const requestAlertsPermission = useCallback(async () => {
    if (!('Notification' in window)) return false;
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      playTurnChime();
      pushToast('Turn Alerts Enabled', 'You will receive a chime & alert when your turn is near.', 'success');
      return true;
    }
    return false;
  }, [pushToast]);

  const bookToken = useCallback(
    ({ centreId, departmentId, visitorName, priority = 'standard', isWalkIn = false }) => {
      const centre = centres.find((c) => c.id === centreId);
      if (!centre) return null;

      const dept =
        centre.departments.find((d) => d.id === departmentId) || centre.departments[0];
      const ai = predictWaitAndCounter(centre, priority);
      const assignedCounter = ai.recommendedCounter;

      const nextSeq =
        20 + tokens.filter((tk) => tk.centreId === centreId).length + Math.floor(Math.random() * 5);
      const tokenNumber = `${dept.prefix}-${String(nextSeq).padStart(3, '0')}`;

      const newToken = {
        id: `t-${Date.now()}`,
        tokenNumber,
        centreId: centre.id,
        centreName: centre.name,
        department: dept.name,
        counterId: assignedCounter.id,
        visitorName: visitorName || user.name,
        priority,
        status: 'waiting',
        noShowRisk: priority === 'standard' ? 0.12 : 0.04,
        bookedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        peopleAhead: ai.peopleAhead,
        estMinWait: ai.minWait,
        estMaxWait: ai.maxWait,
        confidence: ai.confidence,
        isWalkIn,
        rating: null,
      };

      setTokens((prev) => [...prev, newToken]);
      setCentres((prev) =>
        prev.map((c) => {
          if (c.id !== centreId) return c;
          return {
            ...c,
            counters: c.counters.map((cnt) =>
              cnt.id === assignedCounter.id
                ? { ...cnt, queueCount: cnt.queueCount + 1 }
                : cnt
            ),
          };
        })
      );

      if (!isWalkIn) {
        setActiveUserTokenId(newToken.id);
      }

      setSmsLog((prev) => [
        {
          id: `sms-${Date.now()}`,
          time: newToken.bookedAt,
          to: newToken.visitorName,
          message: `QueueLess: Token ${tokenNumber} booked at ${centre.name} (${assignedCounter.id}). AI Est: ${ai.minWait}-${ai.maxWait} mins.`,
        },
        ...prev,
      ]);

      pushToast(
        `Token ${tokenNumber} Confirmed`,
        `Assigned to ${assignedCounter.name} · Est. ${ai.minWait}-${ai.maxWait} mins`,
        'success'
      );

      return newToken;
    },
    [centres, tokens, user.name, pushToast]
  );

  const cancelToken = useCallback(
    (tokenId) => {
      const target = tokens.find((tk) => tk.id === tokenId);
      if (!target) return;

      setTokens((prev) =>
        prev.map((tk) => (tk.id === tokenId ? { ...tk, status: 'cancelled' } : tk))
      );
      setCentres((prev) =>
        prev.map((c) => {
          if (c.id !== target.centreId) return c;
          return {
            ...c,
            counters: c.counters.map((cnt) =>
              cnt.id === target.counterId
                ? { ...cnt, queueCount: Math.max(0, cnt.queueCount - 1) }
                : cnt
            ),
          };
        })
      );
      if (activeUserTokenId === tokenId) {
        setActiveUserTokenId(null);
      }
      pushToast('Token Cancelled', `${target.tokenNumber} has been released.`, 'warning');
    },
    [tokens, activeUserTokenId, pushToast]
  );

  const advanceCounter = useCallback(
    (centreId, counterId, outcome = 'completed') => {
      const priorityWeight = { emergency: 3, elderly: 2, pwd: 2, standard: 1 };
      const waiting = tokens
        .filter((tk) => tk.centreId === centreId && tk.status === 'waiting')
        .sort((a, b) => (priorityWeight[b.priority] || 1) - (priorityWeight[a.priority] || 1));

      const nextToken = waiting.find((tk) => tk.counterId === counterId) || waiting[0];

      setCentres((prev) =>
        prev.map((c) => {
          if (c.id !== centreId) return c;
          return {
            ...c,
            counters: c.counters.map((cnt) => {
              if (cnt.id !== counterId) return cnt;
              return {
                ...cnt,
                currentToken: nextToken ? nextToken.tokenNumber : cnt.currentToken,
                queueCount: Math.max(0, cnt.queueCount - 1),
              };
            }),
          };
        })
      );

      if (nextToken) {
        setTokens((prev) =>
          prev.map((tk) => {
            if (tk.id === nextToken.id) {
              const nextStatus = outcome === 'no-show' ? 'no-show' : 'serving';
              if (tk.id === activeUserTokenId && nextStatus === 'serving') {
                playTurnChime();
                sendBrowserNotification(
                  `QueueLess: ${tk.tokenNumber} Now Serving!`,
                  `Please proceed to Counter ${counterId} at ${tk.centreName}.`
                );
              }
              return { ...tk, status: nextStatus, servedAt: Date.now() };
            }
            if (tk.status === 'waiting' && tk.centreId === centreId) {
              const newAhead = Math.max(0, (tk.peopleAhead ?? 3) - 1);
              if (tk.id === activeUserTokenId && newAhead <= 2) {
                playTurnChime();
                sendBrowserNotification(
                  `QueueLess: ${tk.tokenNumber} Turn Approaching`,
                  `Only ${newAhead} people ahead at ${tk.centreName}.`
                );
              }
              return {
                ...tk,
                peopleAhead: newAhead,
                estMinWait: Math.max(1, Math.round(newAhead * 4)),
                estMaxWait: Math.max(3, Math.round(newAhead * 5.2)),
              };
            }
            return tk;
          })
        );

        pushToast(
          outcome === 'no-show'
            ? `Marked ${nextToken.tokenNumber} No-Show`
            : `Now Serving ${nextToken.tokenNumber}`,
          `${nextToken.visitorName} at Counter ${counterId}`,
          outcome === 'no-show' ? 'warning' : 'info'
        );
      } else {
        pushToast(`Counter ${counterId} Advanced`, 'Queue count updated & AI recalculated.', 'info');
      }
    },
    [tokens, activeUserTokenId, pushToast]
  );

  const completeActiveUserToken = useCallback(
    (tokenId) => {
      setTokens((prev) =>
        prev.map((tk) => (tk.id === tokenId ? { ...tk, status: 'completed' } : tk))
      );
      if (activeUserTokenId === tokenId) {
        setActiveUserTokenId(null);
      }
      pushToast('Service Completed', 'Thank you for using QueueLess!', 'success');
    },
    [activeUserTokenId, pushToast]
  );

  const rateToken = useCallback(
    (tokenId, rating) => {
      setTokens((prev) =>
        prev.map((tk) => (tk.id === tokenId ? { ...tk, rating } : tk))
      );
      pushToast('Feedback Saved', `Rated ${rating}/5 stars.`, 'success');
    },
    [pushToast]
  );

  const toggleCounterStatus = useCallback((centreId, counterId) => {
    setCentres((prev) =>
      prev.map((c) => {
        if (c.id !== centreId) return c;
        return {
          ...c,
          counters: c.counters.map((cnt) =>
            cnt.id === counterId
              ? { ...cnt, status: cnt.status === 'open' ? 'paused' : 'open' }
              : cnt
          ),
        };
      })
    );
  }, []);

  const addCounterToCentre = useCallback(
    (centreId, counterName) => {
      if (!counterName.trim()) return;
      setCentres((prev) =>
        prev.map((c) => {
          if (c.id !== centreId) return c;
          const nextNum = c.counters.length + 1;
          const newCounter = {
            id: `C${nextNum}-${Date.now().toString().slice(-3)}`,
            name: counterName.trim(),
            status: 'open',
            currentToken: `${c.departments[0]?.prefix || 'QL'}-001`,
            queueCount: 0,
            avgMins: c.avgServiceMins || 5,
          };
          return { ...c, counters: [...c.counters, newCounter] };
        })
      );
      pushToast('Counter Added', `${counterName.trim()} is now open.`, 'success');
    },
    [pushToast]
  );

  const addServiceCentre = useCallback(
    ({ name, category, address, avgServiceMins = 5, departmentName, prefix }) => {
      const id = `${category}-${Date.now().toString().slice(-4)}`;
      const cleanPrefix = (prefix || category.slice(0, 3)).toUpperCase();
      const newCentre = {
        id,
        name: name.trim(),
        category,
        address: address.trim(),
        distanceKm: 1.5,
        lat: 18.524 + (Math.random() - 0.5) * 0.02,
        lng: 73.852 + (Math.random() - 0.5) * 0.02,
        crowdLevel: 'Low',
        avgServiceMins: Number(avgServiceMins) || 5,
        active: true,
        departments: [
          {
            id: `${id}-dept-1`,
            name: departmentName.trim() || 'General Service',
            prefix: cleanPrefix,
            avgMins: Number(avgServiceMins) || 5,
          },
        ],
        counters: [
          {
            id: `${cleanPrefix}-C1`,
            name: 'Counter 1 (Main)',
            status: 'open',
            currentToken: `${cleanPrefix}-001`,
            queueCount: 0,
            avgMins: Number(avgServiceMins) || 5,
          },
        ],
      };
      setCentres((prev) => [newCentre, ...prev]);
      pushToast('Service Centre Onboarded', `${newCentre.name} is now live for citizens.`, 'success');
      return newCentre;
    },
    [pushToast]
  );

  const toggleCentreActive = useCallback(
    (centreId) => {
      setCentres((prev) =>
        prev.map((c) => (c.id === centreId ? { ...c, active: !c.active } : c))
      );
      pushToast('Centre Status Updated', 'Visibility updated for citizens.', 'info');
    },
    [pushToast]
  );

  const addCentreAdmin = useCallback(
    ({ name, email, centreId }) => {
      const centre = centres.find((c) => c.id === centreId);
      const newAdmin = {
        id: `adm-${Date.now()}`,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        centreId,
      };
      // Enforce 1 admin per 1 service centre
      setCentreAdmins((prev) => [
        newAdmin,
        ...prev.filter((a) => a.centreId !== centreId),
      ]);
      pushToast(
        'Centre Admin Assigned',
        `${newAdmin.name} assigned to ${centre?.name || centreId}`,
        'success'
      );
      return newAdmin;
    },
    [centres, pushToast]
  );

  const removeCentreAdmin = useCallback(
    (adminId) => {
      setCentreAdmins((prev) => prev.filter((a) => a.id !== adminId));
      pushToast('Admin Removed', 'Access revoked for that centre.', 'warning');
    },
    [pushToast]
  );

  const updateCentreAdmin = useCallback(
    (adminId, updates) => {
      setCentreAdmins((prev) =>
        prev.map((a) => (a.id === adminId ? { ...a, ...updates } : a))
      );
      pushToast('Admin Updated', 'Centre admin details saved.', 'success');
    },
    [pushToast]
  );

  const updateServiceCentre = useCallback(
    (centreId, updates) => {
      setCentres((prev) =>
        prev.map((c) => (c.id === centreId ? { ...c, ...updates } : c))
      );
      pushToast('Platform Updated', 'Service centre details saved.', 'success');
    },
    [pushToast]
  );

  const deleteServiceCentre = useCallback(
    (centreId) => {
      setCentres((prev) => prev.filter((c) => c.id !== centreId));
      setCentreAdmins((prev) => prev.filter((a) => a.centreId !== centreId));
      pushToast('Platform Deleted', 'Service centre removed.', 'warning');
    },
    [pushToast]
  );

  const addDepartmentToCentre = useCallback(
    (centreId, { name, prefix, avgMins }) => {
      if (!name?.trim()) return;
      const cleanPrefix = (prefix || name.slice(0, 3)).toUpperCase();
      setCentres((prev) =>
        prev.map((c) => {
          if (c.id !== centreId) return c;
          const newDept = {
            id: `dept-${Date.now()}`,
            name: name.trim(),
            prefix: cleanPrefix,
            avgMins: Number(avgMins) || 5,
          };
          return { ...c, departments: [...c.departments, newDept] };
        })
      );
      pushToast('Service Added', `${name.trim()} is now available to citizens.`, 'success');
    },
    [pushToast]
  );

  const updateDepartmentInCentre = useCallback(
    (centreId, deptId, updates) => {
      setCentres((prev) =>
        prev.map((c) => {
          if (c.id !== centreId) return c;
          return {
            ...c,
            departments: c.departments.map((d) =>
              d.id === deptId ? { ...d, ...updates } : d
            ),
          };
        })
      );
      pushToast('Service Updated', 'Service details saved.', 'success');
    },
    [pushToast]
  );

  const deleteDepartmentFromCentre = useCallback(
    (centreId, deptId) => {
      setCentres((prev) =>
        prev.map((c) => {
          if (c.id !== centreId) return c;
          if (c.departments.length <= 1) return c;
          return {
            ...c,
            departments: c.departments.filter((d) => d.id !== deptId),
          };
        })
      );
      pushToast('Service Removed', 'Service removed from this centre.', 'warning');
    },
    [pushToast]
  );

  const deleteCounterFromCentre = useCallback(
    (centreId, counterId) => {
      setCentres((prev) =>
        prev.map((c) => {
          if (c.id !== centreId) return c;
          if (c.counters.length <= 1) return c;
          return {
            ...c,
            counters: c.counters.filter((cnt) => cnt.id !== counterId),
          };
        })
      );
      pushToast('Counter Removed', 'Counter deleted from centre.', 'warning');
    },
    [pushToast]
  );

  const activeUserToken = tokens.find(
    (tk) => tk.id === activeUserTokenId && (tk.status === 'waiting' || tk.status === 'serving')
  );

  return (
    <QueueContext.Provider
      value={{
        centres,
        centreAdmins,
        tokens,
        activeUserToken,
        role,
        setRole,
        lang,
        setLang,
        t,
        user,
        setUser,
        toasts,
        pushToast,
        smsLog,
        requestAlertsPermission,
        bookToken,
        cancelToken,
        advanceCounter,
        completeActiveUserToken,
        rateToken,
        toggleCounterStatus,
        addCounterToCentre,
        deleteCounterFromCentre,
        addDepartmentToCentre,
        updateDepartmentInCentre,
        deleteDepartmentFromCentre,
        addServiceCentre,
        updateServiceCentre,
        deleteServiceCentre,
        toggleCentreActive,
        addCentreAdmin,
        updateCentreAdmin,
        removeCentreAdmin,
      }}
    >
      {children}
    </QueueContext.Provider>
  );
}

export function useQueue() {
  const ctx = useContext(QueueContext);
  if (!ctx) throw new Error('useQueue must be used inside QueueProvider');
  return ctx;
}
