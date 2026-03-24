import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Building2, ArrowLeft, Users, DollarSign, ShoppingCart,
  Mail, Phone, MapPin, Calendar, RefreshCw, CreditCard,
  Search, Filter, TrendingUp, TrendingDown, Eye
} from 'lucide-react';
import { entrepriseService } from '../../services/entrepriseService';
import AdminLayout from '../../components/AdminLayout';

const STATUT_COLORS = {
  VALIDEE: 'bg-green-100 text-green-700',
  EN_ATTENTE: 'bg-yellow-100 text-yellow-700',
  ANNULEE: 'bg-red-100 text-red-700',
};

const TYPE_COLORS = {
  RECHARGEMENT: 'bg-blue-100 text-blue-700',
  PAIEMENT: 'bg-purple-100 text-purple-700',
};

export default function AdminEntrepriseDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [entreprise, setEntreprise] = useState(null);
  const [loading, setLoading] = useState(true);

  // Filtres transactions
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('ALL');
  const [filterStatut, setFilterStatut] = useState('ALL');
  const [activeTab, setActiveTab] = useState('transactions'); // 'transactions' | 'salaries'

  useEffect(() => { loadEntreprise(); }, [id]);

  const loadEntreprise = async () => {
    try {
      const data = await entrepriseService.getById(id);
      setEntreprise(data);
    } catch (error) {
      console.error('Erreur chargement entreprise:', error);
    } finally {
      setLoading(false);
    }
  };

  // Transactions filtrées
  const transactionsFiltrees = useMemo(() => {
    if (!entreprise?.transactions) return [];
    return entreprise.transactions.filter(t => {
      const matchSearch = !search ||
        t.salarie?.toLowerCase().includes(search.toLowerCase()) ||
        t.matricule?.toLowerCase().includes(search.toLowerCase()) ||
        t.restaurant?.toLowerCase().includes(search.toLowerCase());
      const matchType = filterType === 'ALL' || t.type === filterType;
      const matchStatut = filterStatut === 'ALL' || t.statut === filterStatut;
      return matchSearch && matchType && matchStatut;
    });
  }, [entreprise, search, filterType, filterStatut]);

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
        <div className="card text-center py-12">
          <p className="text-gray-500 dark:text-gray-400">Entreprise non trouvée</p>
          <button onClick={() => navigate('/admin/entreprises')} className="btn-primary mt-4">
            Retour à la liste
          </button>
        </div>
      </AdminLayout>
    );
  }

  const totalTransactions = entreprise.transactions?.length || 0;
  const nbRecharges = entreprise.nombreTransactionsRecharge || 0;
  const nbPaiements = entreprise.nombreTransactionsPaiement || 0;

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
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{entreprise.nom}</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Détails de l'entreprise</p>
          </div>
          <span className={`px-4 py-2 rounded-full text-sm font-medium ${
            entreprise.statut === 'ACTIF'
              ? 'bg-green-100 text-green-700'
              : entreprise.statut === 'SUSPENDU'
              ? 'bg-yellow-100 text-yellow-700'
              : 'bg-gray-100 text-gray-700'
          }`}>
            {entreprise.statut}
          </span>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <StatCard icon={<Users className="w-5 h-5 text-blue-500" />} bg="bg-blue-100"
            label="Salariés" value={entreprise.nombreSalaries || 0} />
          <StatCard icon={<DollarSign className="w-5 h-5 text-primary-500" />} bg="bg-primary-100"
            label="Solde Crédit" value={`${(entreprise.soldeCredit || 0).toLocaleString()} F`} />
          <StatCard icon={<DollarSign className="w-5 h-5 text-secondary-500" />} bg="bg-secondary-100"
            label="Solde Salariés" value={`${(entreprise.soldeTotalSalaries || 0).toLocaleString()} F`} />
          <StatCard icon={<ShoppingCart className="w-5 h-5 text-purple-500" />} bg="bg-purple-100"
            label="Commandes" value={entreprise.nombreCommandes || 0}
            sub={`${(entreprise.montantTotalCommandes || 0).toLocaleString()} FCFA`} />
          <StatCard icon={<RefreshCw className="w-5 h-5 text-blue-500" />} bg="bg-blue-100"
            label="Recharges" value={nbRecharges}
            sub={`${(entreprise.montantTotalRecharges || 0).toLocaleString()} FCFA`} />
          <StatCard icon={<CreditCard className="w-5 h-5 text-purple-500" />} bg="bg-purple-100"
            label="Paiements" value={nbPaiements}
            sub={`${(entreprise.montantTotalPaiements || 0).toLocaleString()} FCFA`} />
        </div>

        {/* Informations générales */}
        <div className="card">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Informations générales</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <InfoRow icon={<Building2 />} label="Raison sociale" value={entreprise.nom} />
            {entreprise.siret && <InfoRow icon={<Building2 />} label="SIRET" value={entreprise.siret} />}
            <InfoRow icon={<Mail />} label="Email" value={entreprise.email} />
            <InfoRow icon={<Phone />} label="Téléphone" value={entreprise.telephone} />
            <InfoRow icon={<MapPin />} label="Adresse" value={entreprise.adresse} />
            <InfoRow icon={<Calendar />} label="Date de création"
              value={new Date(entreprise.createdAt).toLocaleDateString('fr-FR')} />
          </div>
        </div>

        {/* Tabs : Transactions / Salariés */}
        <div className="card p-0 overflow-hidden">
          {/* Tab headers */}
          <div className="flex border-b border-gray-200 dark:border-gray-700">
            <button
              onClick={() => setActiveTab('transactions')}
              className={`flex items-center gap-2 px-6 py-4 text-sm font-medium transition-colors ${
                activeTab === 'transactions'
                  ? 'border-b-2 border-primary-500 text-primary-600 dark:text-primary-400'
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
              }`}
            >
              <CreditCard className="w-4 h-4" />
              Transactions ({totalTransactions})
            </button>
            <button
              onClick={() => setActiveTab('salaries')}
              className={`flex items-center gap-2 px-6 py-4 text-sm font-medium transition-colors ${
                activeTab === 'salaries'
                  ? 'border-b-2 border-primary-500 text-primary-600 dark:text-primary-400'
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
              }`}
            >
              <Users className="w-4 h-4" />
              Salariés ({entreprise.salaries?.length || 0})
            </button>
          </div>

          {/* Tab content */}
          <div className="p-6">
            {activeTab === 'transactions' && (
              <TransactionsTab
                transactions={entreprise.transactions || []}
                transactionsFiltrees={transactionsFiltrees}
                search={search} setSearch={setSearch}
                filterType={filterType} setFilterType={setFilterType}
                filterStatut={filterStatut} setFilterStatut={setFilterStatut}
                montantTotalRecharges={entreprise.montantTotalRecharges || 0}
                montantTotalPaiements={entreprise.montantTotalPaiements || 0}
              />
            )}
            {activeTab === 'salaries' && (
              <SalariesTab salaries={entreprise.salaries || []} navigate={navigate} />
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

// ─── Sous-composants ──────────────────────────────────────────────────────────

function StatCard({ icon, bg, label, value, sub }) {
  return (
    <div className="card">
      <div className="flex items-center gap-3 mb-2">
        <div className={`w-10 h-10 ${bg} rounded-lg flex items-center justify-center`}>{icon}</div>
        <p className="text-xs text-gray-600 dark:text-gray-400">{label}</p>
      </div>
      <h3 className="text-xl font-bold text-gray-900 dark:text-white truncate">{value}</h3>
      {sub && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <span className="w-5 h-5 text-gray-400 mt-1 flex-shrink-0">{icon}</span>
      <div>
        <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
        <p className="font-medium text-gray-900 dark:text-white">{value || '—'}</p>
      </div>
    </div>
  );
}

function TransactionsTab({
  transactions, transactionsFiltrees,
  search, setSearch, filterType, setFilterType,
  filterStatut, setFilterStatut,
  montantTotalRecharges, montantTotalPaiements
}) {
  return (
    <div className="space-y-4">
      {/* Mini stats recharges vs paiements */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex items-center gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
          <div className="w-10 h-10 bg-blue-100 dark:bg-blue-800 rounded-lg flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">Total Rechargements</p>
            <p className="text-lg font-bold text-blue-700 dark:text-blue-300">
              {montantTotalRecharges.toLocaleString()} FCFA
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
          <div className="w-10 h-10 bg-purple-100 dark:bg-purple-800 rounded-lg flex items-center justify-center">
            <TrendingDown className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <p className="text-xs text-purple-600 dark:text-purple-400 font-medium">Total Paiements</p>
            <p className="text-lg font-bold text-purple-700 dark:text-purple-300">
              {montantTotalPaiements.toLocaleString()} FCFA
            </p>
          </div>
        </div>
      </div>

      {/* Filtres */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher par salarié, matricule, restaurant..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input pl-9 w-full"
          />
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <select
              value={filterType}
              onChange={e => setFilterType(e.target.value)}
              className="input pl-9 pr-4 appearance-none cursor-pointer"
            >
              <option value="ALL">Tous les types</option>
              <option value="RECHARGEMENT">Rechargement</option>
              <option value="PAIEMENT">Paiement</option>
            </select>
          </div>
          <select
            value={filterStatut}
            onChange={e => setFilterStatut(e.target.value)}
            className="input appearance-none cursor-pointer"
          >
            <option value="ALL">Tous les statuts</option>
            <option value="VALIDEE">Validée</option>
            <option value="EN_ATTENTE">En attente</option>
            <option value="ANNULEE">Annulée</option>
          </select>
        </div>
      </div>

      {/* Résultat filtre */}
      <p className="text-sm text-gray-500 dark:text-gray-400">
        {transactionsFiltrees.length} transaction{transactionsFiltrees.length !== 1 ? 's' : ''} affichée{transactionsFiltrees.length !== 1 ? 's' : ''}
        {transactions.length !== transactionsFiltrees.length && ` sur ${transactions.length}`}
      </p>

      {/* Table */}
      {transactionsFiltrees.length === 0 ? (
        <div className="text-center py-12 text-gray-400 dark:text-gray-500">
          <CreditCard className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>Aucune transaction trouvée</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-100 dark:border-gray-700">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-300">Date</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-300">Salarié</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-300">Matricule</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-300">Restaurant</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-300">Type</th>
                <th className="text-right py-3 px-4 font-medium text-gray-600 dark:text-gray-300">Montant</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-300">Statut</th>
              </tr>
            </thead>
            <tbody>
              {transactionsFiltrees.map((t) => (
                <tr key={t.id} className="border-t border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <td className="py-3 px-4 text-gray-500 dark:text-gray-400 whitespace-nowrap">
                    {new Date(t.date).toLocaleDateString('fr-FR', {
                      day: '2-digit', month: '2-digit', year: 'numeric',
                      hour: '2-digit', minute: '2-digit'
                    })}
                  </td>
                  <td className="py-3 px-4 font-medium text-gray-900 dark:text-white">{t.salarie}</td>
                  <td className="py-3 px-4 text-gray-500 dark:text-gray-400">{t.matricule}</td>
                  <td className="py-3 px-4 text-gray-500 dark:text-gray-400">{t.restaurant || '—'}</td>
                  <td className="py-3 px-4">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${TYPE_COLORS[t.type] || 'bg-gray-100 text-gray-700'}`}>
                      {t.type === 'RECHARGEMENT' ? 'Rechargement' : 'Paiement'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-gray-900 dark:text-white whitespace-nowrap">
                    {t.type === 'RECHARGEMENT'
                      ? <span className="text-blue-600">+{t.montant.toLocaleString()} F</span>
                      : <span className="text-purple-600">-{t.montant.toLocaleString()} F</span>
                    }
                  </td>
                  <td className="py-3 px-4">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUT_COLORS[t.statut] || 'bg-gray-100 text-gray-700'}`}>
                      {t.statut}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function SalariesTab({ salaries, navigate }) {
  if (!salaries.length) {
    return (
      <div className="text-center py-12 text-gray-400 dark:text-gray-500">
        <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
        <p>Aucun salarié enregistré</p>
      </div>
    );
  }
  return (
    <div className="overflow-x-auto rounded-xl border border-gray-100 dark:border-gray-700">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 dark:bg-gray-800">
          <tr>
            <th className="text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-300">Nom</th>
            <th className="text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-300">Email</th>
            <th className="text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-300">Téléphone</th>
            <th className="text-left py-3 px-4 font-medium text-gray-600 dark:text-gray-300">Matricule</th>
            <th className="text-right py-3 px-4 font-medium text-gray-600 dark:text-gray-300">Solde</th>
            <th className="text-right py-3 px-4 font-medium text-gray-600 dark:text-gray-300">Transactions</th>
            <th className="py-3 px-4"></th>
          </tr>
        </thead>
        <tbody>
          {salaries.map((s) => (
            <tr key={s.id} className="border-t border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
              <td className="py-3 px-4 font-medium text-gray-900 dark:text-white">
                {s.prenom} {s.nom}
              </td>
              <td className="py-3 px-4 text-gray-500 dark:text-gray-400">{s.email}</td>
              <td className="py-3 px-4 text-gray-500 dark:text-gray-400">{s.telephone}</td>
              <td className="py-3 px-4 text-gray-500 dark:text-gray-400">{s.matricule}</td>
              <td className="py-3 px-4 text-right font-semibold text-gray-900 dark:text-white">
                {(s.solde || 0).toLocaleString()} FCFA
              </td>
              <td className="py-3 px-4 text-right text-gray-500 dark:text-gray-400">
                {s.nombreTransactions || 0}
              </td>
              <td className="py-3 px-4 text-right">
                <button
                  onClick={() => navigate(`/admin/salaries/${s.id}`)}
                  className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                  title="Voir le détail"
                >
                  <Eye className="w-4 h-4 text-gray-400 hover:text-primary-500" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
