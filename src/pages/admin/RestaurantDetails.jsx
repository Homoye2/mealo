import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Utensils, Mail, Phone, MapPin, Calendar, DollarSign, TrendingUp, Activity } from 'lucide-react';
import { restaurantService } from '../../services/restaurantService';
import { transactionService } from '../../services/transactionService';
import AdminLayout from '../../components/AdminLayout';

export default function RestaurantDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [restaurant, setRestaurant] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRestaurantDetails();
  }, [id]);

  const loadRestaurantDetails = async () => {
    try {
      const data = await restaurantService.getById(id);
      setRestaurant(data);
      
      // Charger les transactions du restaurant
      const transData = await transactionService.getAll();
      const restaurantTransactions = transData.transactions?.filter(
        t => t.restaurant?.id === parseInt(id)
      ) || [];
      setTransactions(restaurantTransactions);
    } catch (error) {
      console.error('Erreur chargement détails:', error);
    } finally {
      setLoading(false);
    }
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
        <div className="text-center py-12">
          <p className="text-gray-500">Restaurant non trouvé</p>
          <button onClick={() => navigate('/admin/restaurants')} className="btn-primary mt-4">
            Retour à la liste
          </button>
        </div>
      </AdminLayout>
    );
  }

  const totalTransactions = transactions.length;
  const totalMontant = transactions.reduce((sum, t) => sum + (t.montant || 0), 0);
  const transactionsReussies = transactions.filter(t => t.statut === 'REUSSIE').length;

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/admin/restaurants')}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Détails du Restaurant</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Informations complètes et statistiques</p>
          </div>
        </div>

        {/* Restaurant Info Card */}
        <div className="card">
          <div className="flex items-start gap-6">
            <div className="w-20 h-20 bg-secondary-100 dark:bg-secondary-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
              <Utensils className="w-10 h-10 text-secondary-500 dark:text-secondary-400" />
            </div>
            <div className="flex-1">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{restaurant.nom}</h2>
                  <span className={`inline-block mt-2 text-sm px-3 py-1 rounded-full font-medium ${
                    restaurant.statut === 'ACTIF' 
                      ? 'bg-secondary-100 dark:bg-secondary-900/30 text-secondary-700 dark:text-secondary-400'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                  }`}>
                    {restaurant.statut || 'ACTIF'}
                  </span>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                  <Mail className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Email</p>
                    <p className="font-medium">{restaurant.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                  <Phone className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Téléphone</p>
                    <p className="font-medium">{restaurant.telephone}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                  <MapPin className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Adresse</p>
                    <p className="font-medium">{restaurant.adresse}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                  <Calendar className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Date de création</p>
                    <p className="font-medium">
                      {restaurant.createdAt ? new Date(restaurant.createdAt).toLocaleDateString('fr-FR') : 'N/A'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                <Activity className="w-6 h-6 text-blue-500 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Transactions</p>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{totalTransactions}</h3>
              </div>
            </div>
          </div>
          
          <div className="card">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-secondary-100 dark:bg-secondary-900/30 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-secondary-500 dark:text-secondary-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Transactions Réussies</p>
                <h3 className="text-2xl font-bold text-secondary-500 dark:text-secondary-400">{transactionsReussies}</h3>
              </div>
            </div>
          </div>
          
          <div className="card">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-lg flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-primary-500 dark:text-primary-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Montant Total</p>
                <h3 className="text-2xl font-bold text-primary-500 dark:text-primary-400">
                  {totalMontant.toLocaleString()} FCFA
                </h3>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="card">
          <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4">Transactions Récentes</h3>
          {transactions.length === 0 ? (
            <p className="text-center py-8 text-gray-500 dark:text-gray-400">Aucune transaction</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">Date</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">Salarié</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">Montant</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.slice(0, 10).map((transaction) => (
                    <tr key={transaction.id} className="border-t border-gray-100 dark:border-gray-700">
                      <td className="py-3 px-4 text-sm text-gray-600 dark:text-gray-300">
                        {new Date(transaction.createdAt).toLocaleDateString('fr-FR')}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-900 dark:text-gray-100">
                        {transaction.salarie?.prenom} {transaction.salarie?.nom}
                      </td>
                      <td className="py-3 px-4 text-sm font-medium text-gray-900 dark:text-gray-100">
                        {transaction.montant?.toLocaleString()} FCFA
                      </td>
                      <td className="py-3 px-4">
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                          transaction.statut === 'REUSSIE'
                            ? 'bg-secondary-100 dark:bg-secondary-900/30 text-secondary-700 dark:text-secondary-400'
                            : transaction.statut === 'EN_ATTENTE'
                            ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400'
                            : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                        }`}>
                          {transaction.statut}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
