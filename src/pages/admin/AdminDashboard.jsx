import { useState, useEffect } from 'react';
import { 
  Building2, 
  Users, 
  Utensils, 
  TrendingUp,
  DollarSign,
  Activity,
  Plus,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { adminService } from '../../services/adminService';
import { restaurantService } from '../../services/restaurantService';
import { entrepriseService } from '../../services/entrepriseService';
import { transactionService } from '../../services/transactionService';
import AdminLayout from '../../components/AdminLayout';

export default function AdminDashboard() {
  const [dashboardData, setDashboardData] = useState({
    totalEntreprises: 0,
    totalSalaries: 0,
    totalRestaurants: 0,
    volumeTransactions: 0,
  });
  const [restaurants, setRestaurants] = useState([]);
  const [entreprises, setEntreprises] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      const [dashData, restData, entData, transData] = await Promise.all([
        adminService.getDashboard(),
        restaurantService.getAll(),
        entrepriseService.getAll(),
        transactionService.getAll(),
      ]);

      setDashboardData(dashData);
      setRestaurants(restData.restaurants || []);
      setEntreprises(entData.entreprises || []);
      setTransactions(transData.transactions || []);
    } catch (error) {
      console.error('Erreur chargement dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calculer les données pour les graphiques
  const getTransactionsParMois = () => {
    const moisActuel = new Date().getMonth();
    const mois = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
    const data = [];

    for (let i = 5; i >= 0; i--) {
      const moisIndex = (moisActuel - i + 12) % 12;
      const transactionsDuMois = transactions.filter(t => {
        const date = new Date(t.date);
        return date.getMonth() === moisIndex;
      });
      
      const montant = transactionsDuMois.reduce((sum, t) => sum + (t.montant || 0), 0);
      data.push({ mois: mois[moisIndex], montant });
    }

    return data;
  };

  const repartitionData = [
    { name: 'Entreprises', value: dashboardData.totalEntreprises, color: '#f5870f' },
    { name: 'Restaurants', value: dashboardData.totalRestaurants, color: '#22c55e' },
    { name: 'Salariés', value: dashboardData.totalSalaries, color: '#3b82f6' },
  ];

  // Top 5 restaurants par nombre de transactions
  const topRestaurants = restaurants
    .sort((a, b) => (b.nombreTransactions || 0) - (a.nombreTransactions || 0))
    .slice(0, 5);

  // Top 5 entreprises par nombre de salariés
  const topEntreprises = entreprises
    .sort((a, b) => (b.nombreSalaries || 0) - (a.nombreSalaries || 0))
    .slice(0, 5);

  // Transactions récentes
  const recentTransactions = transactions.slice(0, 5);

  // Statistiques par type de transaction
  const transactionsByType = transactions.reduce((acc, t) => {
    acc[t.type] = (acc[t.type] || 0) + 1;
    return acc;
  }, {});

  const typeTransactionData = Object.entries(transactionsByType).map(([type, count]) => ({
    type,
    count,
  }));

  const StatCard = ({ icon: Icon, title, value, subtitle, color,colorIcon, trend, trendUp }) => (
    <div className="card hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-600 mb-1">{title}</p>
          <h3 className="text-3xl font-bold text-gray-900 mb-1">{value}</h3>
          {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
        </div>
        <div className={`w-20 h-12 rounded-bl-full flex items-center justify-center -translate-y-1/2 translate-x-6 ${color}`}>
          <Icon className={`w-6 h-6 ${colorIcon}`} />
        </div>
      </div>
      {trend && (
        <div className="mt-4 flex items-center gap-2 text-sm">
          {trendUp ? (
            <ArrowUpRight className="w-4 h-4 text-secondary-500" />
          ) : (
            <ArrowDownRight className="w-4 h-4 text-red-500" />
          )}
          <span className={`font-medium ${trendUp ? 'text-secondary-500' : 'text-red-500'}`}>
            {trend}
          </span>
          <span className="text-gray-500">vs mois dernier</span>
        </div>
      )}
    </div>
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-sm text-gray-500 mt-1">Vue d'ensemble de la plateforme</p>
          </div>
           <div className="card bg-transparent dark:bg-transparent  dark:border-none dark:shadow-none border-none shadow-none">
       
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Link to="/admin/entreprises" className="p-4 border-2 border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all text-left">
                  <Building2 className="w-8 h-8 text-primary-500 mb-2" />
                  <p className="font-medium text-gray-900  text-sm">Nouvelle entreprise</p>
                </Link>
                <Link to="/admin/restaurants" className="p-4 border-2 border-gray-200 rounded-lg hover:border-secondary-500 hover:bg-secondary-50 transition-all text-left">
                  <Utensils className="w-8 h-8 text-secondary-500 mb-2" />
                  <p className="font-medium text-gray-900 text-sm">Nouveau restaurant</p>
                </Link>
                <Link to="/admin/salaries" className="p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all text-left">
                  <Users className="w-8 h-8 text-blue-500 mb-2" />
                  <p className="font-medium text-gray-900 text-sm">Voir les salariés</p>
                </Link>
                <Link to="/admin/transactions" className="p-4 border-2 border-gray-200 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-all text-left">
                  <DollarSign className="w-8 h-8 text-purple-500 mb-2" />
                  <p className="font-medium text-gray-900 text-sm">Transactions</p>
                </Link>
              </div>
            </div>
        </div>
         {/* Actions Rapides */}
           
        {/* Content */}
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                icon={Building2}
                title="Entreprises"
                value={dashboardData.totalEntreprises}
                subtitle="Clients actifs"
                color="bg-primary-300"
                colorIcon="text-primary-500"
                trend="+12%"
                trendUp={true}
              />
              <StatCard
                icon={Users}
                title="Salariés"
                value={dashboardData.totalSalaries}
                subtitle="Utilisateurs actifs"
                color="bg-blue-300"
                colorIcon="text-blue-500"
                trend="+8%"
                trendUp={true}
              />
              <StatCard
                icon={Utensils}
                title="Restaurants"
                value={dashboardData.totalRestaurants}
                subtitle="Partenaires"
                color="bg-secondary-300"
                colorIcon="text-secondary-500"
                trend="+13%"
                trendUp={true}
              />
              <StatCard
                icon={DollarSign}
                title="Volume"
                value={`${(dashboardData.volumeTransactions / 1000000).toFixed(1)}M`}
                subtitle="FCFA de transactions"
                color="bg-purple-300"
                colorIcon="text-purple-500"
                trend="+23%"
                trendUp={true}
              />
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Transactions Chart */}
              <div className="card">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Évolution des Transactions</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={getTransactionsParMois()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="mois" stroke="#6b7280" />
                    <YAxis stroke="#6b7280" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                      formatter={(value) => `${(value / 1000).toFixed(0)}K FCFA`}
                    />
                    <Line type="monotone" dataKey="montant" stroke="#f5870f" strokeWidth={3} dot={{ fill: '#f5870f', r: 5 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Répartition Chart */}
              <div className="card">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Répartition des Acteurs</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={repartitionData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {repartitionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Transactions par Type */}
            {typeTransactionData.length > 0 && (
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-900">Transactions par Type</h3>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Activity className="w-4 h-4" />
                    <span>{transactions.length} transactions</span>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  {typeTransactionData.map((item, index) => {
                    const colors = {
                      PAIEMENT: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
                      RECHARGEMENT: { bg: 'bg-secondary-50', text: 'text-secondary-700', border: 'border-secondary-200' },
                      REMBOURSEMENT: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
                    };
                    const color = colors[item.type] || { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200' };
                    const percentage = ((item.count / transactions.length) * 100).toFixed(1);
                    
                    return (
                      <div key={index} className={`p-4 rounded-lg border-2 ${color.border} ${color.bg}`}>
                        <div className="flex items-center justify-between mb-2">
                          <span className={`text-sm font-medium ${color.text}`}>{item.type}</span>
                          <span className={`text-xs font-bold ${color.text}`}>{percentage}%</span>
                        </div>
                        <p className={`text-2xl font-bold ${color.text}`}>{item.count}</p>
                        <div className="mt-2 bg-white rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${color.text.replace('text-', 'bg-')}`}
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={typeTransactionData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis type="number" stroke="#6b7280" />
                    <YAxis dataKey="type" type="category" stroke="#6b7280" width={120} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                      formatter={(value) => [`${value} transactions`, 'Nombre']}
                    />
                    <Bar dataKey="count" radius={[0, 8, 8, 0]}>
                      {typeTransactionData.map((entry, index) => {
                        const colors = ['#3b82f6', '#22c55e', '#a855f7'];
                        return <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />;
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Top Restaurants & Entreprises */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Top Restaurants */}
              <div className="card">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-bold text-gray-900">Top Restaurants</h3>
                  <Link to="/admin/restaurants" className="text-primary-500 hover:text-primary-600 text-sm font-medium">
                    Voir tout →
                  </Link>
                </div>
                <div className="space-y-4">
                  {topRestaurants.length === 0 ? (
                    <p className="text-center text-gray-500 py-8">Aucun restaurant</p>
                  ) : (
                    topRestaurants.map((resto, index) => (
                      <div key={resto.id} className="flex items-center gap-3 pb-4 border-b border-gray-100 last:border-0">
                        <div className="w-10 h-10 bg-secondary-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Utensils className="w-5 h-5 text-secondary-500" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 truncate">{resto.nom}</p>
                          <p className="text-sm text-gray-500">{resto.nombreTransactions || 0} transactions</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-gray-900">{resto.commission || 6}%</p>
                          <p className="text-xs text-gray-500">Commission</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Top Entreprises */}
              <div className="card">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-bold text-gray-900">Top Entreprises</h3>
                  <Link to="/admin/entreprises" className="text-primary-500 hover:text-primary-600 text-sm font-medium">
                    Voir tout →
                  </Link>
                </div>
                <div className="space-y-4">
                  {topEntreprises.length === 0 ? (
                    <p className="text-center text-gray-500 py-8">Aucune entreprise</p>
                  ) : (
                    topEntreprises.map((entreprise, index) => (
                      <div key={entreprise.id} className="flex items-center gap-3 pb-4 border-b border-gray-100 last:border-0">
                        <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Building2 className="w-5 h-5 text-primary-500" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 truncate">{entreprise.nom}</p>
                          <p className="text-sm text-gray-500">{entreprise.nombreSalaries || 0} salariés</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-gray-900">
                            {((entreprise.soldeCredit || 0) / 1000).toFixed(0)}K
                          </p>
                          <p className="text-xs text-gray-500">FCFA</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Transactions Récentes */}
            <div className="card">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-gray-900">Transactions Récentes</h3>
                <Link to="/admin/transactions" className="text-primary-500 hover:text-primary-600 text-sm font-medium">
                  Voir tout →
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Date</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Salarié</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Restaurant</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Type</th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-gray-600">Montant</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentTransactions.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="text-center py-8 text-gray-500">
                          Aucune transaction
                        </td>
                      </tr>
                    ) : (
                      recentTransactions.map((transaction) => (
                        <tr key={transaction.id} className="border-t border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-4 text-sm text-gray-600">
                            {new Date(transaction.date).toLocaleDateString('fr-FR')}
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-900">{transaction.salarie}</td>
                          <td className="py-3 px-4 text-sm text-gray-900">{transaction.restaurant}</td>
                          <td className="py-3 px-4">
                            <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-700">
                              {transaction.type}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-sm text-right font-medium text-gray-900">
                            {transaction.montant?.toLocaleString()} FCFA
                          </td>
                          <td className="py-3 px-4">
                            <span className={`text-xs px-2 py-1 rounded-full ${
                              transaction.statut === 'VALIDEE' 
                                ? 'bg-secondary-100 text-secondary-700'
                                : transaction.statut === 'EN_ATTENTE'
                                ? 'bg-yellow-100 text-yellow-700'
                                : 'bg-red-100 text-red-700'
                            }`}>
                              {transaction.statut}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
