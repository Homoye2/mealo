import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Utensils, ArrowLeft, DollarSign, TrendingUp, Mail, Phone, MapPin,
  Calendar, CreditCard, Percent, Edit2, Check, X, CheckCircle, AlertCircle,
} from 'lucide-react';
import { restaurantService } from '../../services/restaurantService';
import AdminLayout from '../../components/AdminLayout';
import { useNotifications } from '../../contexts/NotificationContext';

const STATUT_STYLES = {
  ACTIF: 'bg-green-100 text-green-700',
  SUSPENDU: 'bg-amber-100 text-amber-700',
  DESACTIVE: 'bg-red-100 text-red-700',
  EN_ATTENTE: 'bg-gray-100 text-gray-700',
};

function CommissionEditor({ restaurant, onUpdate, onNotify }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(restaurant.commission ?? 6);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: 'success'|'error', msg }

  // Calcul en temps réel
  const commissionPreview = (restaurant.montantValidees || 0) * (value / 100);

  const handleSave = async () => {
    const num = parseFloat(value);
    if (isNaN(num) || num < 0 || num > 100) {
      setFeedback({ type: 'error', msg: 'Valeur invalide (0–100%)' });
      return;
    }
    setSaving(true);
    try {
      await restaurantService.updateCommission(restaurant.id, num);
      setFeedback({ type: 'success', msg: 'Commission mise à jour' });
      setEditing(false);
      onUpdate(num);
      onNotify('success', 'Commission modifiée', `La commission de ${restaurant.nom} a été fixée à ${num}%.`);
      setTimeout(() => setFeedback(null), 3000);
    } catch {
      setFeedback({ type: 'error', msg: 'Erreur lors de la mise à jour' });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setValue(restaurant.commission ?? 6);
    setEditing(false);
    setFeedback(null);
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 bg-purple-100 rounded-lg flex items-center justify-center">
            <Percent className="w-5 h-5 text-purple-600" />
          </div>
          <h2 className="text-base font-semibold text-gray-900">Commission</h2>
        </div>
        {!editing && (
          <button onClick={() => setEditing(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <Edit2 className="w-4 h-4" />
            Modifier
          </button>
        )}
      </div>

      {feedback && (
        <div className={`flex items-center gap-2 p-3 rounded-lg mb-4 text-sm ${feedback.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
          {feedback.type === 'success'
            ? <CheckCircle className="w-4 h-4 flex-shrink-0" />
            : <AlertCircle className="w-4 h-4 flex-shrink-0" />}
          {feedback.msg}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Taux */}
        <div className="bg-purple-50 rounded-xl p-4">
          <p className="text-xs text-black font-medium mb-2">Taux de commission</p>
          {editing ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <input
                  type="number" min="0" max="100" step="0.1"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  className="w-24 px-3 py-2 text-lg font-bold border-2 border-purple-300 rounded-lg focus:outline-none focus:border-purple-500 bg-white"
                  autoFocus
                />
                <span className="text-lg font-bold text-black">%</span>
              </div>
              <div className="flex gap-2">
                <button onClick={handleSave} disabled={saving}
                  className="flex items-center gap-1 px-3 py-1.5 bg-purple-600 text-white text-sm rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors">
                  <Check className="w-3.5 h-3.5" />
                  {saving ? 'Sauvegarde...' : 'Valider'}
                </button>
                <button onClick={handleCancel}
                  className="flex items-center gap-1 px-3 py-1.5 bg-gray-100 text-gray-600 text-sm rounded-lg hover:bg-gray-200 transition-colors">
                  <X className="w-3.5 h-3.5" />
                  Annuler
                </button>
              </div>
            </div>
          ) : (
            <p className="text-3xl font-bold text-black">{restaurant.commission ?? 6}%</p>
          )}
        </div>

        {/* Montant validé */}
        <div className="bg-green-50 rounded-xl p-4">
          <p className="text-xs text-black font-medium mb-2">Montant validé (base de calcul)</p>
          <p className="text-2xl font-bold text-[#000000]">
            {((restaurant.montantValidees || 0) / 1000).toFixed(1)}K
          </p>
          <p className="text-xs text-black mt-1">FCFA</p>
        </div>

        {/* Commission gagnée */}
        <div className="bg-amber-50 rounded-xl p-4">
          <p className="text-xs text-black font-medium mb-2">
            Commission {editing ? `(aperçu à ${parseFloat(value) || 0}%)` : 'gagnée'}
          </p>
          <p className="text-2xl font-bold text-amber-700">
            {editing
              ? (commissionPreview / 1000).toFixed(1) + 'K'
              : ((restaurant.commissionGagnee || 0) / 1000).toFixed(1) + 'K'
            }
          </p>
          <p className="text-xs text-black mt-1">FCFA</p>
          {editing && (
            <p className="text-xs text-black mt-1">
              = {(restaurant.montantValidees || 0).toLocaleString()} × {parseFloat(value) || 0}%
            </p>
          )}
        </div>
      </div>

      {/* Presets rapides */}
      {editing && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <p className="text-xs text-gray-500 mb-2">Valeurs rapides :</p>
          <div className="flex flex-wrap gap-2">
            {[3, 5, 6, 8, 10, 12, 15].map(v => (
              <button key={v} onClick={() => setValue(v)}
                className={`px-3 py-1 text-sm rounded-full border transition-colors ${parseFloat(value) === v ? 'bg-purple-600 text-white border-purple-600' : 'bg-white text-gray-600 border-gray-200 hover:border-purple-300'}`}>
                {v}%
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminRestaurantDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addNotification } = useNotifications();
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadRestaurant(); }, [id]);

  const loadRestaurant = async () => {
    try {
      const data = await restaurantService.getById(id);
      setRestaurant(data);
    } catch (error) {
      console.error('Erreur chargement restaurant:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCommissionUpdate = (newCommission) => {
    setRestaurant(prev => ({
      ...prev,
      commission: newCommission,
      commissionGagnee: (prev.montantValidees || 0) * (newCommission / 100),
    }));
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
        </div>
      </AdminLayout>
    );
  }

  if (!restaurant) {
    return (
      <AdminLayout>
        <div className="card text-center py-12">
          <p className="text-gray-500">Restaurant non trouvé</p>
          <button onClick={() => navigate('/admin/restaurants')} className="btn-primary mt-4">
            Retour à la liste
          </button>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/admin/restaurants')} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900">{restaurant.nom}</h1>
            <p className="text-sm text-gray-500 mt-1">Détails du restaurant</p>
          </div>
          <span className={`px-4 py-2 rounded-full text-sm font-medium ${STATUT_STYLES[restaurant.statut] || STATUT_STYLES.EN_ATTENTE}`}>
            {restaurant.statut}
          </span>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-blue-500" />
              </div>
              <p className="text-sm text-gray-600">Transactions</p>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">{restaurant.nombreTransactions || 0}</h3>
            <p className="text-xs text-gray-500 mt-1">{restaurant.nombreTransactionsValidees || 0} validées</p>
          </div>

          <div className="card">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-primary-500" />
              </div>
              <p className="text-sm text-gray-600">Montant Total</p>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">
              {((restaurant.montantTotal || 0) / 1000).toFixed(1)}K
            </h3>
            <p className="text-xs text-gray-500 mt-1">FCFA</p>
          </div>

          <div className="card">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-green-500" />
              </div>
              <p className="text-sm text-gray-600">Montant Validé</p>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">
              {((restaurant.montantValidees || 0) / 1000).toFixed(1)}K
            </h3>
            <p className="text-xs text-gray-500 mt-1">FCFA</p>
          </div>

          <div className="card">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <Percent className="w-5 h-5 text-purple-500" />
              </div>
              <p className="text-sm text-gray-600">Commission</p>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">
              {((restaurant.commissionGagnee || 0) / 1000).toFixed(1)}K
            </h3>
            <p className="text-xs text-gray-500 mt-1">{restaurant.commission ?? 6}% du validé</p>
          </div>
        </div>

        {/* Section Commission éditable */}
        <CommissionEditor restaurant={restaurant} onUpdate={handleCommissionUpdate} onNotify={addNotification} />

        {/* Informations générales */}
        <div className="card">
          <h2 className="text-base font-semibold text-gray-900 mb-5">Informations générales</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="flex items-start gap-3">
              <Utensils className="w-5 h-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-xs text-gray-500">Nom du restaurant</p>
                <p className="font-medium text-gray-900">{restaurant.nom}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-xs text-gray-500">Email</p>
                <p className="font-medium text-gray-900">{restaurant.email}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-xs text-gray-500">Téléphone</p>
                <p className="font-medium text-gray-900">{restaurant.telephone}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-xs text-gray-500">Adresse</p>
                <p className="font-medium text-gray-900">{restaurant.adresse}</p>
              </div>
            </div>
            {restaurant.rib && (
              <div className="flex items-start gap-3">
                <CreditCard className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-500">RIB</p>
                  <p className="font-medium text-gray-900">{restaurant.rib}</p>
                </div>
              </div>
            )}
            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
              <div>
                <p className="text-xs text-gray-500">Date de création</p>
                <p className="font-medium text-gray-900">
                  {new Date(restaurant.createdAt).toLocaleDateString('fr-FR')}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Dernières transactions */}
        {restaurant.dernieresTransactions?.length > 0 && (
          <div className="card">
            <h2 className="text-base font-semibold text-gray-900 mb-5">
              Dernières transactions ({restaurant.dernieresTransactions.length})
            </h2>

            {/* Mobile */}
            <div className="block md:hidden space-y-3">
              {restaurant.dernieresTransactions.map((t) => (
                <div key={t.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{t.salarie}</p>
                    <p className="text-xs text-gray-500">{new Date(t.date).toLocaleDateString('fr-FR')}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900">{t.montant.toLocaleString()} F</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      t.statut === 'VALIDEE' ? 'bg-green-100 text-green-700'
                      : t.statut === 'EN_ATTENTE' ? 'bg-amber-100 text-amber-700'
                      : 'bg-red-100 text-red-700'
                    }`}>{t.statut}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Date</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Salarié</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-600">Montant</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-600">Commission ({restaurant.commission ?? 6}%)</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {restaurant.dernieresTransactions.map((t) => (
                    <tr key={t.id} className="border-t border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 text-gray-600 text-sm">
                        {new Date(t.date).toLocaleDateString('fr-FR')}
                      </td>
                      <td className="py-3 px-4 text-gray-900 text-sm">{t.salarie}</td>
                      <td className="py-3 px-4 text-right font-medium text-gray-900 text-sm">
                        {t.montant.toLocaleString()} FCFA
                      </td>
                      <td className="py-3 px-4 text-right text-sm">
                        {t.statut === 'VALIDEE' ? (
                          <span className="font-medium text-purple-700">
                            {(t.montant * (restaurant.commission ?? 6) / 100).toLocaleString()} FCFA
                          </span>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          t.statut === 'VALIDEE' ? 'bg-green-100 text-green-700'
                          : t.statut === 'EN_ATTENTE' ? 'bg-amber-100 text-amber-700'
                          : 'bg-red-100 text-red-700'
                        }`}>
                          {t.statut}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-50 border-t-2 border-gray-200">
                  <tr>
                    <td colSpan="2" className="py-3 px-4 text-sm font-semibold text-gray-700">Total validé</td>
                    <td className="py-3 px-4 text-right text-sm font-semibold text-gray-900">
                      {restaurant.dernieresTransactions
                        .filter(t => t.statut === 'VALIDEE')
                        .reduce((s, t) => s + t.montant, 0)
                        .toLocaleString()} FCFA
                    </td>
                    <td className="py-3 px-4 text-right text-sm font-semibold text-purple-700">
                      {restaurant.dernieresTransactions
                        .filter(t => t.statut === 'VALIDEE')
                        .reduce((s, t) => s + t.montant * (restaurant.commission ?? 6) / 100, 0)
                        .toLocaleString()} FCFA
                    </td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
