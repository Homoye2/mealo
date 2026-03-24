import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Users, ArrowLeft, DollarSign, TrendingDown, Mail, Phone, Building2, Calendar, CreditCard } from 'lucide-react';
import { salarieService } from '../../services/salarieService';
import AdminLayout from '../../components/AdminLayout';

export default function AdminSalarieDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [salarie, setSalarie] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSalarie();
  }, [id]);

  const loadSalarie = async () => {
    try {
      const data = await salarieService.getById(id);
      setSalarie(data);
    } catch (error) {
      console.error('Erreur chargement salarié:', error);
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

  if (!salarie) {
    return (
      <AdminLayout>
        <div className="card text-center py-12">
          <p className="text-gray-500">Salarié non trouvé</p>
          <button onClick={() => navigate('/admin/salaries')} className="btn-primary mt-4">
            Retour à la liste
          </button>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/admin/salaries')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900">
              {salarie.prenom} {salarie.nom}
            </h1>
            <p className="text-sm text-gray-500 mt-1">Détails du salarié</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="card">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-primary-500" />
              </div>
              <p className="text-sm text-gray-600">Solde Actuel</p>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">
              {(salarie.soldeActuel || 0).toLocaleString()} FCFA
            </h3>
          </div>

          <div className="card">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <TrendingDown className="w-5 h-5 text-blue-500" />
              </div>
              <p className="text-sm text-gray-600">Transactions</p>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">{salarie.nombreTransactions || 0}</h3>
          </div>

          <div className="card">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-red-500" />
              </div>
              <p className="text-sm text-gray-600">Total Dépensé</p>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">
              {(salarie.montantTotalDepense || 0).toLocaleString()} FCFA
            </h3>
          </div>

          <div className="card">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-secondary-100 rounded-lg flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-secondary-500" />
              </div>
              <p className="text-sm text-gray-600">Total Rechargé</p>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">
              {(salarie.montantTotalRecharge || 0).toLocaleString()} FCFA
            </h3>
          </div>
        </div>

        {/* Informations générales */}
        <div className="card">
          <h2 className="text-lg font-bold text-gray-900 mb-6">Informations générales</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-start gap-3">
              <Users className="w-5 h-5 text-gray-400 mt-1" />
              <div>
                <p className="text-sm text-gray-500">Nom complet</p>
                <p className="font-medium text-gray-900">
                  {salarie.prenom} {salarie.nom}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CreditCard className="w-5 h-5 text-gray-400 mt-1" />
              <div>
                <p className="text-sm text-gray-500">Matricule</p>
                <p className="font-medium text-gray-900">{salarie.matricule}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-gray-400 mt-1" />
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="font-medium text-gray-900">{salarie.email}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-gray-400 mt-1" />
              <div>
                <p className="text-sm text-gray-500">Téléphone</p>
                <p className="font-medium text-gray-900">{salarie.telephone}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-gray-400 mt-1" />
              <div>
                <p className="text-sm text-gray-500">Date de création</p>
                <p className="font-medium text-gray-900">
                  {new Date(salarie.createdAt).toLocaleDateString('fr-FR')}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Entreprise */}
        {salarie.entreprise && (
          <div className="card">
            <h2 className="text-lg font-bold text-gray-900 mb-6">Entreprise</h2>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Building2 className="w-6 h-6 text-primary-500" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-900 text-lg">{salarie.entreprise.nom}</p>
                <p className="text-sm text-gray-500 mt-1">{salarie.entreprise.email}</p>
              </div>
            </div>
          </div>
        )}

        {/* Dernières transactions */}
        {salarie.transactions && salarie.transactions.length > 0 && (
          <div className="card">
            <h2 className="text-lg font-bold text-gray-900 mb-6">
              Toutes les transactions ({salarie.transactions.length})
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Date</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Restaurant</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Type</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Initié par</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-600">Montant</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {salarie.transactions.map((transaction) => (
                    <tr key={transaction.id} className="border-t border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 text-gray-600">
                        {new Date(transaction.date).toLocaleDateString('fr-FR', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                      <td className="py-3 px-4 text-gray-900">{transaction.restaurant}</td>
                      <td className="py-3 px-4">
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          transaction.type === 'PAIEMENT'
                            ? 'bg-blue-100 text-blue-700'
                            : transaction.type === 'RECHARGEMENT'
                            ? 'bg-secondary-100 text-secondary-700'
                            : 'bg-purple-100 text-purple-700'
                        }`}>
                          {transaction.type}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {transaction.initiePar || 'N/A'}
                      </td>
                      <td className="py-3 px-4 text-right font-medium text-gray-900">
                        {transaction.montant.toLocaleString()} FCFA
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
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
