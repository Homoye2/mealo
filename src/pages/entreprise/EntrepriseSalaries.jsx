import { useState, useEffect, useRef } from 'react';
import {
  Users, Plus, Search, Edit2, Trash2, X, AlertCircle,
  Upload, Download, Eye, Key, CheckCircle, FileSpreadsheet
} from 'lucide-react';
import { entrepriseDashboardService } from '../../services/entrepriseDashboardService';
import EntrepriseLayout from '../../components/EntrepriseLayout';
import PhoneInput from '../../components/PhoneInput';

const EMPTY_FORM = { nom: '', prenom: '', email: '', telephone: '', matricule: '', codePIN: '' };

export default function EntrepriseSalaries() {
  const [salaries, setSalaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modal créer/modifier
  const [showModal, setShowModal] = useState(false);
  const [editSalarie, setEditSalarie] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // Modal suppression
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  // Modal import Excel
  const [showImport, setShowImport] = useState(false);
  const [importFile, setImportFile] = useState(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [importError, setImportError] = useState('');
  const fileInputRef = useRef(null);

  // Modal credentials
  const [credentialsModal, setCredentialsModal] = useState(null);
  const [loadingCreds, setLoadingCreds] = useState(false);

  // Messages globaux
  const [success, setSuccess] = useState('');

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const res = await entrepriseDashboardService.getSalaries();
      setSalaries(res.salaries || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const openCreate = () => { setEditSalarie(null); setForm(EMPTY_FORM); setFormError(''); setShowModal(true); };
  const openEdit = (s) => {
    setEditSalarie(s);
    setForm({ nom: s.nom, prenom: s.prenom, email: s.email, telephone: s.telephone, matricule: s.matricule, codePIN: '' });
    setFormError(''); setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true); setFormError('');
    try {
      if (editSalarie) {
        await entrepriseDashboardService.updateSalarie(editSalarie.id, form);
        showSuccess('Salarié mis à jour');
      } else {
        await entrepriseDashboardService.createSalarie(form);
        showSuccess('Salarié créé avec succès');
      }
      setShowModal(false);
      load();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Une erreur est survenue');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try {
      await entrepriseDashboardService.deleteSalarie(id);
      setDeleteConfirm(null);
      showSuccess('Salarié supprimé');
      load();
    } catch (e) { console.error(e); }
  };

  const showSuccess = (msg) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(''), 3000);
  };

  // --- Import Excel ---
  const downloadTemplate = () => {
    // Génère un CSV template téléchargeable
    const headers = ['nom', 'prenom', 'email', 'telephone', 'matricule', 'codePIN'];
    const example = ['Diallo', 'Moussa', 'moussa.diallo@example.com', '70000001', 'EMP-001', '1234'];
    const csv = [headers.join(','), example.join(',')].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'template_salaries.csv';
    a.click(); URL.revokeObjectURL(url);
  };

  const handleFileChange = (e) => {
    const f = e.target.files?.[0];
    if (f) { setImportFile(f); setImportResult(null); setImportError(''); }
  };

  const handleImport = async () => {
    if (!importFile) { setImportError('Veuillez sélectionner un fichier'); return; }
    setImporting(true); setImportError('');
    try {
      const res = await entrepriseDashboardService.importSalaries(importFile);
      setImportResult(res);
      if (res.nbOk > 0) load();
    } catch (err) {
      setImportError(err.response?.data?.message || 'Erreur lors de l\'import');
    } finally { setImporting(false); }
  };

  const closeImport = () => {
    setShowImport(false); setImportFile(null);
    setImportResult(null); setImportError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // --- Credentials ---
  const openCredentials = async (s) => {
    setCredentialsModal({ loading: true, salarie: s });
    setLoadingCreds(true);
    try {
      const res = await entrepriseDashboardService.getCredentials(s.id);
      setCredentialsModal({ loading: false, salarie: s, data: res });
    } catch (e) {
      setCredentialsModal({ loading: false, salarie: s, error: 'Impossible de charger les identifiants' });
    } finally { setLoadingCreds(false); }
  };

  const filtered = salaries.filter(s =>
    !search || `${s.prenom} ${s.nom} ${s.email} ${s.matricule}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <EntrepriseLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Salariés</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{salaries.length} salarié{salaries.length !== 1 ? 's' : ''}</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setShowImport(true)} className="btn-secondary flex items-center gap-2">
              <Upload className="w-4 h-4" /> Importer Excel
            </button>
            <button onClick={openCreate} className="btn-primary flex items-center gap-2">
              <Plus className="w-4 h-4" /> Ajouter
            </button>
          </div>
        </div>

        {success && (
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 text-green-700 dark:text-green-300 text-sm flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />{success}
          </div>
        )}

        <div className="card">
          <div className="flex items-center gap-3 mb-6">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="text" placeholder="Rechercher..." value={search} onChange={e => setSearch(e.target.value)} className="input pl-9 w-full" />
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-500"></div></div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 text-gray-400 dark:text-gray-500">
              <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Aucun salarié trouvé</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-300">Nom</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-300">Email</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-300 hidden md:table-cell">Téléphone</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-300 hidden sm:table-cell">Matricule</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-600 dark:text-gray-300">Solde</th>
                    <th className="py-3 px-4"></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(s => (
                    <tr key={s.id} className="border-t border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                      <td className="py-3 px-4 font-medium text-gray-900 dark:text-white">{s.prenom} {s.nom}</td>
                      <td className="py-3 px-4 text-gray-500 dark:text-gray-400 text-xs">{s.email}</td>
                      <td className="py-3 px-4 text-gray-500 dark:text-gray-400 hidden md:table-cell">{s.telephone}</td>
                      <td className="py-3 px-4 text-gray-500 dark:text-gray-400 hidden sm:table-cell">{s.matricule}</td>
                      <td className="py-3 px-4 text-right font-semibold text-gray-900 dark:text-white">{(s.solde || 0).toLocaleString()} F</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => openCredentials(s)} title="Voir identifiants" className="p-1.5 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors">
                            <Key className="w-4 h-4 text-gray-400 hover:text-blue-500" />
                          </button>
                          <button onClick={() => openEdit(s)} title="Modifier" className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                            <Edit2 className="w-4 h-4 text-gray-400 hover:text-primary-500" />
                          </button>
                          <button onClick={() => setDeleteConfirm(s)} title="Supprimer" className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                            <Trash2 className="w-4 h-4 text-gray-400 hover:text-red-500" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal Créer/Modifier */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                {editSalarie ? 'Modifier le salarié' : 'Ajouter un salarié'}
              </h3>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3 flex items-center gap-2 text-sm text-red-700 dark:text-red-300">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />{formError}
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Prénom</label>
                  <input className="input" value={form.prenom} onChange={e => setForm({ ...form, prenom: e.target.value })} required />
                </div>
                <div>
                  <label className="label">Nom</label>
                  <input className="input" value={form.nom} onChange={e => setForm({ ...form, nom: e.target.value })} required />
                </div>
              </div>
              <div>
                <label className="label">Email</label>
                <input type="email" className="input" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
              </div>
              <div>
                <label className="label">Téléphone</label>
                <PhoneInput
                  required
                  value={form.telephone}
                  onChange={(v) => setForm({ ...form, telephone: v })}
                  defaultCountry="ML"
                />
              </div>
              <div>
                <label className="label">Matricule</label>
                <input className="input" value={form.matricule} onChange={e => setForm({ ...form, matricule: e.target.value })} placeholder="Auto-généré si vide" />
              </div>
              {!editSalarie && (
                <div>
                  <label className="label">Code PIN (mot de passe)</label>
                  <input type="password" className="input" maxLength={6} value={form.codePIN} onChange={e => setForm({ ...form, codePIN: e.target.value })} required placeholder="••••" />
                  <p className="text-xs text-gray-400 mt-1">Ce code PIN sera le mot de passe de connexion du salarié.</p>
                </div>
              )}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Annuler</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1 disabled:opacity-50">
                  {saving ? 'Enregistrement...' : editSalarie ? 'Modifier' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Import Excel */}
      {showImport && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-lg">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <FileSpreadsheet className="w-5 h-5 text-primary-500" />
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Importer des salariés</h3>
              </div>
              <button onClick={closeImport} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Étape 1 : télécharger template */}
              {!importResult && (
                <>
                  <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
                    <p className="text-sm font-medium text-blue-700 dark:text-blue-300 mb-2">Étape 1 — Télécharger le modèle</p>
                    <p className="text-xs text-blue-600 dark:text-blue-400 mb-3">
                      Colonnes requises : <span className="font-mono">nom, prenom, email, telephone, matricule, codePIN</span>
                    </p>
                    <button onClick={downloadTemplate} className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 hover:underline">
                      <Download className="w-4 h-4" /> Télécharger le modèle CSV
                    </button>
                  </div>

                  <div>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Étape 2 — Sélectionner votre fichier</p>
                    <label className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-xl cursor-pointer transition-colors ${importFile ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-300 dark:border-gray-600 hover:border-primary-400 bg-gray-50 dark:bg-gray-800/50'}`}>
                      <input ref={fileInputRef} type="file" accept=".xlsx,.xls,.csv" className="sr-only" onChange={handleFileChange} />
                      {importFile ? (
                        <div className="text-center">
                          <FileSpreadsheet className="w-8 h-8 text-primary-500 mx-auto mb-1" />
                          <p className="text-sm font-medium text-primary-600 dark:text-primary-400">{importFile.name}</p>
                          <p className="text-xs text-gray-400">{(importFile.size / 1024).toFixed(1)} KB</p>
                        </div>
                      ) : (
                        <div className="text-center">
                          <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                          <p className="text-sm text-gray-500 dark:text-gray-400">Cliquez pour sélectionner un fichier</p>
                          <p className="text-xs text-gray-400 mt-1">.xlsx, .xls ou .csv</p>
                        </div>
                      )}
                    </label>
                  </div>

                  {importError && (
                    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3 flex items-center gap-2 text-sm text-red-700 dark:text-red-300">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />{importError}
                    </div>
                  )}

                  <div className="flex gap-3">
                    <button onClick={closeImport} className="btn-secondary flex-1">Annuler</button>
                    <button onClick={handleImport} disabled={!importFile || importing} className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-50">
                      <Upload className="w-4 h-4" />
                      {importing ? 'Import en cours...' : 'Importer'}
                    </button>
                  </div>
                </>
              )}

              {/* Résultats import */}
              {importResult && (
                <div className="space-y-4">
                  <div className={`rounded-xl p-4 flex items-center gap-3 ${importResult.nbErreurs === 0 ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800' : 'bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800'}`}>
                    <CheckCircle className={`w-6 h-6 flex-shrink-0 ${importResult.nbErreurs === 0 ? 'text-green-500' : 'text-yellow-500'}`} />
                    <div>
                      <p className={`font-semibold text-sm ${importResult.nbErreurs === 0 ? 'text-green-700 dark:text-green-300' : 'text-yellow-700 dark:text-yellow-300'}`}>
                        {importResult.nbOk} importé{importResult.nbOk > 1 ? 's' : ''} sur {importResult.resultats?.length || 0}
                      </p>
                      {importResult.nbErreurs > 0 && (
                        <p className="text-xs text-yellow-600 dark:text-yellow-400">{importResult.nbErreurs} erreur{importResult.nbErreurs > 1 ? 's' : ''}</p>
                      )}
                    </div>
                  </div>

                  <div className="max-h-52 overflow-y-auto space-y-1">
                    {importResult.resultats?.map((r, i) => (
                      <div key={i} className={`flex items-center gap-2 text-xs p-2 rounded-lg ${r.statut === 'OK' ? 'bg-green-50 dark:bg-green-900/10 text-green-700 dark:text-green-400' : 'bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400'}`}>
                        {r.statut === 'OK' ? <CheckCircle className="w-3.5 h-3.5 flex-shrink-0" /> : <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />}
                        <span>Ligne {r.ligne} — {r.email}</span>
                        {r.message && <span className="text-gray-400 ml-auto">{r.message}</span>}
                      </div>
                    ))}
                  </div>

                  <button onClick={closeImport} className="btn-primary w-full">Fermer</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal Credentials */}
      {credentialsModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-sm">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <Key className="w-5 h-5 text-primary-500" />
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Identifiants de connexion</h3>
              </div>
              <button onClick={() => setCredentialsModal(null)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="p-6">
              {credentialsModal.loading ? (
                <div className="flex justify-center py-6"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div></div>
              ) : credentialsModal.error ? (
                <div className="text-red-500 text-sm text-center py-4">{credentialsModal.error}</div>
              ) : (
                <div className="space-y-4">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Salarié : <span className="font-medium text-gray-900 dark:text-white">{credentialsModal.salarie.prenom} {credentialsModal.salarie.nom}</span>
                  </p>
                  <div className="space-y-3">
                    <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-3">
                      <p className="text-xs text-gray-400 mb-1">Email de connexion</p>
                      <p className="font-mono text-sm text-gray-900 dark:text-white">{credentialsModal.data?.email}</p>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-3">
                      <p className="text-xs text-gray-400 mb-1">Téléphone</p>
                      <p className="font-mono text-sm text-gray-900 dark:text-white">{credentialsModal.data?.telephone}</p>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-3">
                      <p className="text-xs text-gray-400 mb-1">Matricule</p>
                      <p className="font-mono text-sm text-gray-900 dark:text-white">{credentialsModal.data?.matricule}</p>
                    </div>
                  </div>
                  <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-3">
                    <p className="text-xs text-amber-700 dark:text-amber-300">
                      Le mot de passe est le code PIN défini lors de la création du compte.
                    </p>
                  </div>
                  <button onClick={() => setCredentialsModal(null)} className="btn-secondary w-full">Fermer</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal Suppression */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-sm p-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Supprimer le salarié ?</h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
              {deleteConfirm.prenom} {deleteConfirm.nom} sera désactivé définitivement.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="btn-secondary flex-1">Annuler</button>
              <button onClick={() => handleDelete(deleteConfirm.id)} className="flex-1 bg-red-500 hover:bg-red-600 text-white rounded-lg px-4 py-2 font-medium transition-colors">
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </EntrepriseLayout>
  );
}
