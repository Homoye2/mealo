import { useState } from 'react';
import { User, Mail, Phone, Lock, Save, Moon, Sun, Bell, BellOff, DollarSign, Users, Utensils, AlertCircle, CheckCircle, Building2 } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import Switch from '../../components/Switch';
import PhoneInput from '../../components/PhoneInput';
import { authService } from '../../services/authService';
import { useTheme } from '../../contexts/ThemeContext';
import { useNotifications } from '../../contexts/NotificationContext';

export default function AdminProfile() {
  const user = authService.getCurrentUser();
  const { theme, toggleTheme } = useTheme();
  const { prefs, updatePrefs } = useNotifications();
  
  const [formData, setFormData] = useState({
    nom: 'Administrateur',
    email: user?.email || 'admin@mealo.ml',
    telephone: user?.telephone || '+223 70 00 02 01',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveSuccess(false);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      localStorage.setItem('adminProfile', JSON.stringify(formData));
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mon Profil</h1>
          <p className="text-sm text-gray-500 mt-1">Gérer vos informations personnelles et préférences</p>
        </div>

        {/* Success Message */}
        {saveSuccess && (
          <div className="bg-secondary-50 border-2 border-secondary-200 rounded-lg p-4 flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-secondary-600" />
            <p className="text-secondary-800 font-medium">Modifications enregistrées avec succès!</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Card */}
          <div className="lg:col-span-1 space-y-6">
            <div className="card">
              <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-200">
                <div className="w-20 h-20 bg-gradient-to-br from-primary-400 to-secondary-500 rounded-full flex items-center justify-center">
                  <User className="w-10 h-10 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{formData.nom}</h2>
                  <p className="text-sm text-gray-500">{formData.email}</p>
                  <span className="inline-block mt-2 text-xs px-3 py-1 rounded-full bg-secondary-100 text-secondary-700 font-medium">
                    Administrateur
                  </span>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Informations personnelles */}
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Informations personnelles</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <User className="w-4 h-4 inline mr-2" />
                        Nom complet
                      </label>
                      <input
                        type="text"
                        value={formData.nom}
                        onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                        className="input w-full"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <Mail className="w-4 h-4 inline mr-2" />
                        Email
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="input w-full"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <Phone className="w-4 h-4 inline mr-2" />
                        Téléphone
                      </label>
                      <PhoneInput
                        value={formData.telephone}
                        onChange={(v) => setFormData({ ...formData, telephone: v })}
                        defaultCountry="ML"
                      />
                    </div>
                  </div>
                </div>

                {/* Changer le mot de passe */}
                <div className="pt-6 border-t border-gray-200">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Changer le mot de passe</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <Lock className="w-4 h-4 inline mr-2" />
                        Mot de passe actuel
                      </label>
                      <input
                        type="password"
                        value={formData.currentPassword}
                        onChange={(e) => setFormData({ ...formData, currentPassword: e.target.value })}
                        className="input w-full"
                        placeholder="••••••••"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <Lock className="w-4 h-4 inline mr-2" />
                        Nouveau mot de passe
                      </label>
                      <input
                        type="password"
                        value={formData.newPassword}
                        onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                        className="input w-full"
                        placeholder="••••••••"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <Lock className="w-4 h-4 inline mr-2" />
                        Confirmer le mot de passe
                      </label>
                      <input
                        type="password"
                        value={formData.confirmPassword}
                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                        className="input w-full"
                        placeholder="••••••••"
                      />
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-3 pt-6 border-t border-gray-200">
                  <button type="button" className="btn-secondary">
                    Annuler
                  </button>
                  <button 
                    type="submit" 
                    disabled={saving} 
                    className="bg-secondary-500 p-2 rounded-lg text-white flex items-center gap-2"
                  >
                    <Save className="w-5 h-5" />
                    {saving ? 'Enregistrement...' : 'Enregistrer'}
                  </button>
                </div>
              </form>
            </div>
            
          </div>

          {/* Notifications Card */}
          <div className="lg:col-span-2 space-y-4">
            <div className="card sticky top-6">
              {/* Header avec switch global */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${prefs.enabled ? 'bg-secondary-100' : 'bg-gray-100'}`}>
                    {prefs.enabled
                      ? <Bell className="w-5 h-5 text-secondary-600" />
                      : <BellOff className="w-5 h-5 text-gray-400" />
                    }
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Notifications</h3>
                    <p className="text-xs text-gray-500">
                      {prefs.enabled ? 'Activées — vous recevez les alertes' : 'Désactivées — aucune alerte'}
                    </p>
                  </div>
                </div>
                <Switch
                  checked={prefs.enabled}
                  onCheckedChange={(v) => updatePrefs({ enabled: v })}
                />
              </div>

              {/* Contenu désactivé si switch global off */}
              <div className={`space-y-6 transition-opacity duration-200 ${prefs.enabled ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>

                {/* Popups toast */}
                <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Bell className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">Popups en temps réel</p>
                      <p className="text-xs text-gray-500">Afficher une alerte en haut à droite</p>
                    </div>
                  </div>
                  <Switch checked={prefs.showToast} onCheckedChange={(v) => updatePrefs({ showToast: v })} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Activités utilisateurs */}
                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Activités utilisateurs</p>
                    <div className="space-y-1">
                      {/* Switch maître transactions */}
                      <NotificationItem
                        icon={<DollarSign className="w-4 h-4" />}
                        label="Transactions"
                        description="Activer/désactiver toutes les transactions"
                        checked={prefs.transactions}
                        onChange={(v) => updatePrefs({ transactions: v })}
                        master
                      />
                      {/* Sous-switches transactions (indentés, désactivés si transactions=false) */}
                      <div className={`ml-4 pl-3 border-l-2 border-gray-100 space-y-1 transition-opacity ${prefs.transactions ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
                        <NotificationItem
                          icon={<DollarSign className="w-4 h-4" />}
                          label="Paiements salariés"
                          description="Chaque paiement chez un restaurant"
                          checked={prefs.paiements}
                          onChange={(v) => updatePrefs({ paiements: v })}
                        />
                        <NotificationItem
                          icon={<Building2 className="w-4 h-4" />}
                          label="Rechargements entreprises"
                          description="Rechargement de comptes salariés"
                          checked={prefs.rechargements}
                          onChange={(v) => updatePrefs({ rechargements: v })}
                        />
                      </div>
                      <NotificationItem
                        icon={<Users className="w-4 h-4" />}
                        label="Nouveaux salariés"
                        description="Ajout d'un salarié par une entreprise"
                        checked={prefs.nouveauxSalaries}
                        onChange={(v) => updatePrefs({ nouveauxSalaries: v })}
                      />
                    </div>
                  </div>

                  {/* Inscriptions */}
                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Inscriptions</p>
                    <div className="space-y-1">
                      <NotificationItem
                        icon={<Building2 className="w-4 h-4" />}
                        label="Nouvelles entreprises"
                        description="Création d'un compte entreprise"
                        checked={prefs.nouvellesEntreprises}
                        onChange={(v) => updatePrefs({ nouvellesEntreprises: v })}
                      />
                      <NotificationItem
                        icon={<Utensils className="w-4 h-4" />}
                        label="Nouveaux restaurants"
                        description="Création d'un compte restaurant"
                        checked={prefs.nouveauxRestaurants}
                        onChange={(v) => updatePrefs({ nouveauxRestaurants: v })}
                      />
                      <NotificationItem
                        icon={<AlertCircle className="w-4 h-4" />}
                        label="Actions administrateur"
                        description="Vos propres actions (création, modification...)"
                        checked={prefs.actionsAdmin}
                        onChange={(v) => updatePrefs({ actionsAdmin: v })}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Message si désactivé */}
              {!prefs.enabled && (
                <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0" />
                  <p className="text-xs text-amber-700 dark:text-amber-400">
                    Activez les notifications pour recevoir les alertes en temps réel sur les activités de la plateforme.
                  </p>
                </div>
              )}
            </div>
            <div className='card'>
               <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Apparence
                </label>
               <label className="block text-xs text-gray-500 mb-3">
                    Personnalisez l'interface selon vos préférences
                </label>
                <div className='grid grid-cols-2 gap-3'>
                    {/* Mode Clair */}
                    <button
                      onClick={() => theme === 'dark' && toggleTheme()}
                      className={`flex flex-col items-center justify-center gap-2 h-[100px] border-2 rounded-xl transition-all ${
                        theme === 'light'
                          ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                          : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <div className='w-8 h-8 bg-gray-100 flex items-center justify-center rounded-lg'>
                        <Sun className="w-5 h-5 text-yellow-500" />
                      </div>
                      <span className="text-xs font-medium text-gray-700 dark:text-gray-300">Mode Clair</span>
                      {theme === 'light' && (
                        <span className="text-xs text-green-600 font-semibold">Actif</span>
                      )}
                    </button>

                    {/* Mode Sombre */}
                    <button
                      onClick={() => theme === 'light' && toggleTheme()}
                      className={`flex flex-col items-center justify-center gap-2 h-[100px] border-2 rounded-xl transition-all ${
                        theme === 'dark'
                          ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                          : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <div className='w-8 h-8 bg-gray-800 flex items-center justify-center rounded-lg'>
                        <Moon className="w-5 h-5 text-blue-400" />
                      </div>
                      <span className="text-xs font-medium text-gray-700 dark:text-gray-300">Mode Sombre</span>
                      {theme === 'dark' && (
                        <span className="text-xs text-green-600 font-semibold">Actif</span>
                      )}
                    </button>
                </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

// Composant pour un item de notification
function NotificationItem({ icon, label, description, checked, onChange, master = false }) {
  return (
    <div className={`flex items-start justify-between gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors ${master ? 'bg-gray-50 dark:bg-gray-700/30' : ''}`}>
      <div className="flex items-start gap-3 flex-1 min-w-0">
        <div className={`mt-0.5 ${master ? 'text-gray-600 dark:text-gray-300' : 'text-gray-400'}`}>{icon}</div>
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-medium text-gray-900 dark:text-gray-100 ${master ? 'font-semibold' : ''}`}>{label}</p>
          {description && <p className="text-xs text-gray-500 mt-0.5">{description}</p>}
        </div>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
