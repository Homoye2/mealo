import { useState, useEffect } from 'react';
import { Utensils, Plus, Search, Edit, Trash2, X, Eye, EyeOff, CheckCircle, AlertCircle, Copy, Check, ShieldCheck, ShieldOff, ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { restaurantService } from '../../services/restaurantService';
import AdminLayout from '../../components/AdminLayout';
import { useNotifications } from '../../contexts/NotificationContext';
import PhoneInput from '../../components/PhoneInput';

const STATUTS = [
  { value: 'ACTIF', label: 'Actif', color: 'bg-green-100 text-green-700', dot: 'bg-green-500' },
  { value: 'SUSPENDU', label: 'Suspendu', color: 'bg-amber-100 text-amber-700', dot: 'bg-amber-500' },
  { value: 'DESACTIVE', label: 'Désactivé', color: 'bg-red-100 text-red-700', dot: 'bg-red-500' },
];

function StatutBadge({ statut }) {
  const s = STATUTS.find(x => x.value === statut) || STATUTS[0];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${s.color}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}

function ConfirmStatutModal({ restaurant, onConfirm, onCancel }) {
  const [selected, setSelected] = useState(restaurant.statut || 'ACTIF');

  const icons = {
    ACTIF: <ShieldCheck className="w-5 h-5 text-green-500" />,
    SUSPENDU: <ShieldAlert className="w-5 h-5 text-amber-500" />,
    DESACTIVE: <ShieldOff className="w-5 h-5 text-red-500" />,
  };

  const descriptions = {
    ACTIF: "Le compte sera activé. Le restaurant pourra se connecter normalement.",
    SUSPENDU: "Le compte sera suspendu temporairement. Le restaurant ne pourra plus se connecter.",
    DESACTIVE: "Le compte sera désactivé définitivement. Le restaurant ne pourra plus se connecter.",
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-sm w-full shadow-xl">
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Modifier le statut</h3>
          <button onClick={onCancel} className="p-1.5 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <p className="text-sm text-gray-500 mb-1">Restaurant</p>
            <p className="font-semibold text-gray-900">{restaurant.nom}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500 mb-2">Statut actuel</p>
            <StatutBadge statut={restaurant.statut} />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Nouveau statut</p>
            <div className="space-y-2">
              {STATUTS.map(s => (
                <label key={s.value}
                  className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${selected === s.value ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'}`}>
                  <input type="radio" name="statut" value={s.value} checked={selected === s.value}
                    onChange={() => setSelected(s.value)} className="sr-only" />
                  {icons[s.value]}
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{s.label}</p>
                    <p className="text-xs text-gray-500">{descriptions[s.value]}</p>
                  </div>
                  {selected === s.value && <Check className="w-4 h-4 text-primary-500 flex-shrink-0" />}
                </label>
              ))}
            </div>
          </div>
          {selected !== 'ACTIF' && selected !== restaurant.statut && (
            <div className="flex items-start gap-2 p-3 bg-amber-50 rounded-lg border border-amber-200">
              <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-amber-700">{descriptions[selected]}</p>
            </div>
          )}
        </div>
        <div className="p-6 pt-0 flex gap-3">
          <button onClick={onCancel} className="btn-secondary flex-1">Annuler</button>
          <button onClick={() => onConfirm(selected)} disabled={selected === restaurant.statut}
            className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed">
            Confirmer
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminRestaurants() {
  const navigate = useNavigate();
  const { addNotification } = useNotifications();
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatut, setFilterStatut] = useState('TOUS');
  const [showModal, setShowModal] = useState(false);
  const [editingRestaurant, setEditingRestaurant] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [createdCredentials, setCreatedCredentials] = useState(null);
  const [copiedField, setCopiedField] = useState('');
  const [statutModal, setStatutModal] = useState(null);
  const [formData, setFormData] = useState({ nom: '', email: '', telephone: '', adresse: '', password: '' });

  useEffect(() => { loadRestaurants(); }, []);

  const loadRestaurants = async () => {
    try {
      const data = await restaurantService.getAll();
      setRestaurants(data.restaurants || []);
    } catch (error) {
      console.error('Erreur chargement restaurants:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      if (editingRestaurant) {
        await restaurantService.update(editingRestaurant.id, formData);
        addNotification('success', 'Restaurant modifié', `${formData.nom} a été mis à jour avec succès.`);
        setShowModal(false);
        resetForm();
        loadRestaurants();
      } else {
        const result = await restaurantService.create(formData);
        addNotification('success', 'Nouveau restaurant', `${formData.nom} a été créé avec succès.`);
        setCreatedCredentials(result.data);
        loadRestaurants();
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Erreur lors de la sauvegarde';
      setFormError(Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce restaurant ?')) return;
    try {
      const target = restaurants.find(r => r.id === id);
      await restaurantService.delete(id);
      addNotification('warning', 'Restaurant supprimé', `${target?.nom || 'Le restaurant'} a été supprimé.`);
      loadRestaurants();
    } catch (error) {
      console.error('Erreur suppression:', error);
    }
  };

  const handleConfirmStatut = async (newStatut) => {
    try {
      await restaurantService.updateStatut(statutModal.id, newStatut);
      const labels = { ACTIF: 'activé', SUSPENDU: 'suspendu', DESACTIVE: 'désactivé' };
      const types = { ACTIF: 'success', SUSPENDU: 'warning', DESACTIVE: 'error' };
      addNotification(
        types[newStatut] || 'info',
        'Statut modifié',
        `Le compte de ${statutModal.nom} a été ${labels[newStatut] || newStatut}.`
      );
      setStatutModal(null);
      loadRestaurants();
    } catch (error) {
      console.error('Erreur changement statut:', error);
    }
  };

  const openModal = (restaurant = null) => {
    setCreatedCredentials(null);
    setFormError('');
    if (restaurant) {
      setEditingRestaurant(restaurant);
      setFormData({ nom: restaurant.nom, email: restaurant.email, telephone: restaurant.telephone, adresse: restaurant.adresse || '', password: '' });
    } else {
      resetForm();
    }
    setShowModal(true);
  };

  const resetForm = () => {
    setEditingRestaurant(null);
    setFormData({ nom: '', email: '', telephone: '', adresse: '', password: '' });
    setShowPassword(false);
    setFormError('');
  };

  const copyToClipboard = (text, field) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(''), 2000);
  };

  const closeModal = () => {
    setShowModal(false);
    resetForm();
    setCreatedCredentials(null);
  };

  const filteredRestaurants = restaurants.filter(r => {
    const matchSearch = r.nom?.toLowerCase().includes(searchTerm.toLowerCase()) || r.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatut = filterStatut === 'TOUS' || r.statut === filterStatut;
    return matchSearch && matchStatut;
  });

  const counts = {
    TOUS: restaurants.length,
    ACTIF: restaurants.filter(r => r.statut === 'ACTIF').length,
    SUSPENDU: restaurants.filter(r => r.statut === 'SUSPENDU').length,
    DESACTIVE: restaurants.filter(r => r.statut === 'DESACTIVE').length,
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Restaurants</h1>
            <p className="text-sm text-gray-500 mt-1">Gérer les restaurants partenaires</p>
          </div>
          <button onClick={() => openModal()} className="bg-secondary-500 rounded-lg p-2 flex items-center justify-center gap-2 w-full sm:w-auto">
            <Plus className="w-5 h-5" />
            <span>Nouveau restaurant</span>
          </button>
        </div>

        {/* Filtres statut */}
        <div className="flex flex-wrap gap-2">
          {[
            { key: 'TOUS', label: 'Tous' },
            { key: 'ACTIF', label: 'Actifs' },
            { key: 'SUSPENDU', label: 'Suspendus' },
            { key: 'DESACTIVE', label: 'Désactivés' },
          ].map(f => (
            <button key={f.key} onClick={() => setFilterStatut(f.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filterStatut === f.key ? 'bg-secondary-500 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-primary-300'}`}>
              {f.label}
              <span className={`ml-2 px-1.5 py-0.5 rounded-full text-xs ${filterStatut === f.key ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'}`}>
                {counts[f.key]}
              </span>
            </button>
          ))}
        </div>

        {/* Search */}
        
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input type="text" placeholder="Rechercher un restaurant..." value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)} className="input pl-10 w-full" />
          </div>
       

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
          </div>
        ) : (
          <>
            {/* Mobile */}
            <div className="block md:hidden space-y-4">
              {filteredRestaurants.length === 0 ? (
                <div className="card text-center py-8 text-gray-500">Aucun restaurant trouvé</div>
              ) : filteredRestaurants.map((restaurant) => (
                <div key={restaurant.id} className="card">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-secondary-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Utensils className="w-6 h-6 text-secondary-500" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{restaurant.nom}</p>
                        <p className="text-sm text-gray-500">{restaurant.email}</p>
                      </div>
                    </div>
                    <StatutBadge statut={restaurant.statut} />
                  </div>
                  <div className="space-y-1.5 mb-4 text-sm">
                    <div className="flex gap-2"><span className="text-gray-500">Tél:</span><span className="text-gray-900">{restaurant.telephone}</span></div>
                    <div className="flex gap-2"><span className="text-gray-500">Adresse:</span><span className="text-gray-900">{restaurant.adresse}</span></div>
                  </div>
                  <div className="flex gap-2 pt-3 border-t border-gray-100">
                    <button onClick={() => navigate(`/admin/restaurants/${restaurant.id}`)} className="flex-1 btn-secondary flex items-center justify-center gap-2 text-sm">
                      <Eye className="w-4 h-4" /> Voir
                    </button>
                    <button onClick={() => setStatutModal(restaurant)} className="px-3 py-2 bg-gray-50 text-gray-600 rounded-lg hover:bg-gray-100 transition-colors" title="Gérer le statut">
                      <ShieldCheck className="w-4 h-4" />
                    </button>
                    <button onClick={() => openModal(restaurant)} className="px-3 py-2 bg-gray-50 text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(restaurant.id)} className="px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop */}
            <div className="card overflow-hidden hidden md:block">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Restaurant</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Contact</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Adresse</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Statut</th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-gray-600">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRestaurants.length === 0 ? (
                      <tr><td colSpan="5" className="text-center py-8 text-gray-500">Aucun restaurant trouvé</td></tr>
                    ) : filteredRestaurants.map((restaurant) => (
                      <tr key={restaurant.id} className="border-t border-gray-100 hover:bg-gray-50">
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-secondary-100 rounded-lg flex items-center justify-center">
                              <Utensils className="w-5 h-5 text-secondary-500" />
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">{restaurant.nom}</p>
                              <p className="text-sm text-gray-500">{restaurant.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-gray-600">{restaurant.telephone}</td>
                        <td className="py-4 px-4 text-gray-600">{restaurant.adresse}</td>
                        <td className="py-4 px-4">
                          <button onClick={() => setStatutModal(restaurant)} className="hover:opacity-80 transition-opacity" title="Cliquer pour modifier le statut">
                            <StatutBadge statut={restaurant.statut} />
                          </button>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center justify-end gap-1">
                            <button onClick={() => navigate(`/admin/restaurants/${restaurant.id}`)} className="p-2 hover:bg-blue-50 rounded-lg transition-colors" title="Voir détails">
                              <Eye className="w-4 h-4 text-blue-600" />
                            </button>
                            <button onClick={() => setStatutModal(restaurant)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors" title="Gérer le statut">
                              <ShieldCheck className="w-4 h-4 text-gray-600" />
                            </button>
                            <button onClick={() => openModal(restaurant)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors" title="Modifier">
                              <Edit className="w-4 h-4 text-gray-600" />
                            </button>
                            <button onClick={() => handleDelete(restaurant.id)} className="p-2 hover:bg-red-50 rounded-lg transition-colors" title="Supprimer">
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Modal statut */}
      {statutModal && (
        <ConfirmStatutModal
          restaurant={statutModal}
          onConfirm={handleConfirmStatut}
          onCancel={() => setStatutModal(null)}
        />
      )}

      {/* Modal création/édition */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                {editingRestaurant ? 'Modifier le restaurant' : 'Nouveau restaurant'}
              </h2>
              <button onClick={closeModal} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {createdCredentials ? (
              <div className="p-6 space-y-4">
                <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg border border-green-200">
                  <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-green-800">Restaurant créé avec succès</p>
                    <p className="text-sm text-green-600">Partagez ces identifiants avec le restaurant</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <p className="text-sm font-medium text-gray-700">Identifiants de connexion :</p>
                  <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-xs text-gray-500">Email / Identifiant</p>
                        <p className="font-medium text-gray-900">{createdCredentials.identifiant}</p>
                      </div>
                      <button onClick={() => copyToClipboard(createdCredentials.identifiant, 'email')} className="p-2 hover:bg-gray-200 rounded-lg transition-colors">
                        {copiedField === 'email' ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4 text-gray-500" />}
                      </button>
                    </div>
                    <div className="border-t border-gray-200 pt-3 flex items-center justify-between gap-2">
                      <div>
                        <p className="text-xs text-gray-500">Mot de passe</p>
                        <p className="font-medium text-gray-900">{createdCredentials.motDePasse}</p>
                      </div>
                      <button onClick={() => copyToClipboard(createdCredentials.motDePasse, 'password')} className="p-2 hover:bg-gray-200 rounded-lg transition-colors">
                        {copiedField === 'password' ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4 text-gray-500" />}
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-amber-600 bg-amber-50 p-3 rounded-lg">
                    ⚠️ Notez bien ces informations. Le mot de passe ne sera plus visible après fermeture.
                  </p>
                </div>
                <button onClick={closeModal} className="btn-primary w-full">Fermer</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {formError && (
                  <div className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-red-700">{formError}</p>
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nom du restaurant</label>
                  <input type="text" required value={formData.nom} onChange={(e) => setFormData({ ...formData, nom: e.target.value })} className="input w-full" placeholder="Le Loft" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <input type="email" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="input w-full" placeholder="contact@leloft.ml" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Téléphone</label>
                  <PhoneInput
                    required
                    value={formData.telephone}
                    onChange={(v) => setFormData({ ...formData, telephone: v })}
                    defaultCountry="ML"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Adresse</label>
                  <input type="text" required value={formData.adresse} onChange={(e) => setFormData({ ...formData, adresse: e.target.value })} className="input w-full" placeholder="Hamdallaye ACI 2000, Bamako" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {editingRestaurant ? 'Nouveau mot de passe (optionnel)' : 'Mot de passe'}
                  </label>
                  <div className="relative">
                    <input type={showPassword ? 'text' : 'password'} required={!editingRestaurant} value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })} className="input w-full pr-10" placeholder="••••••••" minLength={6} />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {!editingRestaurant && <p className="text-xs text-gray-500 mt-1">Minimum 6 caractères</p>}
                </div>
                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={closeModal} className="btn-secondary flex-1">Annuler</button>
                  <button type="submit" disabled={submitting} className="btn-primary flex-1 disabled:opacity-50">
                    {submitting ? 'En cours...' : editingRestaurant ? 'Modifier' : 'Créer'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
