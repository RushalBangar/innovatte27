import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import {
  SERVICE_CENTRES,
  INITIAL_QUEUE_TOKENS,
  PEAK_HOUR_FORECAST,
  AI_METRICS,
  predictWaitAndCounter,
} from '../data/mockData';
import { TRANSLATIONS } from '../data/translations';
import { api, connectQueueSocket } from '../lib/api';
import { isSupabaseConfigured, supabase, getVerifiedProfile } from '../lib/supabase';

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
  const [isAuthenticated, setIsAuthenticated] = useState(!isSupabaseConfigured);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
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

  // Backend integration metadata
  const [connectionStatus, setConnectionStatus] = useState('connecting'); // 'connecting' | 'live' | 'offline'
  const [dbMode, setDbMode] = useState('memory');
  const [authMode, setAuthMode] = useState('demo');
  const [analytics, setAnalytics] = useState({
    ...AI_METRICS,
    peakHourForecast: PEAK_HOUR_FORECAST,
    modelInfo: 'Client preview (connecting to scikit-learn API...)',
  });
  const backendOnlineRef = useRef(false);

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

  const refreshAnalytics = useCallback(async () => {
    if (!backendOnlineRef.current) return;
    try {
      const data = await api.analytics();
      setAnalytics(data);
    } catch {
      // keep existing analytics
    }
  }, []);

  // Sync Supabase Auth session & verified app_metadata role
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      setIsAuthenticated(true);
      return;
    }

    let mounted = true;
    const syncSession = async () => {
      const profile = await getVerifiedProfile();
      if (!mounted) return;
      if (profile) {
        setUser(profile);
        setIsAuthenticated(true);
      } else {
        setUser({
          name: 'Guest Citizen',
          email: 'guest@queueless.in',
          provider: 'Signed Out',
          authRole: 'citizen',
          assignedCentreId: 'hosp-1',
        });
        setIsAuthenticated(false);
      }
      setAuthLoading(false);
    };

    syncSession();
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      if (session) {
        syncSession();
      } else {
        setUser({
          name: 'Guest Citizen',
          email: 'guest@queueless.in',
          provider: 'Signed Out',
          authRole: 'citizen',
          assignedCentreId: 'hosp-1',
        });
        setIsAuthenticated(false);
        setAuthLoading(false);
      }
    });

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  // Bootstrap from FastAPI backend + subscribe to live WebSocket events
  useEffect(() => {
    let mounted = true;

    api
      .bootstrap()
      .then((data) => {
        if (!mounted) return;
        backendOnlineRef.current = true;
        setCentres(data.centres.map((c) => ({ ...c, active: c.active !== false })));
        setTokens(data.tokens);
        setSmsLog(data.smsLog);
        if (data.analytics) setAnalytics(data.analytics);
        setDbMode(data.dbMode || 'memory');
        setAuthMode(data.authMode || 'demo');
      })
      .catch(() => {
        if (!mounted) return;
        backendOnlineRef.current = false;
        setConnectionStatus('offline');
      });

    const disconnect = connectQueueSocket({
      onStatus: (status) => {
        if (!mounted) return;
        if (status === 'live') {
          backendOnlineRef.current = true;
        }
        setConnectionStatus(status);
      },
      onEvent: (msg) => {
        if (!mounted || !msg?.type) return;
        const payload = msg.payload || {};
        switch (msg.type) {
          case 'snapshot':
            if (payload.centres) setCentres(payload.centres);
            if (payload.tokens) setTokens(payload.tokens);
            if (payload.smsLog) setSmsLog(payload.smsLog);
            if (payload.dbMode) setDbMode(payload.dbMode);
            if (payload.authMode) setAuthMode(payload.authMode);
            break;
          case 'centres_updated':
            if (payload.centres) setCentres(payload.centres);
            break;
          case 'tokens_updated':
            if (payload.tokens) setTokens(payload.tokens);
            break;
          case 'token_booked':
            if (payload.centres) setCentres(payload.centres);
            if (payload.token) {
              setTokens((prev) =>
                prev.some((tk) => tk.id === payload.token.id)
                  ? prev
                  : [...prev, payload.token]
              );
            }
            if (payload.sms) {
              setSmsLog((prev) =>
                prev.some((s) => s.id === payload.sms.id) ? prev : [payload.sms, ...prev]
              );
            }
            refreshAnalytics();
            break;
          case 'token_cancelled':
            if (payload.centres) setCentres(payload.centres);
            if (payload.tokens) setTokens(payload.tokens);
            refreshAnalytics();
            break;
          case 'counter_advanced':
            if (payload.centres) setCentres(payload.centres);
            if (payload.tokens) setTokens(payload.tokens);
            refreshAnalytics();
            break;
          case 'counter_toggled':
            if (payload.centres) setCentres(payload.centres);
            break;
          default:
            break;
        }
      },
    });

    return () => {
      mounted = false;
      disconnect();
    };
  }, [refreshAnalytics]);

  const bookToken = useCallback(
    async ({ centreId, departmentId, visitorName, priority = 'standard', isWalkIn = false }) => {
      const centre = centres.find((c) => c.id === centreId);
      if (!centre) return null;

      if (backendOnlineRef.current) {
        try {
          const result = await api.bookToken({
            centreId,
            departmentId,
            visitorName: visitorName || user.name,
            priority,
            isWalkIn,
          });
          const newToken = result.token;
          setTokens((prev) =>
            prev.some((tk) => tk.id === newToken.id) ? prev : [...prev, newToken]
          );
          if (result.centres) setCentres(result.centres);
          if (result.sms) {
            setSmsLog((prev) =>
              prev.some((s) => s.id === result.sms.id) ? prev : [result.sms, ...prev]
            );
          }
          if (!isWalkIn) {
            setActiveUserTokenId(newToken.id);
          }
          pushToast(
            `Token ${newToken.tokenNumber} Confirmed`,
            `Assigned to Counter ${newToken.counterId} · AI Est. ${newToken.estMinWait}-${newToken.estMaxWait} mins`,
            'success'
          );
          refreshAnalytics();
          return newToken;
        } catch (err) {
          // If backend rejects unauthenticated citizen in emergency/guest mode, fall back to instant local token
          if (!String(err.message || '').toLowerCase().includes('401') &&
              !String(err.message || '').toLowerCase().includes('auth') &&
              !String(err.message || '').toLowerCase().includes('token')) {
            pushToast('Booking Error', err.message, 'warning');
            return null;
          }
        }
      }

      // Local fallback when backend is offline
      const dept =
        centre.departments.find((d) => d.id === departmentId) || centre.departments[0];
      const ai = predictWaitAndCounter(centre, priority);
      const assignedCounter = ai.recommendedCounter;

      const prefix = dept.prefix.toUpperCase();
      let maxSeq = 0;
      for (const tk of tokens) {
        if (tk.centreId === centreId && tk.tokenNumber.toUpperCase().startsWith(`${prefix}-`)) {
          const m = tk.tokenNumber.match(/-(\d+)$/);
          if (m) maxSeq = Math.max(maxSeq, Number(m[1]));
        }
      }
      const nextSeq = Math.max(1, maxSeq + 1);
      const tokenNumber = `${prefix}-${String(nextSeq).padStart(3, '0')}`;

      // Allow up to 3 active named patients per device/phone (e.g., parent booking for family)
      if (!isWalkIn) {
        const activeMine = tokens.filter(
          (tk) => !tk.isWalkIn && (tk.status === 'waiting' || tk.status === 'serving') && tk.centreId === centreId && tk.bookedByLocal
        );
        if (activeMine.length >= 3) {
          pushToast(
            'Limit Reached (3 Active Tokens)',
            'You can hold up to 3 named patient tokens per centre on one device.',
            'warning'
          );
          return null;
        }
      }

      const newToken = {
        id: `t-${Date.now()}`,
        tokenNumber,
        centreId: centre.id,
        centreName: centre.name,
        department: dept.name,
        counterId: assignedCounter.id,
        visitorName: visitorName || user.name,
        priority,
        priorityStatus: priority !== 'standard' ? 'pending' : 'none',
        checkedIn: Boolean(isWalkIn),
        checkInBeforeAhead: 10,
        status: 'waiting',
        noShowRisk: priority === 'standard' ? 0.12 : 0.04,
        bookedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        peopleAhead: ai.peopleAhead,
        estMinWait: ai.minWait,
        estMaxWait: ai.maxWait,
        intervalCoveragePct: 80,
        isWalkIn,
        bookedByLocal: !isWalkIn,
        rating: null,
        missedCount: 0,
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
          message: `[TEST SMS] QueueLess: Token ${tokenNumber} reserved at ${centre.name} (${assignedCounter.id}). ${isWalkIn ? 'Checked in.' : 'Check in on-site before fewer than 10 ahead.'}`,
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
    [centres, tokens, user.name, pushToast, refreshAnalytics]
  );

  const cancelToken = useCallback(
    async (tokenId) => {
      const target = tokens.find((tk) => tk.id === tokenId);
      if (!target) return;

      if (backendOnlineRef.current) {
        try {
          const result = await api.cancelToken(tokenId);
          if (result.centres) setCentres(result.centres);
          if (result.tokens) setTokens(result.tokens);
          if (activeUserTokenId === tokenId) setActiveUserTokenId(null);
          pushToast('Token Cancelled', `${target.tokenNumber} has been released.`, 'warning');
          refreshAnalytics();
          return;
        } catch (err) {
          pushToast('Cancel Failed', err.message, 'warning');
          return;
        }
      }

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
    [tokens, activeUserTokenId, pushToast, refreshAnalytics]
  );

  const advanceCounter = useCallback(
    async (centreId, counterId, outcome = 'completed') => {
      if (backendOnlineRef.current) {
        try {
          const result = await api.advanceCounter(centreId, counterId, outcome);
          if (result.centres) setCentres(result.centres);
          if (result.tokens) setTokens(result.tokens);
          const nextToken = result.nextToken;
          if (nextToken) {
            pushToast(
              outcome === 'no-show'
                ? `Marked ${nextToken.tokenNumber} No-Show`
                : `Now Serving ${nextToken.tokenNumber}`,
              `${nextToken.visitorName} at Counter ${counterId}`,
              outcome === 'no-show' ? 'warning' : 'info'
            );
          } else {
            pushToast(
              `Counter ${counterId} Advanced`,
              'Queue count updated & AI recalculated.',
              'info'
            );
          }
          refreshAnalytics();
          return;
        } catch (err) {
          pushToast('Action Failed', err.message, 'warning');
          return;
        }
      }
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
    [tokens, activeUserTokenId, pushToast, refreshAnalytics]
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

  const checkInToken = useCallback(
    async (tokenId) => {
      if (backendOnlineRef.current) {
        try {
          const res = await api.checkInToken(tokenId);
          if (res.tokens) setTokens(res.tokens);
          pushToast('Checked In On-Site', 'Token is now active in the live queue.', 'success');
          return;
        } catch (err) {
          pushToast('Check-In Failed', err.message, 'warning');
          return;
        }
      }
      setTokens((prev) =>
        prev.map((tk) => (tk.id === tokenId ? { ...tk, checkedIn: true } : tk))
      );
      pushToast('Checked In On-Site', 'Token is now active in the live queue.', 'success');
    },
    [pushToast]
  );

  const approvePriority = useCallback(
    async (tokenId, approved) => {
      if (backendOnlineRef.current) {
        try {
          const res = await api.setTokenPriority(tokenId, approved);
          if (res.tokens) setTokens(res.tokens);
          pushToast(
            approved ? 'Priority Approved' : 'Priority Declined',
            approved
              ? 'Staff verified eligibility; token moved to priority lane.'
              : 'Token remains in the standard queue.',
            approved ? 'success' : 'info'
          );
          return;
        } catch (err) {
          pushToast('Priority Update Failed', err.message, 'warning');
          return;
        }
      }
      setTokens((prev) =>
        prev.map((tk) =>
          tk.id === tokenId
            ? {
                ...tk,
                priorityStatus: approved ? 'approved' : 'none',
                priority: approved ? tk.priority : 'standard',
              }
            : tk
        )
      );
      pushToast(
        approved ? 'Priority Approved' : 'Priority Declined',
        approved
          ? 'Staff verified eligibility; token moved to priority lane.'
          : 'Token remains in the standard queue.',
        approved ? 'success' : 'info'
      );
    },
    [pushToast]
  );

  const requeueMissedToken = useCallback(
    async (tokenId) => {
      if (backendOnlineRef.current) {
        try {
          const res = await api.requeueToken(tokenId);
          if (res.tokens) setTokens(res.tokens);
          pushToast(
            'Missed Turn Re-Queued',
            'Patient placed 3 spots later so the counter stays moving.',
            'info'
          );
          return;
        } catch (err) {
          pushToast('Re-Queue Failed', err.message, 'warning');
          return;
        }
      }
      setTokens((prev) => {
        const target = prev.find((tk) => tk.id === tokenId);
        if (!target) return prev;
        const others = prev.filter((tk) => tk.id !== tokenId);
        const sameCentreWaiting = others.filter(
          (tk) => tk.centreId === target.centreId && tk.status === 'waiting'
        );
        const insertAfterCount = Math.min(3, sameCentreWaiting.length);
        const updated = {
          ...target,
          status: 'waiting',
          checkedIn: true,
          peopleAhead: insertAfterCount,
          missedCount: (target.missedCount || 0) + 1,
        };
        // Insert 2–3 places later without stalling the counter
        let seen = 0;
        let inserted = false;
        const result = [];
        for (const tk of others) {
          result.push(tk);
          if (tk.centreId === target.centreId && tk.status === 'waiting') {
            seen += 1;
            if (!inserted && seen >= insertAfterCount) {
              result.push(updated);
              inserted = true;
            }
          }
        }
        if (!inserted) result.push(updated);
        return result;
      });
      pushToast(
        'Missed Turn Re-Queued',
        'Patient placed 3 spots later so the counter stays moving.',
        'info'
      );
    },
    [pushToast]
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

  const toggleCounterStatus = useCallback(
    async (centreId, counterId) => {
      if (backendOnlineRef.current) {
        try {
          const result = await api.toggleCounter(centreId, counterId);
          if (result.centres) setCentres(result.centres);
          return;
        } catch (err) {
          pushToast('Toggle Failed', err.message, 'warning');
          return;
        }
      }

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
    },
    [pushToast]
  );

  const verifyTokenRemote = useCallback(
    async (code) => {
      if (backendOnlineRef.current) {
        try {
          const res = await api.verifyToken(code);
          return res.token;
        } catch {
          return null;
        }
      }
      return tokens.find((tk) => tk.tokenNumber.toUpperCase() === code.toUpperCase()) || null;
    },
    [tokens]
  );

  const addCounterToCentre = useCallback(
    async (centreId, counterName) => {
      if (!counterName.trim()) return;
      if (backendOnlineRef.current) {
        try {
          const res = await api.addCounter(centreId, counterName.trim());
          if (res.centres) setCentres(res.centres);
          pushToast('Counter Added', `${counterName.trim()} is now open.`, 'success');
          return;
        } catch (err) {
          pushToast('Counter Error', err.message, 'warning');
          return;
        }
      }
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
    async ({ name, category, address, avgServiceMins = 5, departmentName, prefix }) => {
      if (backendOnlineRef.current) {
        try {
          const res = await api.createCentre({
            name: name.trim(),
            category,
            address: address.trim(),
            avgServiceMins: Number(avgServiceMins) || 5,
            departmentName: (departmentName || 'General Service').trim(),
            prefix: (prefix || category.slice(0, 3)).toUpperCase(),
          });
          if (res.centres) setCentres(res.centres);
          pushToast('Service Centre Onboarded', `${name.trim()} is now live.`, 'success');
          return res.centre;
        } catch (err) {
          pushToast('Create Centre Failed', err.message, 'warning');
          return null;
        }
      }
      const id = `${category}-${Date.now().toString().slice(-4)}`;
      const cleanPrefix = (prefix || category.slice(0, 3)).toUpperCase();
      const newCentre = {
        id,
        name: name.trim(),
        category,
        address: address.trim(),
        distanceKm: 1.5,
        lat: 18.524,
        lng: 73.852,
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
    async (centreId, updates) => {
      if (backendOnlineRef.current) {
        try {
          const res = await api.updateCentre(centreId, updates);
          if (res.centres) setCentres(res.centres);
          pushToast('Platform Updated', 'Service centre details saved.', 'success');
          return;
        } catch (err) {
          pushToast('Update Failed', err.message, 'warning');
          return;
        }
      }
      setCentres((prev) =>
        prev.map((c) => (c.id === centreId ? { ...c, ...updates } : c))
      );
      pushToast('Platform Updated', 'Service centre details saved.', 'success');
    },
    [pushToast]
  );

  const deleteServiceCentre = useCallback(
    async (centreId) => {
      if (backendOnlineRef.current) {
        try {
          const res = await api.deleteCentre(centreId);
          if (res.centres) setCentres(res.centres);
          setCentreAdmins((prev) => prev.filter((a) => a.centreId !== centreId));
          pushToast('Platform Deleted', 'Service centre removed.', 'warning');
          return;
        } catch (err) {
          pushToast('Delete Failed', err.message, 'warning');
          return;
        }
      }
      setCentres((prev) => prev.filter((c) => c.id !== centreId));
      setCentreAdmins((prev) => prev.filter((a) => a.centreId !== centreId));
      pushToast('Platform Deleted', 'Service centre removed.', 'warning');
    },
    [pushToast]
  );

  const addDepartmentToCentre = useCallback(
    async (centreId, { name, prefix, avgMins }) => {
      if (!name?.trim()) return;
      const cleanPrefix = (prefix || name.slice(0, 3)).toUpperCase();
      if (backendOnlineRef.current) {
        try {
          const res = await api.addDepartment(centreId, {
            name: name.trim(),
            prefix: cleanPrefix,
            avgMins: Number(avgMins) || 5,
          });
          if (res.centres) setCentres(res.centres);
          pushToast('Service Added', `${name.trim()} is now available to citizens.`, 'success');
          return;
        } catch (err) {
          pushToast('Add Service Failed', err.message, 'warning');
          return;
        }
      }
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
    async (centreId, deptId, updates) => {
      if (backendOnlineRef.current) {
        try {
          const res = await api.updateDepartment(centreId, deptId, updates);
          if (res.centres) setCentres(res.centres);
          pushToast('Service Updated', 'Service details saved.', 'success');
          return;
        } catch (err) {
          pushToast('Update Failed', err.message, 'warning');
          return;
        }
      }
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
    async (centreId, deptId) => {
      if (backendOnlineRef.current) {
        try {
          const res = await api.deleteDepartment(centreId, deptId);
          if (res.centres) setCentres(res.centres);
          pushToast('Service Removed', 'Service removed from this centre.', 'warning');
          return;
        } catch (err) {
          pushToast('Delete Failed', err.message, 'warning');
          return;
        }
      }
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
    async (centreId, counterId) => {
      if (backendOnlineRef.current) {
        try {
          const res = await api.deleteCounter(centreId, counterId);
          if (res.centres) setCentres(res.centres);
          pushToast('Counter Removed', 'Counter deleted from centre.', 'warning');
          return;
        } catch (err) {
          pushToast('Delete Failed', err.message, 'warning');
          return;
        }
      }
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
        isAuthenticated,
        authLoading,
        toasts,
        pushToast,
        smsLog,
        requestAlertsPermission,
        analytics,
        connectionStatus,
        dbMode,
        authMode,
        bookToken,
        cancelToken,
        checkInToken,
        approvePriority,
        requeueMissedToken,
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
        verifyTokenRemote,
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
