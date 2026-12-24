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

export function QueueProvider({ children }) {
  const [centres, setCentres] = useState(
    SERVICE_CENTRES.map((c) => ({ ...c, active: true }))
  );
  const [centreAdmins, setCentreAdmins] = useState(INITIAL_CENTRE_ADMINS);
  const [tokens, setTokens] = useState(INITIAL_QUEUE_TOKENS);
  const [activeUserTokenId, setActiveUserTokenId] = useState(null);
  const [role, setRole] = useState('citizen'); // 'citizen' | 'admin' | 'super_admin' | 'analytics' | 'kiosk'
  const [lang, setLang] = useState('en');
  const [user, setUser] = useState({
    name: 'Aarav Sharma',
    email: 'aarav.sharma@queueless.in',
    provider: isSupabaseConfigured ? 'Supabase Auth' : 'Demo Mode (Supabase Ready)',
    authRole: 'citizen',
    assignedCentreId: 'hosp-1',
  });
  const [isAuthenticated, setIsAuthenticated] = useState(!isSupabaseConfigured);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [toasts, setToasts] = useState([]);
  const [smsLog, setSmsLog] = useState([
    {
      id: 'sms-1',
      time: '09:12 AM',
      to: 'Ramesh Kulkarni',
      message:
        'QueueLess: Token OPD-017 confirmed at District Civil Hospital (Counter C2). Est. wait: 8-12 mins.',
    },
  ]);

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
          pushToast('Booking Error', err.message, 'warning');
          return null;
        }
      }

      // Local fallback when backend is offline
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
              return { ...tk, status: outcome === 'no-show' ? 'no-show' : 'serving' };
            }
            if (tk.status === 'waiting' && tk.centreId === centreId) {
              const newAhead = Math.max(0, (tk.peopleAhead ?? 3) - 1);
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
    [tokens, pushToast, refreshAnalytics]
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

  // Centre Admin: add a new counter to their assigned centre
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

  // Super Admin: onboard a new service centre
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

  // Super Admin: toggle centre active/paused
  const toggleCentreActive = useCallback(
    (centreId) => {
      setCentres((prev) =>
        prev.map((c) => (c.id === centreId ? { ...c, active: !c.active } : c))
      );
      pushToast('Centre Status Updated', 'Visibility updated for citizens.', 'info');
    },
    [pushToast]
  );

  // Super Admin: add a scoped centre admin
  const addCentreAdmin = useCallback(
    ({ name, email, centreId }) => {
      const centre = centres.find((c) => c.id === centreId);
      const newAdmin = {
        id: `adm-${Date.now()}`,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        centreId,
      };
      setCentreAdmins((prev) => [newAdmin, ...prev]);
      pushToast(
        'Centre Admin Added',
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
        analytics,
        connectionStatus,
        dbMode,
        authMode,
        bookToken,
        cancelToken,
        advanceCounter,
        toggleCounterStatus,
        addCounterToCentre,
        addServiceCentre,
        toggleCentreActive,
        addCentreAdmin,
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
