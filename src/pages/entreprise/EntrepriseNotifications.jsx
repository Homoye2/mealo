import { Bell, Check, Trash2, AlertCircle, Info, CheckCircle, CreditCard, RefreshCw, Users } from 'lucide-react';
import EntrepriseLayout from '../../components/EntrepriseLayout';
import { useEntrepriseNotifications } from '../../contexts/EntrepriseNotificationContext';

const SUBTYPE_BADGE = {
  PAIEMENT:       { label: 'Paiement',     cls: 'bg-purple-100 text-purple-700' },
  RECHARGEMENT:   { label: 'Rechargement', cls: 'bg-blue-100 text-blue-700' },
  NOUVEAU_SALARIE:{ label: 'Nouveau salarié', cls: 'bg-green-100 text-green-700' },
};

const TYPE_ICON = {
  success: <CheckCircle className="w-5 h-5 text-green-500" />,
  warning: <AlertCircle className="w-5 h-5 text-yellow-500" />,
  error:   <AlertCircle className="w-5 h-5 text-red-500" />,
  info:    <Info className="w-5 h-5 text-blue-500" />,
};

const TYPE_BG = {
  success: 'bg-green-50 dark:bg-green-900/20',
  warning: 'bg-yellow-50 dark:bg-yellow-900/20',
  error:   'bg-red-50 dark:bg-red-900/20',
  info:    'bg-blue-50 dark:bg-blue-900/20',
};

function formatTime(isoString) {
  const date = new Date(isoString);
  const diff = Math.floor((Date.now() - date) / 1000);
  if (diff < 60) return 'À l\'instant';
  if (diff < 3600) return `Il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `Il y a ${Math.floor(diff / 3600)}h`;
  if (diff < 172800) return 'Hier';
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

export default function EntrepriseNotifications() {
  const { notifications, unreadCount, markAsRead, markAllAsRead, deleteNotification } = useEntrepriseNotifications();

  const nonLues = notifications.filter(n => !n.read);
  const lues = notifications.filter(n => n.read);

  return (
    <EntrepriseLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Notifications</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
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
            <p className="text-sm text-gray-400 mt-1">Les activités de votre entreprise apparaîtront ici</p>
          </div>
        ) : (
          <>
            {nonLues.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider px-1">
                  Non lues ({nonLues.length})
                </p>
                {nonLues.map(n => <NotifCard key={n.id} notif={n} onRead={markAsRead} onDelete={deleteNotification} />)}
              </div>
            )}
            {lues.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider px-1">
                  Lues ({lues.length})
                </p>
                {lues.map(n => <NotifCard key={n.id} notif={n} onRead={markAsRead} onDelete={deleteNotification} />)}
              </div>
            )}
          </>
        )}
      </div>
    </EntrepriseLayout>
  );
}

function NotifCard({ notif, onRead, onDelete }) {
  const subBadge = SUBTYPE_BADGE[notif.subType];
  return (
    <div className={`card transition-all ${!notif.read ? 'border-l-4 border-primary-500 bg-primary-50/30 dark:bg-primary-900/10' : 'opacity-80'}`}>
      <div className="flex items-start gap-3">
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${TYPE_BG[notif.type] || TYPE_BG.info}`}>
          {TYPE_ICON[notif.type] || TYPE_ICON.info}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-0.5">
            <span className="font-semibold text-sm text-gray-900 dark:text-gray-100">{notif.title}</span>
            {subBadge && (
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${subBadge.cls}`}>{subBadge.label}</span>
            )}
            {!notif.read && <span className="w-2 h-2 bg-primary-500 rounded-full flex-shrink-0" />}
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 leading-snug">{notif.message}</p>
          <p className="text-xs text-gray-400 mt-1">{formatTime(notif.time)}</p>
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          {!notif.read && (
            <button onClick={() => onRead(notif.id)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors" title="Marquer comme lu">
              <Check className="w-4 h-4 text-gray-500" />
            </button>
          )}
          <button onClick={() => onDelete(notif.id)} className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors" title="Supprimer">
            <Trash2 className="w-4 h-4 text-red-500" />
          </button>
        </div>
      </div>
    </div>
  );
}
