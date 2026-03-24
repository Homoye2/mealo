import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Building2, Mail, Phone, MapPin, Calendar, Users, DollarSign, TrendingUp } from 'lucide-react';
import { entrepriseService } from '../../services/entrepriseService';
import { salarieService } from '../../services/salarieService';
import { transactionService } from '../../services/transactionService';
import AdminLayout from '../../components/AdminLayout';

export default function EntrepriseDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [entreprise, setEntreprise] = useState(null);
  const [salaries, setSalaries] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEntrepriseDetails();
  }, [id]);

  const loadEntrepriseDetails = async () => {
    try {
      const data = await entrepriseService.getById(id);
      setEntreprise(data);
      
      // Charger les salariés de l'entreprise
      const salarieData = await salarieService.getAll();
      const entrepriseSalaries = salarieData.salaries?.filter(
        s => s.entreprise?.id === parseInt(id) || s.entreprise === data.nom
      ) || [];
      setSalaries(entrepriseSalaries);
      
      // Charger les transactions liées à l'entreprise
      const transData = await transactionService.getAll();
      const entrepriseTransactions = transData.transactions?.filter(
        t => entrepriseSalaries.some(s => s.id === t.salarie?.id)
      ) || [];
      setTransactions(entrepriseTransactions);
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

  if (!entreprise) {
    return (
      <AdminLayout>
        <div className="text-center py-12">
          <p className="text-gray-500">Entreprise non trouvée</p>
          <button onClick={() => navigate('/admin/entreprises')} className="btn-primary mt-4">
            Retour à la liste
          </button>
        </div>
      </AdminLayout>
    );
  }

  const totalSalaries = salaries.length;
  const salariesActifs = salaries.filter(s => s.statut === 'ACTIF').length;
  const totalSolde = salaries.reduce((sum, s) => sum + (s.solde || 0), 0);
  const totalTransactions = transactions.length;
  const totalMontantTransactions = transactions.reduce((sum, t) => sum + (t.montant || 0), 0);

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/admin/entreprises')}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Détails de l'Entreprise</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Informations complètes et statistiques</p>
          </div>
        </div>

        {/* Entreprise Info Card */}
        <div className="card">
          <div className="flex items-start gap-6">
            <div className="w-20 h-20 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
              <Building2 className="w-10 h-10 text-primary-500 dark:text-primary-400" />
            </div>
            <div className="flex-1">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{entreprise.nom}</h2>
                  <span className={`inline-block mt-2 text-sm px-3 py-1 rounded-full font-medium ${
                    entreprise.statut === 'ACTIF' 
                      ? 'bg-secondary-100 dark:bg-secondary-900/30 text-secondary-700 dark:text-secondary-400'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                  }`}>
                    {entreprise.statut || 'ACTIF'}
                  </span>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                  <Mail className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Email</p>
                    <p className="font-medium">{entreprise.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                  <Phone className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Téléphone</p>
                    <p className="font-medium">{entreprise.telephone}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                  <MapPin className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Adresse</p>
                    <p className="font-medium">{entreprise.adresse}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                  <Calendar className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Date de création</p>
                    <p className="font-medium">
                      {entreprise.createdAt ? new Date(entreprise.createdAt).toLocaleDateString('fr-FR') : 'N/A'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="card">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-500 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Salariés</p>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{totalSalaries}</h3>
              </div>
            </div>
          </div>
          
          <div className="card">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-secondary-100 dark:bg-secondary-900/30 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-secondary-500 dark:text-secondary-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Salariés Actifs</p>
                <h3 className="text-2xl font-bold text-secondary-500 dark:text-secondary-400">{salariesActifs}</h3>
              </div>
            </div>
          </div>
          
          <div className="card">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-lg flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-primary-500 dark:text-primary-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Solde Total</p>
                <h3 className="text-2xl font-bold text-primary-500 dark:text-primary-400">
                  {totalSolde.toLocaleString()} FCFA
                </h3>
              </div>
            </div>
          </div>
          
          <div className="card">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-purple-500 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Transactions</p>
                <h3 className="text-2xl font-bold text-purple-500 dark:text-purple-400">{totalTransactions}</h3>
              </div>
            </div>
          </div>
        </div>

        {/* Salariés List */}
        <div className="card">
          <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4">Liste des Salariés</h3>
          {salaries.length === 0 ? (
            <p className="text-center py-8 text-gray-500 dark:text-gray-400">Aucun salarié</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">Nom</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">Matricule</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">Email</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">Solde</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {salaries.map((salarie) => (
                    <tr key={salarie.id} className="border-t border-gray-100 dark:border-gray-700">
                      <td className="py-3 px-4 text-sm text-gray-900 dark:text-gray-100">
                        {salarie.prenom} {salarie.nom}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600 dark:text-gray-300">
                        {salarie.matricule}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600 dark:text-gray-300">
                        {salarie.email}
                      </td>
                      <td className="py-3 px-4 text-sm font-medium text-gray-900 dark:text-gray-100">
                        {(salarie.solde || 0).toLocaleString()} FCFA
                      </td>
                      <td className="py-3 px-4">
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                          salarie.statut === 'ACTIF'
                            ? 'bg-secondary-100 dark:bg-secondary-900/30 text-secondary-700 dark:text-secondary-400'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                        }`}>
                          {salarie.statut || 'ACTIF'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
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
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-400">Restaurant</th>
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
                      <td className="py-3 px-4 text-sm text-gray-600 dark:text-gray-300">
                        {transaction.restaurant?.nom || 'N/A'}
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
