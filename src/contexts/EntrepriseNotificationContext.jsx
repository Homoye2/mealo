import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { entrepriseActiviteService } from '../services/entrepriseActiviteService';
import { authService } from '../services/authService';

const EntrepriseNotificationContext = createContext(null);

const STORAGE_KEY = 'mealo_entreprise_notifications';
const SEEN_KEY = 'mealo_entreprise_seen_activites';
const PREFS_KEY = 'mealo_entreprise_notif_prefs';
const POLL_INTERVAL = 30000;

const DEFAULT_PREFS = {
  enabled: false,
  paiements: true,
  rechargements: true,
  nouveauxSalaries: true,
  actionsEntreprise: true,
  showToast: true,
};

function loadPrefs() {
  try {
    const stored = localStorage.getItem(PREFS_KEY);
    return stored ? { ...DEFAULT_PREFS, ...JSON.parse(stored) } : DEFAULT_PREFS;
  } catch {
    return DEFAULT_PREFS;
  }
}

export function EntrepriseNotificationProvider({ children }) {
  const [notifications, setNotifications] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch { return []; }
  });

  const [toasts, setToasts] = useState([]);
  const [prefs, setPrefs] = useState(loadPrefs);
  const seenIds = useRef(new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || '[]')));
  const lastPollRef = useRef(null);

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications)); }, [notifications]);
  useEffect(() => { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); }, [prefs]);

  const updatePrefs = useCallback((updates) => {
    setPrefs(prev => ({ ...prev, ...updates }));
  }, []);

  const showToast = useCallback((notif, prefsSnap) => {
    if (!prefsSnap.enabled || !prefsSnap.showToast) return;
    const toastId = notif.id;
    setToasts(prev => [...prev, { ...notif, toastId }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.toastId !== toastId)), 5000);
  }, []);

  const isAllowed = useCallback((activite, prefsSnap) => {
    if (!prefsSnap.enabled) return false;
    const { subType } = activite;
    if (subType === 'PAIEMENT' && !prefsSnap.paiements) return false;
    if (subType === 'RECHARGEMENT' && !prefsSnap.rechargements) return false;
    if (subType === 'NOUVEAU_SALARIE' && !prefsSnap.nouveauxSalaries) return false;
    return true;
  }, []);

  const addNotification = useCallback((type, title, message) => {
    const notif = {
      id: Date.now().toString() + Math.random().toString(36).slice(2),
      type, title, message,
      time: new Date().toISOString(),
      read: false,
      source: 'manual',
    };
    setNotifications(prev => [notif, ...prev].slice(0, 100));
    setPrefs(currentPrefs => {
      if (currentPrefs.enabled && currentPrefs.actionsEntreprise && currentPrefs.showToast) {
        const toastId = notif.id;
        setToasts(prev => [...prev, { ...notif, toastId }]);
        setTimeout(() => setToasts(prev => prev.filter(t => t.toastId !== toastId)), 4000);
      }
      return currentPrefs;
    });
  }, []);

  const addFromActivite = useCallback((activite, prefsSnap) => {
    if (seenIds.current.has(activite.id)) return;
    seenIds.current.add(activite.id);
    const arr = Array.from(seenIds.current).slice(-500);
    localStorage.setItem(SEEN_KEY, JSON.stringify(arr));

    const notif = {
      id: `act-${activite.id}-${Date.now()}`,
      type: activite.type,
      title: getTitleFromActivite(activite),
      message: activite.description,
      time: activite.date,
      read: false,
      source: 'activite',
      acteurType: activite.acteurType,
      subType: activite.subType,
      meta: activite.meta,
    };
    setNotifications(prev => [notif, ...prev].slice(0, 100));
    if (isAllowed(activite, prefsSnap)) showToast(notif, prefsSnap);
  }, [isAllowed, showToast]);

  const pollActivites = useCallback(async (prefsSnap) => {
    const user = authService.getCurrentUser();
    if (!user || user.role !== 'ENTREPRISE') return;
    if (!prefsSnap.enabled) return;
    try {
      const since = lastPollRef.current;
      const data = await entrepriseActiviteService.getActivites(since);
      if (data?.activites?.length > 0) {
        [...data.activites].reverse().forEach(a => addFromActivite(a, prefsSnap));
      }
      lastPollRef.current = new Date().toISOString();
    } catch (err) {
      console.debug('Poll entreprise activités échoué:', err?.message);
    }
  }, [addFromActivite]);

  useEffect(() => {
    const user = authService.getCurrentUser();
    if (!user || user.role !== 'ENTREPRISE') return;
    if (!prefs.enabled) return;
    const snap = prefs;
    pollActivites(snap);
    const interval = setInterval(() => pollActivites(snap), POLL_INTERVAL);
    return () => clearInterval(interval);
  }, [prefs.enabled, pollActivites]);

  const markAsRead = useCallback((id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const deleteNotification = useCallback((id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const dismissToast = useCallback((toastId) => {
    setToasts(prev => prev.filter(t => t.toastId !== toastId));
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <EntrepriseNotificationContext.Provider value={{
      notifications, toasts, unreadCount, prefs, updatePrefs,
      addNotification, markAsRead, markAllAsRead, deleteNotification, dismissToast,
    }}>
      {children}
    </EntrepriseNotificationContext.Provider>
  );
}

function getTitleFromActivite(activite) {
  const { subType } = activite;
  if (subType === 'PAIEMENT') return 'Paiement effectué';
  if (subType === 'RECHARGEMENT') return 'Rechargement de compte';
  if (subType === 'NOUVEAU_SALARIE') return 'Nouveau salarié';
  return 'Activité';
}

export function useEntrepriseNotifications() {
  const ctx = useContext(EntrepriseNotificationContext);
  if (!ctx) throw new Error('useEntrepriseNotifications must be used within EntrepriseNotificationProvider');
  return ctx;
}
