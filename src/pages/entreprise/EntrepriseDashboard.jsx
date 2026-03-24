import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, CreditCard, TrendingUp, DollarSign, ArrowUpRight, ArrowDownRight, FileText, Activity } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';
import { entrepriseDashboardService } from '../../services/entrepriseDashboardService';
import EntrepriseLayout from '../../components/EntrepriseLayout';

const StatCard = ({ icon: Icon, title, value, subtitle, color, colorIcon, trend, trendUp }) => (
  <div className="card hover:shadow-lg transition-shadow">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">{title}</p>
        <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{value}</h3>
        {subtitle && <p className="text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>}
      </div>
      <div className={`w-20 h-12 rounded-bl-full flex items-center justify-center -translate-y-1/2 translate-x-6 ${color}`}>
        <Icon className={`w-6 h-6 ${colorIcon}`} />
      </div>
    </div>
    {trend && (
      <div className="mt-4 flex items-center gap-2 text-sm">
        {trendUp ? <ArrowUpRight className="w-4 h-4 text-secondary-500" /> : <ArrowDownRight className="w-4 h-4 text-red-500" />}
        <span className={`font-medium ${trendUp ? 'text-secondary-500' : 'text-red-500'}`}>{trend}</span>
        <span className="text-gray-500 dark:text-gray-400">ce mois</span>
      </div>
    )}
  </div>
);

export default function EntrepriseDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const res = await entrepriseDashboardService.getDashboard();
      setData(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <EntrepriseLayout>
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    </EntrepriseLayout>
  );

  const stats = data?.stats || {};
  const evolution = data?.evolutionMensuelle || [];
  const dernieres = data?.dernieresTransactions || [];
  const entreprise = data?.entreprise || {};

  return (
    <EntrepriseLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Bienvenue sur votre espace RH 👋</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Gérez les titres-restaurant Mealo de vos salariés, suivez les rechargements et pilotez vos finances.</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{entreprise.nom}</p>
          </div>
          <div className="card bg-transparent dark:bg-transparent border-none shadow-none p-0">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Link to="/entreprise/salaries" className="p-3 border-2 border-gray-200 dark:border-gray-700 rounded-lg hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all text-left">
                <Users className="w-7 h-7 text-primary-500 mb-1" />
                <p className="font-medium text-gray-900 dark:text-white text-xs">Salariés</p>
              </Link>
              <Link to="/entreprise/recharger" className="p-3 border-2 border-gray-200 dark:border-gray-700 rounded-lg hover:border-secondary-500 hover:bg-secondary-50 dark:hover:bg-secondary-900/20 transition-all text-left">
                <CreditCard className="w-7 h-7 text-secondary-500 mb-1" />
                <p className="font-medium text-gray-900 dark:text-white text-xs">Recharger</p>
              </Link>
              <Link to="/entreprise/facturation" className="p-3 border-2 border-gray-200 dark:border-gray-700 rounded-lg hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all text-left">
                <FileText className="w-7 h-7 text-blue-500 mb-1" />
                <p className="font-medium text-gray-900 dark:text-white text-xs">Factures</p>
              </Link>
              <Link to="/entreprise/finances" className="p-3 border-2 border-gray-200 dark:border-gray-700 rounded-lg hover:border-purple-500 hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-all text-left">
                <TrendingUp className="w-7 h-7 text-purple-500 mb-1" />
                <p className="font-medium text-gray-900 dark:text-white text-xs">Finances</p>
              </Link>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard icon={Users} title="Salariés" value={stats.nombreSalaries || 0}
            subtitle="Effectif total" color="bg-primary-300" colorIcon="text-primary-500" />
          <StatCard icon={DollarSign} title="Solde Salariés" value={`${((stats.soldeTotalSalaries || 0) / 1000).toFixed(0)}K`}
            subtitle="FCFA total" color="bg-secondary-300" colorIcon="text-secondary-500" />
          <StatCard icon={CreditCard} title="Recharges" value={`${((stats.montantTotalRecharges || 0) / 1000).toFixed(0)}K`}
            subtitle="FCFA rechargés" color="bg-blue-300" colorIcon="text-blue-500" />
          <StatCard icon={TrendingUp} title="Paiements" value={`${((stats.montantTotalPaiements || 0) / 1000).toFixed(0)}K`}
            subtitle="FCFA dépensés" color="bg-purple-300" colorIcon="text-purple-500" />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Évolution des 6 derniers mois</h3>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={evolution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="mois" stroke="#6b7280" />
                <YAxis stroke="#6b7280" tickFormatter={v => `${(v/1000).toFixed(0)}K`} />
                <Tooltip formatter={v => `${v.toLocaleString()} FCFA`} contentStyle={{ borderRadius: '8px' }} />
                <Legend />
                <Line type="monotone" dataKey="recharges" name="Recharges" stroke="#f5870f" strokeWidth={3} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="paiements" name="Paiements" stroke="#22c55e" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Recharges vs Paiements</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={evolution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="mois" stroke="#6b7280" />
                <YAxis stroke="#6b7280" tickFormatter={v => `${(v/1000).toFixed(0)}K`} />
                <Tooltip formatter={v => `${v.toLocaleString()} FCFA`} contentStyle={{ borderRadius: '8px' }} />
                <Legend />
                <Bar dataKey="recharges" name="Recharges" fill="#f5870f" radius={[4, 4, 0, 0]} />
                <Bar dataKey="paiements" name="Paiements" fill="#22c55e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Transactions récentes */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Transactions récentes</h3>
            <Link to="/entreprise/finances" className="text-primary-500 hover:text-primary-600 text-sm font-medium">Voir tout →</Link>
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
                {dernieres.length === 0 ? (
                  <tr><td colSpan="4" className="text-center py-8 text-gray-500">Aucune transaction</td></tr>
                ) : dernieres.map(t => (
                  <tr key={t.id} className="border-t border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="py-3 px-4 text-gray-500 dark:text-gray-400">
                      {new Date(t.date).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${t.type === 'RECHARGEMENT' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                        {t.type}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-gray-900 dark:text-white">
                      {t.montant?.toLocaleString()} FCFA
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
