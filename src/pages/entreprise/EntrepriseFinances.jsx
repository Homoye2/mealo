import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, DollarSign, Filter } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { entrepriseDashboardService } from '../../services/entrepriseDashboardService';
import EntrepriseLayout from '../../components/EntrepriseLayout';

export default function EntrepriseFinances() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('ALL');

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const res = await entrepriseDashboardService.getFinances();
      setData(res);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  if (loading) return (
    <EntrepriseLayout>
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    </EntrepriseLayout>
  );

  const transactions = (data?.transactions || []).filter(t => filterType === 'ALL' || t.type === filterType);

  return (
    <EntrepriseLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Finances</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Vue financière complète de votre entreprise</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-primary-500" />
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Solde Crédit</p>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{(data?.soldeCredit || 0).toLocaleString()} F</h3>
          </div>
          <div className="card">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-blue-500" />
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Recharges</p>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{(data?.totalRecharges || 0).toLocaleString()} F</h3>
            <p className="text-xs text-gray-400 mt-1">{data?.nombreRecharges || 0} opérations</p>
          </div>
          <div className="card">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <TrendingDown className="w-5 h-5 text-purple-500" />
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Paiements</p>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{(data?.totalPaiements || 0).toLocaleString()} F</h3>
            <p className="text-xs text-gray-400 mt-1">{data?.nombrePaiements || 0} opérations</p>
          </div>
          <div className="card">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-secondary-100 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-secondary-500" />
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Solde restant</p>
            </div>
            <h3 className="text-2xl font-bold text-secondary-500">
              {((data?.totalRecharges || 0) - (data?.totalPaiements || 0)).toLocaleString()} F
            </h3>
          </div>
        </div>

        {/* Graphique */}
        <div className="card">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Évolution sur 12 mois</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data?.evolutionMensuelle || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="mois" stroke="#6b7280" />
              <YAxis stroke="#6b7280" tickFormatter={v => `${(v/1000).toFixed(0)}K`} />
              <Tooltip formatter={v => `${v.toLocaleString()} FCFA`} contentStyle={{ borderRadius: '8px' }} />
              <Legend />
              <Line type="monotone" dataKey="recharges" name="Recharges" stroke="#f5870f" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="paiements" name="Paiements" stroke="#22c55e" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Historique transactions */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Historique des transactions</h3>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <select value={filterType} onChange={e => setFilterType(e.target.value)} className="input text-sm py-1.5">
                <option value="ALL">Tous</option>
                <option value="RECHARGEMENT">Rechargements</option>
                <option value="PAIEMENT">Paiements</option>
              </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-300">Date</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-300">Type</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-600 dark:text-gray-300">Montant</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-300">Statut</th>
                </tr>
              </thead>
              <tbody>
                {transactions.length === 0 ? (
                  <tr><td colSpan="4" className="text-center py-8 text-gray-400">Aucune transaction</td></tr>
                ) : transactions.map(t => (
                  <tr key={t.id} className="border-t border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="py-3 px-4 text-gray-500 dark:text-gray-400">
                      {new Date(t.date).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${t.type === 'RECHARGEMENT' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                        {t.type}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-semibold">
                      <span className={t.type === 'RECHARGEMENT' ? 'text-blue-600' : 'text-purple-600'}>
                        {t.type === 'RECHARGEMENT' ? '+' : '-'}{t.montant?.toLocaleString()} F
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`text-xs px-2 py-1 rounded-full ${t.statut === 'VALIDEE' ? 'bg-green-100 text-green-700' : t.statut === 'EN_ATTENTE' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                        {t.statut}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </EntrepriseLayout>
  );
}
