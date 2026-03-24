import { Bell, Check, Trash2, AlertCircle, Info, CheckCircle, Building2, Utensils, Users, DollarSign, RefreshCw } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { useNotifications } from '../../contexts/NotificationContext';

const ACTEUR_BADGE = {
  SALARIE:    { label: 'Salarié',    cls: 'bg-blue-100 text-blue-700' },
  ENTREPRISE: { label: 'Entreprise', cls: 'bg-purple-100 text-purple-700' },
  RESTAURANT: { label: 'Restaurant', cls: 'bg-orange-100 text-orange-700' },
};

const SUBTYPE_BADGE = {
  PAIEMENT:     { label: 'Paiement',     cls: 'bg-green-100 text-green-700' },
  RECHARGEMENT: { label: 'Rechargement', cls: 'bg-blue-100 text-blue-700' },
};

const TYPE_ICON = {
  success: <CheckCircle className="w-5 h-5 text-secondary-500" />,
  warning: <AlertCircle className="w-5 h-5 text-yellow-500" />,
  error:   <AlertCircle className="w-5 h-5 text-red-500" />,
  info:    <Info className="w-5 h-5 text-blue-500" />,
};

const TYPE_BG = {
  success: 'bg-secondary-50',
  warning: 'bg-yellow-50',
  error:   'bg-red-50',
  info:    'bg-blue-50',
};

function formatTime(isoString) {
  const date = new Date(isoString);
  const now = new Date();
  const diff = Math.floor((now - date) / 1000);

  if (diff < 60)     return 'À l\'instant';
  if (diff < 3600)   return `Il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400)  return `Il y a ${Math.floor(diff / 3600)}h`;
  if (diff < 172800) return 'Hier';
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

export default function AdminNotifications() {
  const { notifications, unreadCount, markAsRead, markAllAsRead, deleteNotification } = useNotifications();

  const grouped = {
    nonLues: notifications.filter(n => !n.read),
    lues: notifications.filter(n => n.read),
  };

  return (
    <AdminLayout>
      <div className="space-y-6 ">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Notifications</h1>
            <p className="text-sm text-gray-500 mt-1">
              {unreadCount > 0
                ? `${unreadCount} notification${unreadCount > 1 ? 's' : ''} non lue${unreadCount > 1 ? 's' : ''}`
                : 'Tout est à jour'}
            </p>
          </div>
          {unreadCount > 0 && (
            <button onClick={markAllAsRead} className="btn-secondary flex items-center gap-2 self-start">
              <Check className="w-4 h-4" />
              Tout marquer comme lu
            </button>
          )}
        </div>

        {notifications.length === 0 ? (
          <div className="card text-center py-16">
            <Bell className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">Aucune notification</p>
            <p className="text-sm text-gray-400 mt-1">Les activités des utilisateurs apparaîtront ici</p>
          </div>
        ) : (
          <>
            {/* Non lues */}
            {grouped.nonLues.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-1">
                  Non lues ({grouped.nonLues.length})
                </p>
                {grouped.nonLues.map(n => (
                  <NotifCard key={n.id} notif={n} onRead={markAsRead} onDelete={deleteNotification} />
                ))}
              </div>
            )}

            {/* Lues */}
            {grouped.lues.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-1">
                  Lues ({grouped.lues.length})
                </p>
                {grouped.lues.map(n => (
                  <NotifCard key={n.id} notif={n} onRead={markAsRead} onDelete={deleteNotification} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </AdminLayout>
  );
}

function NotifCard({ notif, onRead, onDelete }) {
  const badge = ACTEUR_BADGE[notif.acteurType];
  const subBadge = SUBTYPE_BADGE[notif.subType];

  return (
    <div className={`card transition-all ${!notif.read ? 'border-l-4 border-primary-500 bg-primary-50/30 dark:bg-primary-900/10' : 'opacity-80'}`}>
      <div className="flex items-start gap-3">
        {/* Icône type */}
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${TYPE_BG[notif.type] || TYPE_BG.info}`}>
          {TYPE_ICON[notif.type] || TYPE_ICON.info}
        </div>

        {/* Contenu */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-0.5">
            <span className="font-semibold text-sm text-gray-900 dark:text-gray-100">{notif.title}</span>
            {subBadge && (
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${subBadge.cls}`}>
                {subBadge.label}
              </span>
            )}
            {badge && !subBadge && (
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${badge.cls}`}>
                {badge.label}
              </span>
            )}
            {!notif.read && (
              <span className="w-2 h-2 bg-primary-500 rounded-full flex-shrink-0" />
            )}
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 leading-snug">{notif.message}</p>
          <p className="text-xs text-gray-400 mt-1">{formatTime(notif.time)}</p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 flex-shrink-0">
          {!notif.read && (
            <button
              onClick={() => onRead(notif.id)}
              className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              title="Marquer comme lu"
            >
              <Check className="w-4 h-4 text-gray-500" />
            </button>
          )}
          <button
            onClick={() => onDelete(notif.id)}
            className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
            title="Supprimer"
          >
            <Trash2 className="w-4 h-4 text-red-500" />
          </button>
        </div>
      </div>
    </div>
  );
}
