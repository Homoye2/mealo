import { useState, useEffect } from 'react';
import {
  User, Mail, Phone, MapPin, Lock, Save, Moon, Sun,
  Bell, BellOff, Building2, CreditCard, Users, AlertCircle, CheckCircle, RefreshCw
} from 'lucide-react';
import EntrepriseLayout from '../../components/EntrepriseLayout';
import Switch from '../../components/Switch';
import PhoneInput from '../../components/PhoneInput';
import { authService } from '../../services/authService';
import { useTheme } from '../../contexts/ThemeContext';
import { useEntrepriseNotifications } from '../../contexts/EntrepriseNotificationContext';
import { entrepriseDashboardService } from '../../services/entrepriseDashboardService';

export default function EntrepriseParametres() {
  const user = authService.getCurrentUser();
  const { theme, toggleTheme } = useTheme();
  const { prefs, updatePrefs } = useEntrepriseNotifications();

  const [profil, setProfil] = useState(null);
  const [loadingProfil, setLoadingProfil] = useState(true);
  const [form, setForm] = useState({ nom: '', telephone: '', adresse: '' });
  const [pwdForm, setPwdForm] = useState({ password: '', confirm: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => { loadProfil(); }, []);

  const loadProfil = async () => {
    try {
      const res = await entrepriseDashboardService.getProfil();
      setProfil(res);
      setForm({ nom: res.nom || '', telephone: res.telephone || '', adresse: res.adresse || '' });
    } catch (e) { console.error(e); }
    finally { setLoadingProfil(false); }
  };

  const handleSaveProfil = async (e) => {
    e.preventDefault();
    setSaving(true); setError(''); setSuccess('');
    try {
      await entrepriseDashboardService.updateProfil(form);
      setSuccess('Profil mis à jour avec succès');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la mise à jour');
    } finally { setSaving(false); }
  };

  const handleSavePassword = async (e) => {
    e.preventDefault();
    if (pwdForm.password !== pwdForm.confirm) { setError('Les mots de passe ne correspondent pas'); return; }
    if (pwdForm.password.length < 6) { setError('Minimum 6 caractères'); return; }
    setSaving(true); setError(''); setSuccess('');
    try {
      await entrepriseDashboardService.updateProfil({ password: pwdForm.password });
      setSuccess('Mot de passe mis à jour');
      setPwdForm({ password: '', confirm: '' });
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la mise à jour');
    } finally { setSaving(false); }
  };

  return (
    <EntrepriseLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Paramètres</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Gérez votre compte et vos préférences</p>
        </div>

        {success && (
          <div className="bg-green-50 dark:bg-green-900/20 border-2 border-green-200 dark:border-green-800 rounded-lg p-4 flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <p className="text-green-800 dark:text-green-300 font-medium">{success}</p>
          </div>
        )}
        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800 rounded-lg p-4 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <p className="text-red-800 dark:text-red-300 font-medium">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Colonne gauche : profil + mot de passe */}
          <div className="lg:col-span-1 space-y-6">
            <div className="card">
              {/* Avatar */}
              <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-200 dark:border-gray-700">
                <div className="w-20 h-20 bg-gradient-to-br from-primary-400 to-secondary-500 rounded-full flex items-center justify-center">
                  <Building2 className="w-10 h-10 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">{profil?.nom || '—'}</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{profil?.email || user?.email}</p>
                  <span className="inline-block mt-2 text-xs px-3 py-1 rounded-full bg-primary-100 text-primary-700 font-medium">
                    Entreprise
                  </span>
                </div>
              </div>

              {/* Infos lecture seule */}
              <div className="space-y-3 mb-6 pb-6 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-3 text-sm">
                  <Building2 className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-500 dark:text-gray-400">SIRET :</span>
                  <span className="font-medium text-gray-900 dark:text-white">{profil?.siret || '—'}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-500 dark:text-gray-400">Email :</span>
                  <span className="font-medium text-gray-900 dark:text-white truncate">{profil?.email || '—'}</span>
                </div>
              </div>

              {/* Formulaire profil */}
              <form onSubmit={handleSaveProfil} className="space-y-4">
                <h3 className="text-base font-bold text-gray-900 dark:text-white">Modifier le profil</h3>
                <div>
                  <label className="label"><Building2 className="w-4 h-4 inline mr-1" />Raison sociale</label>
                  <input className="input" value={form.nom} onChange={e => setForm({...form, nom: e.target.value})} />
                </div>
                <div>
                  <label className="label"><Phone className="w-4 h-4 inline mr-1" />Téléphone</label>
                  <PhoneInput
                    value={form.telephone}
                    onChange={v => setForm({...form, telephone: v})}
                    defaultCountry="ML"
                  />
                </div>
                <div>
                  <label className="label"><MapPin className="w-4 h-4 inline mr-1" />Adresse</label>
                  <input className="input" value={form.adresse} onChange={e => setForm({...form, adresse: e.target.value})} />
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <button type="submit" disabled={saving} className="bg-secondary-500 hover:bg-secondary-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition-colors disabled:opacity-50">
                    <Save className="w-4 h-4" />
                    {saving ? 'Enregistrement...' : 'Enregistrer'}
                  </button>
                </div>
              </form>

              {/* Mot de passe */}
              <form onSubmit={handleSavePassword} className="space-y-4 pt-6 mt-6 border-t border-gray-200 dark:border-gray-700">
                <h3 className="text-base font-bold text-gray-900 dark:text-white">Changer le mot de passe</h3>
                <div>
                  <label className="label"><Lock className="w-4 h-4 inline mr-1" />Nouveau mot de passe</label>
                  <input type="password" className="input" value={pwdForm.password} onChange={e => setPwdForm({...pwdForm, password: e.target.value})} placeholder="••••••••" />
                </div>
                <div>
                  <label className="label"><Lock className="w-4 h-4 inline mr-1" />Confirmer</label>
                  <input type="password" className="input" value={pwdForm.confirm} onChange={e => setPwdForm({...pwdForm, confirm: e.target.value})} placeholder="••••••••" />
                </div>
                <div className="flex justify-end">
                  <button type="submit" disabled={saving || !pwdForm.password} className="btn-primary disabled:opacity-50">
                    {saving ? 'Enregistrement...' : 'Changer'}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Colonne droite : notifications + apparence */}
          <div className="lg:col-span-2 space-y-4">
            {/* Notifications */}
            <div className="card">
              {/* Switch global */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${prefs.enabled ? 'bg-secondary-100 dark:bg-secondary-900/30' : 'bg-gray-100 dark:bg-gray-700'}`}>
                    {prefs.enabled
                      ? <Bell className="w-5 h-5 text-secondary-600" />
                      : <BellOff className="w-5 h-5 text-gray-400" />}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">Notifications</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {prefs.enabled ? 'Activées — vous recevez les alertes' : 'Désactivées — aucune alerte'}
                    </p>
                  </div>
                </div>
                <Switch checked={prefs.enabled} onCheckedChange={v => updatePrefs({ enabled: v })} />
              </div>

              <div className={`space-y-6 transition-opacity duration-200 ${prefs.enabled ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
                {/* Popups */}
                <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Bell className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">Popups en temps réel</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Afficher une alerte en haut à droite</p>
                    </div>
                  </div>
                  <Switch checked={prefs.showToast} onCheckedChange={v => updatePrefs({ showToast: v })} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Activités */}
                  <div>
                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Activités salariés</p>
                    <div className="space-y-1">
                      <NotifItem icon={<CreditCard className="w-4 h-4" />} label="Paiements"
                        description="Chaque paiement chez un restaurant"
                        checked={prefs.paiements} onChange={v => updatePrefs({ paiements: v })} />
                      <NotifItem icon={<RefreshCw className="w-4 h-4" />} label="Rechargements"
                        description="Rechargement de comptes salariés"
                        checked={prefs.rechargements} onChange={v => updatePrefs({ rechargements: v })} />
                      <NotifItem icon={<Users className="w-4 h-4" />} label="Nouveaux salariés"
                        description="Ajout d'un salarié à votre entreprise"
                        checked={prefs.nouveauxSalaries} onChange={v => updatePrefs({ nouveauxSalaries: v })} />
                    </div>
                  </div>

                  {/* Actions */}
                  <div>
                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Vos actions</p>
                    <div className="space-y-1">
                      <NotifItem icon={<AlertCircle className="w-4 h-4" />} label="Actions entreprise"
                        description="Vos propres actions (rechargements, modifications...)"
                        checked={prefs.actionsEntreprise} onChange={v => updatePrefs({ actionsEntreprise: v })} />
                    </div>
                  </div>
                </div>
              </div>

              {!prefs.enabled && (
                <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0" />
                  <p className="text-xs text-amber-700 dark:text-amber-400">
                    Activez les notifications pour recevoir les alertes en temps réel sur les activités de votre entreprise.
                  </p>
                </div>
              )}
            </div>

            {/* Apparence */}
            <div className="card">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Apparence</label>
              <label className="block text-xs text-gray-500 dark:text-gray-400 mb-3">Personnalisez l'interface selon vos préférences</label>
              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => theme === 'dark' && toggleTheme()}
                  className={`flex flex-col items-center justify-center gap-2 h-[100px] border-2 rounded-xl transition-all ${theme === 'light' ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 hover:border-gray-300'}`}>
                  <div className="w-8 h-8 bg-gray-100 flex items-center justify-center rounded-lg">
                    <Sun className="w-5 h-5 text-yellow-500" />
                  </div>
                  <span className="text-xs font-medium text-gray-700 dark:text-gray-300">Mode Clair</span>
                  {theme === 'light' && <span className="text-xs text-green-600 font-semibold">Actif</span>}
                </button>
                <button onClick={() => theme === 'light' && toggleTheme()}
                  className={`flex flex-col items-center justify-center gap-2 h-[100px] border-2 rounded-xl transition-all ${theme === 'dark' ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 hover:border-gray-300'}`}>
                  <div className="w-8 h-8 bg-gray-800 flex items-center justify-center rounded-lg">
                    <Moon className="w-5 h-5 text-blue-400" />
                  </div>
                  <span className="text-xs font-medium text-gray-700 dark:text-gray-300">Mode Sombre</span>
                  {theme === 'dark' && <span className="text-xs text-green-600 font-semibold">Actif</span>}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </EntrepriseLayout>
  );
}

function NotifItem({ icon, label, description, checked, onChange }) {
  return (
    <div className="flex items-start justify-between gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
      <div className="flex items-start gap-3 flex-1 min-w-0">
        <div className="mt-0.5 text-gray-400">{icon}</div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-900 dark:text-white">{label}</p>
          {description && <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{description}</p>}
        </div>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
