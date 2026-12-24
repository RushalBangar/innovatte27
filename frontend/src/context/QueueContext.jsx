import React, { createContext, useContext, useState, useCallback } from 'react';
import {
  SERVICE_CENTRES,
  INITIAL_QUEUE_TOKENS,
  predictWaitAndCounter,
} from '../data/mockData';
import { TRANSLATIONS } from '../data/translations';

const QueueContext = createContext(null);

export function QueueProvider({ children }) {
  const [centres, setCentres] = useState(SERVICE_CENTRES);
  const [tokens, setTokens] = useState(INITIAL_QUEUE_TOKENS);
  const [activeUserTokenId, setActiveUserTokenId] = useState(null);
  const [role, setRole] = useState('citizen'); // 'citizen' | 'admin' | 'analytics' | 'kiosk'
  const [lang, setLang] = useState('en');
  const [user, setUser] = useState({
    name: 'Aarav Sharma',
    email: 'aarav.sharma@queueless.in',
    provider: 'Firebase OAuth',
  });
  const [toasts, setToasts] = useState([]);
  const [smsLog, setSmsLog] = useState([
    {
      id: 'sms-1',
      time: '09:12 AM',
      to: 'Ramesh Kulkarni',
      message: 'QueueLess: Token OPD-017 confirmed at District Civil Hospital (Counter C2). Est. wait: 16-21 mins.',
    },
  ]);

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const pushToast = useCallback((title, body, tone = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, title, body, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  }, []);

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
      // Find next waiting token for this centre/counter (prioritizing emergency > elderly/pwd > standard)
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
    [tokens, pushToast]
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

  const activeUserToken = tokens.find(
    (tk) => tk.id === activeUserTokenId && (tk.status === 'waiting' || tk.status === 'serving')
  );

  return (
    <QueueContext.Provider
      value={{
        centres,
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
        bookToken,
        cancelToken,
        advanceCounter,
        toggleCounterStatus,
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
