import { useState, useEffect } from 'react';
import { Users, Search, Filter, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { salarieService } from '../../services/salarieService';
import AdminLayout from '../../components/AdminLayout';

export default function AdminSalaries() {
  const navigate = useNavigate();
  const [salaries, setSalaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEntreprise, setFilterEntreprise] = useState('');

  useEffect(() => {
    loadSalaries();
  }, []);

  const loadSalaries = async () => {
    try {
      const data = await salarieService.getAll();
      setSalaries(data.salaries || []);
    } catch (error) {
      console.error('Erreur chargement salariés:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredSalaries = salaries.filter(s => {
    const matchSearch = 
      s.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.prenom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchEntreprise = !filterEntreprise || s.entreprise === filterEntreprise;
    return matchSearch && matchEntreprise;
  });

  const entreprises = [...new Set(salaries.map(s => s.entreprise).filter(Boolean))];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Salariés</h1>
          <p className="text-sm text-gray-500 mt-1">Vue globale de tous les salariés</p>
        </div>

        {/* Filters */}
        <div className="card">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher un salarié..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input pl-10 w-full"
              />
            </div>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <select
                value={filterEntreprise}
                onChange={(e) => setFilterEntreprise(e.target.value)}
                className="input pl-10 w-full"
              >
                <option value="">Toutes les entreprises</option>
                {entreprises.map((e, i) => (
                  <option key={i} value={e}>{e}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card">
            <p className="text-sm text-gray-600 mb-1">Total Salariés</p>
            <h3 className="text-3xl font-bold text-gray-900">{salaries.length}</h3>
          </div>
          <div className="card">
            <p className="text-sm text-gray-600 mb-1">Comptes Actifs</p>
            <h3 className="text-3xl font-bold text-secondary-500">
              {salaries.filter(s => s.statut === 'ACTIF').length}
            </h3>
          </div>
          <div className="card">
            <p className="text-sm text-gray-600 mb-1">Solde Total</p>
            <h3 className="text-3xl font-bold text-primary-500">
              {(salaries.reduce((sum, s) => sum + (s.solde || 0), 0) / 1000000).toFixed(1)}M FCFA
            </h3>
          </div>
        </div>

        {/* Mobile Cards / Desktop Table */}
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
          </div>
        ) : (
          <>
            {/* Mobile View - Cards */}
            <div className="block lg:hidden space-y-4">
              {filteredSalaries.length === 0 ? (
                <div className="card text-center py-8 text-gray-500">
                  Aucun salarié trouvé
                </div>
              ) : (
                filteredSalaries.map((salarie) => (
                  <div key={salarie.id} className="card">
                    <div className="flex items-start gap-3 mb-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <Users className="w-6 h-6 text-blue-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900">
                          {salarie.prenom} {salarie.nom}
                        </p>
                        <p className="text-sm text-gray-500">{salarie.matricule}</p>
                        <span className={`inline-block mt-2 text-xs px-2 py-1 rounded-full font-medium ${
                          salarie.statut === 'ACTIF' 
                            ? 'bg-secondary-100 text-secondary-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}>
                          {salarie.statut || 'ACTIF'}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-gray-500">Entreprise:</span>
                        <span className="text-gray-900 font-medium">{salarie.entreprise}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-gray-500">Email:</span>
                        <span className="text-gray-900">{salarie.email}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-gray-500">Téléphone:</span>
                        <span className="text-gray-900">{salarie.telephone}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm pt-2 border-t border-gray-100">
                        <span className="text-gray-500">Solde:</span>
                        <span className="text-primary-600 font-bold">
                          {(salarie.solde || 0).toLocaleString()} FCFA
                        </span>
                      </div>
                    </div>
                    <div className="pt-4 border-t border-gray-100">
                      <button
                        onClick={() => navigate(`/admin/salaries/${salarie.id}`)}
                        className="w-full btn-secondary flex items-center justify-center gap-2"
                      >
                        <Eye className="w-4 h-4" />
                        Voir détails
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Desktop View - Table */}
            <div className="card overflow-hidden hidden lg:block">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Salarié</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Entreprise</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Contact</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Solde</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Statut</th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-gray-600">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSalaries.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="text-center py-8 text-gray-500">
                          Aucun salarié trouvé
                        </td>
                      </tr>
                    ) : (
                      filteredSalaries.map((salarie) => (
                        <tr key={salarie.id} className="border-t border-gray-100 hover:bg-gray-50">
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                <Users className="w-5 h-5 text-blue-500" />
                              </div>
                              <div>
                                <p className="font-medium text-gray-900">
                                  {salarie.prenom} {salarie.nom}
                                </p>
                                <p className="text-sm text-gray-500">{salarie.matricule}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4 text-gray-600">{salarie.entreprise}</td>
                          <td className="py-4 px-4">
                            <p className="text-gray-900">{salarie.email}</p>
                            <p className="text-sm text-gray-500">{salarie.telephone}</p>
                          </td>
                          <td className="py-4 px-4">
                            <span className="font-medium text-gray-900">
                              {(salarie.solde || 0).toLocaleString()} FCFA
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <span className={`text-sm px-3 py-1 rounded-full font-medium ${
                              salarie.statut === 'ACTIF' 
                                ? 'bg-secondary-100 text-secondary-700'
                                : 'bg-gray-100 text-gray-700'
                            }`}>
                              {salarie.statut || 'ACTIF'}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center justify-end">
                              <button
                                onClick={() => navigate(`/admin/salaries/${salarie.id}`)}
                                className="p-2 hover:bg-blue-50 rounded-lg transition-colors"
                                title="Voir détails"
                              >
                                <Eye className="w-4 h-4 text-blue-600" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
