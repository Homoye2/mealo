import { useState, useEffect } from 'react';
import { FileText, Download, Search } from 'lucide-react';
import { entrepriseDashboardService } from '../../services/entrepriseDashboardService';
import EntrepriseLayout from '../../components/EntrepriseLayout';

export default function EntrepriseFacturation() {
  const [factures, setFactures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const res = await entrepriseDashboardService.getFactures();
      setFactures(res.factures || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const filtered = factures.filter(f =>
    !search || f.numeroFacture?.toLowerCase().includes(search.toLowerCase())
  );

  const totalMontant = factures.reduce((sum, f) => sum + (f.montant || 0), 0);

  return (
    <EntrepriseLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Facturation</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Historique de vos factures de rechargement</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="card">
            <p className="text-sm text-gray-500 dark:text-gray-400">Total factures</p>
            <h3 className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{factures.length}</h3>
          </div>
          <div className="card">
            <p className="text-sm text-gray-500 dark:text-gray-400">Montant total</p>
            <h3 className="text-3xl font-bold text-primary-500 mt-1">{(totalMontant / 1000).toFixed(0)}K <span className="text-base font-normal text-gray-500">FCFA</span></h3>
          </div>
          <div className="card">
            <p className="text-sm text-gray-500 dark:text-gray-400">Factures validées</p>
            <h3 className="text-3xl font-bold text-secondary-500 mt-1">{factures.filter(f => f.statut === 'VALIDEE').length}</h3>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-3 mb-6">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="text" placeholder="Rechercher par numéro..." value={search} onChange={e => setSearch(e.target.value)} className="input pl-9 w-full" />
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-500"></div></div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 text-gray-400 dark:text-gray-500">
              <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Aucune facture</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-300">N° Facture</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-300">Date</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-600 dark:text-gray-300">Salariés</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-600 dark:text-gray-300">Montant</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-300">Statut</th>
                    <th className="py-3 px-4"></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(f => (
                    <tr key={f.id} className="border-t border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                      <td className="py-3 px-4 font-medium text-gray-900 dark:text-white">{f.numeroFacture}</td>
                      <td className="py-3 px-4 text-gray-500 dark:text-gray-400">
                        {new Date(f.date).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                      </td>
                      <td className="py-3 px-4 text-right text-gray-500 dark:text-gray-400">{f.nombreSalaries}</td>
                      <td className="py-3 px-4 text-right font-semibold text-gray-900 dark:text-white">
                        {(f.montant || 0).toLocaleString()} FCFA
                      </td>
                      <td className="py-3 px-4">
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${f.statut === 'VALIDEE' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                          {f.statut}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <button className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors" title="Télécharger">
                          <Download className="w-4 h-4 text-gray-400 hover:text-primary-500" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </EntrepriseLayout>
  );
}
