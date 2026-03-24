import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { activiteService } from '../services/activiteService';
import { authService } from '../services/authService';

const NotificationContext = createContext(null);

const STORAGE_KEY = 'mealo_notifications';
const SEEN_KEY = 'mealo_seen_activites';
const PREFS_KEY = 'mealo_notif_prefs';
const POLL_INTERVAL = 30000;

// Préférences par défaut — toutes désactivées jusqu'à ce que l'admin les active
const DEFAULT_PREFS = {
  enabled: false,          // switch global — maître de tout
  transactions: true,      // toutes les transactions (paiements + rechargements)
  paiements: true,         // transactions paiement salarié
  rechargements: true,     // rechargements entreprise
  nouveauxSalaries: true,  // nouveau salarié ajouté
  nouvellesEntreprises: true,
  nouveauxRestaurants: true,
  actionsAdmin: true,      // créations/modifs/suppressions faites par l'admin lui-même
  showToast: true,         // afficher les popups toast
};

function loadPrefs() {
  try {
    const stored = localStorage.getItem(PREFS_KEY);
    return stored ? { ...DEFAULT_PREFS, ...JSON.parse(stored) } : DEFAULT_PREFS;
  } catch {
    return DEFAULT_PREFS;
  }
}

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [toasts, setToasts] = useState([]);
  const [prefs, setPrefs] = useState(loadPrefs);

  const seenIds = useRef(new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || '[]')));
  const lastPollRef = useRef(null);

  // Persister notifications
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
  }, [notifications]);

  // Persister prefs
  useEffect(() => {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  }, [prefs]);

  // ─── Mettre à jour les préférences ──────────────────────────────────────────
  const updatePrefs = useCallback((updates) => {
    setPrefs(prev => ({ ...prev, ...updates }));
  }, []);

  // ─── Afficher un toast (respecte les prefs) ─────────────────────────────────
  const showToast = useCallback((notif, prefsSnapshot) => {
    if (!prefsSnapshot.enabled || !prefsSnapshot.showToast) return;

    const toastId = notif.id;
    setToasts(prev => [...prev, { ...notif, toastId }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.toastId !== toastId));
    }, 5000);
  }, []);

  // ─── Vérifier si une activité est autorisée par les prefs ───────────────────
  const isAllowed = useCallback((activite, prefsSnapshot) => {
    if (!prefsSnapshot.enabled) return false;

    const subType = activite.subType; // 'PAIEMENT' | 'RECHARGEMENT' | undefined
    const desc = activite.description || '';

    // Transactions : vérifier le switch global transactions d'abord
    if (subType === 'PAIEMENT' || desc.includes('payé')) {
      if (!prefsSnapshot.transactions) return false;
      if (!prefsSnapshot.paiements) return false;
    }
    if (subType === 'RECHARGEMENT' || desc.includes('Rechargement')) {
      if (!prefsSnapshot.transactions) return false;
      if (!prefsSnapshot.rechargements) return false;
    }
    if (desc.includes('Nouveau salarié') && !prefsSnapshot.nouveauxSalaries) return false;
    if (desc.includes('Nouvelle entreprise') && !prefsSnapshot.nouvellesEntreprises) return false;
    if (desc.includes('Nouveau restaurant') && !prefsSnapshot.nouveauxRestaurants) return false;
    return true;
  }, []);

  // ─── Ajouter une notification manuelle (actions admin) ──────────────────────
  const addNotification = useCallback((type, title, message) => {
    const notif = {
      id: Date.now().toString() + Math.random().toString(36).slice(2),
      type,
      title,
      message,
      time: new Date().toISOString(),
      read: false,
      source: 'manual',
    };

    // Toujours stocker (historique), mais toast seulement si prefs.actionsAdmin + enabled
    setNotifications(prev => [notif, ...prev].slice(0, 100));

    setPrefs(currentPrefs => {
      if (currentPrefs.enabled && currentPrefs.actionsAdmin && currentPrefs.showToast) {
        const toastId = notif.id;
        setToasts(prev => [...prev, { ...notif, toastId }]);
        setTimeout(() => {
          setToasts(prev => prev.filter(t => t.toastId !== toastId));
        }, 4000);
      }
      return currentPrefs; // pas de changement
    });
  }, []);

  // ─── Ajouter depuis une activité backend ────────────────────────────────────
  const addFromActivite = useCallback((activite, prefsSnapshot) => {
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

    // Stocker toujours dans l'historique
    setNotifications(prev => [notif, ...prev].slice(0, 100));

    // Toast seulement si autorisé
    if (isAllowed(activite, prefsSnapshot)) {
      showToast(notif, prefsSnapshot);
    }
  }, [isAllowed, showToast]);

  // ─── Polling des activités backend ──────────────────────────────────────────
  const pollActivites = useCallback(async (prefsSnapshot) => {
    const user = authService.getCurrentUser();
    if (!user || user.role !== 'ADMIN') return;
    if (!prefsSnapshot.enabled) return; // polling désactivé si notifs off

    try {
      const since = lastPollRef.current;
      const data = await activiteService.getActivites(since);

      if (data?.activites?.length > 0) {
        const sorted = [...data.activites].reverse();
        sorted.forEach(activite => addFromActivite(activite, prefsSnapshot));
      }

      lastPollRef.current = new Date().toISOString();
    } catch (err) {
      console.debug('Poll activités échoué:', err?.message);
    }
  }, [addFromActivite]);

  // Démarrer/arrêter le polling selon prefs.enabled
  useEffect(() => {
    const user = authService.getCurrentUser();
    if (!user || user.role !== 'ADMIN') return;

    // Snapshot des prefs au moment du démarrage
    const prefsSnapshot = prefs;

    if (!prefsSnapshot.enabled) return; // ne pas démarrer si désactivé

    // Premier poll immédiat
    pollActivites(prefsSnapshot);

    const interval = setInterval(() => pollActivites(prefsSnapshot), POLL_INTERVAL);
    return () => clearInterval(interval);
  }, [prefs.enabled, pollActivites]); // redémarre si enabled change

  // ─── Actions ────────────────────────────────────────────────────────────────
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
    <NotificationContext.Provider value={{
      notifications,
      toasts,
      unreadCount,
      prefs,
      updatePrefs,
      addNotification,
      markAsRead,
      markAllAsRead,
      deleteNotification,
      dismissToast,
    }}>
      {children}
    </NotificationContext.Provider>
  );
}

function getTitleFromActivite(activite) {
  const desc = activite.description || '';
  if (desc.includes('payé')) return 'Paiement effectué';
  if (desc.includes('Rechargement')) return 'Rechargement de compte';
  if (desc.includes('Nouveau salarié')) return 'Nouveau salarié';
  if (desc.includes('Nouvelle entreprise')) return 'Nouvelle entreprise';
  if (desc.includes('Nouveau restaurant')) return 'Nouveau restaurant';
  const actor = { SALARIE: 'Salarié', ENTREPRISE: 'Entreprise', RESTAURANT: 'Restaurant' }[activite.acteurType] || 'Activité';
  return `Activité ${actor}`;
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used within NotificationProvider');
  return ctx;
}
