import { useState, useEffect } from 'react';
import { CreditCard, Users, CheckSquare, Square, AlertCircle, CheckCircle, ToggleLeft, ToggleRight } from 'lucide-react';
import { entrepriseDashboardService } from '../../services/entrepriseDashboardService';
import EntrepriseLayout from '../../components/EntrepriseLayout';

const PRESETS = [5000, 10000, 25000, 50000, 100000];

export default function EntrepriseRecharger() {
  const [salaries, setSalaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState('uniforme'); // 'uniforme' | 'individuel'

  // Mode uniforme
  const [selected, setSelected] = useState([]);
  const [montant, setMontant] = useState('');

  // Mode individuel : { [salarieId]: montant }
  const [montantsIndividuels, setMontantsIndividuels] = useState({});

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const res = await entrepriseDashboardService.getSalaries();
      setSalaries(res.salaries || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  // --- Mode uniforme ---
  const toggleAll = () => {
    setSelected(selected.length === salaries.length ? [] : salaries.map(s => s.id));
  };
  const toggleOne = (id) => {
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };
  const montantNum = parseFloat(montant) || 0;
  const totalUniforme = montantNum * selected.length;

  // --- Mode individuel ---
  const toggleIndividuel = (id) => {
    setMontantsIndividuels(prev => {
      const next = { ...prev };
      if (next[id] !== undefined) { delete next[id]; }
      else { next[id] = ''; }
      return next;
    });
  };
  const setMontantIndividuel = (id, val) => {
    setMontantsIndividuels(prev => ({ ...prev, [id]: val }));
  };
  const selectedIndividuel = Object.keys(montantsIndividuels);
  const totalIndividuel = Object.values(montantsIndividuels).reduce((sum, v) => sum + (parseFloat(v) || 0), 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'uniforme') {
      if (selected.length === 0) { setError('Sélectionnez au moins un salarié'); return; }
      if (montantNum < 1000) { setError('Le montant minimum est de 1 000 FCFA'); return; }
      setSaving(true);
      try {
        const res = await entrepriseDashboardService.rechargerComptes({ salarieIds: selected, montant: montantNum });
        setSuccess(res.data);
        setSelected([]); setMontant('');
        load();
      } catch (err) {
        setError(err.response?.data?.message || 'Une erreur est survenue');
      } finally { setSaving(false); }
    } else {
      if (selectedIndividuel.length === 0) { setError('Sélectionnez au moins un salarié'); return; }
      const recharges = selectedIndividuel.map(id => ({ salarieId: id, montant: parseFloat(montantsIndividuels[id]) || 0 }));
      const invalid = recharges.find(r => r.montant < 1000);
      if (invalid) { setError('Chaque montant doit être au minimum 1 000 FCFA'); return; }
      setSaving(true);
      try {
        const res = await entrepriseDashboardService.rechargerIndividuel(recharges);
        setSuccess(res.data);
        setMontantsIndividuels({});
        load();
      } catch (err) {
        setError(err.response?.data?.message || 'Une erreur est survenue');
      } finally { setSaving(false); }
    }
  };

  const resetSuccess = () => setSuccess(null);

  return (
    <EntrepriseLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Recharger les cartes</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Rechargez les titres-restaurant de vos salariés</p>
        </div>

        {success && (
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-3">
              <CheckCircle className="w-6 h-6 text-green-500" />
              <h3 className="font-bold text-green-700 dark:text-green-300">Rechargement effectué</h3>
            </div>
            <p className="text-green-600 dark:text-green-400 text-sm">
              {success.nombreSalaries} salarié{success.nombreSalaries > 1 ? 's' : ''} rechargé{success.nombreSalaries > 1 ? 's' : ''} — Total : {success.montantTotal?.toLocaleString()} FCFA
            </p>
            <p className="text-green-500 text-xs mt-1">Facture : {success.numeroFacture}</p>
            {success.resultats && (
              <div className="mt-3 space-y-1 max-h-40 overflow-y-auto">
                {success.resultats.map((r, i) => (
                  <div key={i} className={`text-xs flex items-center gap-2 ${r.succes ? 'text-green-600 dark:text-green-400' : 'text-red-500'}`}>
                    {r.succes ? <CheckCircle className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                    {r.nom} — {r.montant?.toLocaleString()} FCFA
                  </div>
                ))}
              </div>
            )}
            <button onClick={resetSuccess} className="mt-3 text-sm text-green-600 dark:text-green-400 underline">Nouveau rechargement</button>
          </div>
        )}

        {!success && (
          <>
            {/* Toggle mode */}
            <div className="flex items-center gap-4 p-4 card">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Mode de rechargement :</span>
              <div className="flex rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700">
                <button
                  type="button"
                  onClick={() => setMode('uniforme')}
                  className={`px-4 py-2 text-sm font-medium transition-colors ${mode === 'uniforme' ? 'bg-primary-500 text-white' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
                >
                  Même montant pour tous
                </button>
                <button
                  type="button"
                  onClick={() => setMode('individuel')}
                  className={`px-4 py-2 text-sm font-medium transition-colors ${mode === 'individuel' ? 'bg-primary-500 text-white' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
                >
                  Montants individuels
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Liste salariés */}
              <div className="lg:col-span-2 card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-gray-900 dark:text-white">Sélectionner les salariés</h3>
                  {mode === 'uniforme' && (
                    <button type="button" onClick={toggleAll} className="flex items-center gap-2 text-sm text-primary-500 hover:text-primary-600">
                      {selected.length === salaries.length ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                      {selected.length === salaries.length ? 'Tout désélectionner' : 'Tout sélectionner'}
                    </button>
                  )}
                </div>

                {loading ? (
                  <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div></div>
                ) : salaries.length === 0 ? (
                  <div className="text-center py-8 text-gray-400 dark:text-gray-500">
                    <Users className="w-10 h-10 mx-auto mb-2 opacity-30" />
                    <p>Aucun salarié</p>
                  </div>
                ) : mode === 'uniforme' ? (
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {salaries.map(s => {
                      const isSelected = selected.includes(s.id);
                      return (
                        <label key={s.id} className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors border-2 ${isSelected ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-100 dark:border-gray-700 hover:border-gray-200 dark:hover:border-gray-600'}`}>
                          <input type="checkbox" checked={isSelected} onChange={() => toggleOne(s.id)} className="sr-only" />
                          <div className={`w-5 h-5 rounded flex items-center justify-center flex-shrink-0 ${isSelected ? 'bg-primary-500' : 'border-2 border-gray-300 dark:border-gray-600'}`}>
                            {isSelected && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-gray-900 dark:text-white text-sm">{s.prenom} {s.nom}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">{s.matricule}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-semibold text-gray-900 dark:text-white">{(s.solde || 0).toLocaleString()} F</p>
                            <p className="text-xs text-gray-400">solde actuel</p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                ) : (
                  /* Mode individuel */
                  <div className="space-y-2 max-h-[480px] overflow-y-auto">
                    {salaries.map(s => {
                      const isSelected = montantsIndividuels[s.id] !== undefined;
                      return (
                        <div key={s.id} className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-colors ${isSelected ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-100 dark:border-gray-700'}`}>
                          <button type="button" onClick={() => toggleIndividuel(s.id)} className="flex-shrink-0">
                            <div className={`w-5 h-5 rounded flex items-center justify-center ${isSelected ? 'bg-primary-500' : 'border-2 border-gray-300 dark:border-gray-600'}`}>
                              {isSelected && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                            </div>
                          </button>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-gray-900 dark:text-white text-sm">{s.prenom} {s.nom}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">{s.matricule} · Solde : {(s.solde || 0).toLocaleString()} F</p>
                          </div>
                          {isSelected && (
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <input
                                type="number"
                                className="input w-32 text-right text-sm py-1.5"
                                placeholder="Montant"
                                min="1000"
                                value={montantsIndividuels[s.id]}
                                onChange={e => setMontantIndividuel(s.id, e.target.value)}
                                onClick={e => e.stopPropagation()}
                              />
                              <span className="text-xs text-gray-400 whitespace-nowrap">FCFA</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Panneau droite */}
              <div className="space-y-4">
                {mode === 'uniforme' && (
                  <div className="card">
                    <h3 className="font-bold text-gray-900 dark:text-white mb-4">Montant par salarié</h3>
                    <div className="grid grid-cols-3 gap-2 mb-4">
                      {PRESETS.map(p => (
                        <button key={p} type="button" onClick={() => setMontant(String(p))}
                          className={`py-2 px-1 text-xs rounded-lg border-2 font-medium transition-colors ${montant === String(p) ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-600' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-primary-300'}`}>
                          {(p / 1000).toFixed(0)}K
                        </button>
                      ))}
                    </div>
                    <div>
                      <label className="label">Montant personnalisé (FCFA)</label>
                      <input type="number" className="input" value={montant} onChange={e => setMontant(e.target.value)} placeholder="Ex: 50000" min="1000" />
                    </div>
                  </div>
                )}

                {/* Récapitulatif */}
                <div className="card bg-gray-50 dark:bg-gray-800/50">
                  <h3 className="font-bold text-gray-900 dark:text-white mb-3">Récapitulatif</h3>
                  {mode === 'uniforme' ? (
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between text-gray-600 dark:text-gray-400">
                        <span>Salariés sélectionnés</span>
                        <span className="font-medium text-gray-900 dark:text-white">{selected.length}</span>
                      </div>
                      <div className="flex justify-between text-gray-600 dark:text-gray-400">
                        <span>Montant / salarié</span>
                        <span className="font-medium text-gray-900 dark:text-white">{montantNum.toLocaleString()} FCFA</span>
                      </div>
                      <div className="border-t border-gray-200 dark:border-gray-700 pt-2 flex justify-between font-bold text-gray-900 dark:text-white">
                        <span>Total</span>
                        <span className="text-primary-500">{totalUniforme.toLocaleString()} FCFA</span>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between text-gray-600 dark:text-gray-400">
                        <span>Salariés sélectionnés</span>
                        <span className="font-medium text-gray-900 dark:text-white">{selectedIndividuel.length}</span>
                      </div>
                      {selectedIndividuel.length > 0 && (
                        <div className="space-y-1 max-h-40 overflow-y-auto border-t border-gray-200 dark:border-gray-700 pt-2">
                          {selectedIndividuel.map(id => {
                            const s = salaries.find(x => x.id === id);
                            const m = parseFloat(montantsIndividuels[id]) || 0;
                            return (
                              <div key={id} className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                                <span className="truncate max-w-[120px]">{s?.prenom} {s?.nom}</span>
                                <span className={m > 0 ? 'text-gray-900 dark:text-white font-medium' : 'text-red-400'}>{m > 0 ? `${m.toLocaleString()} F` : '—'}</span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                      <div className="border-t border-gray-200 dark:border-gray-700 pt-2 flex justify-between font-bold text-gray-900 dark:text-white">
                        <span>Total</span>
                        <span className="text-primary-500">{totalIndividuel.toLocaleString()} FCFA</span>
                      </div>
                    </div>
                  )}
                </div>

                {error && (
                  <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3 flex items-center gap-2 text-sm text-red-700 dark:text-red-300">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />{error}
                  </div>
                )}

                <button type="submit" disabled={saving || (mode === 'uniforme' ? selected.length === 0 || !montantNum : selectedIndividuel.length === 0)}
                  className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                  <CreditCard className="w-4 h-4" />
                  {saving ? 'Rechargement...' : 'Recharger'}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </EntrepriseLayout>
  );
}
