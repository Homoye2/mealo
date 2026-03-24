import { useState, useEffect } from 'react';
import { DollarSign, Search, Filter, Download, Printer, Calendar, X, FileText } from 'lucide-react';
import { transactionService } from '../../services/transactionService';
import { entrepriseService } from '../../services/entrepriseService';
import { restaurantService } from '../../services/restaurantService';
import { salarieService } from '../../services/salarieService';
import AdminLayout from '../../components/AdminLayout';

export default function AdminTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [entreprises, setEntreprises] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [salaries, setSalaries] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filtres
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatut, setFilterStatut] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterEntreprise, setFilterEntreprise] = useState('');
  const [filterRestaurant, setFilterRestaurant] = useState('');
  const [filterSalarie, setFilterSalarie] = useState('');
  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');
  
  // Modal filtres avancés
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      const [transData, entData, restData, salData] = await Promise.all([
        transactionService.getAll(),
        entrepriseService.getAll(),
        restaurantService.getAll(),
        salarieService.getAll(),
      ]);
      
      setTransactions(transData.transactions || []);
      setEntreprises(entData.entreprises || []);
      setRestaurants(restData.restaurants || []);
      setSalaries(salData.salaries || []);
    } catch (error) {
      console.error('Erreur chargement données:', error);
    } finally {
      setLoading(false);
    }
  };

  const resetFilters = () => {
    setSearchTerm('');
    setFilterStatut('');
    setFilterType('');
    setFilterEntreprise('');
    setFilterRestaurant('');
    setFilterSalarie('');
    setDateDebut('');
    setDateFin('');
  };

  const filteredTransactions = transactions.filter(t => {
    // Recherche textuelle
    const matchSearch = 
      t.restaurant?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.salarie?.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Filtres de statut et type
    const matchStatut = !filterStatut || t.statut === filterStatut;
    const matchType = !filterType || t.type === filterType;
    
    // Filtre par entreprise (via le salarié)
    const matchEntreprise = !filterEntreprise || t.entrepriseId === filterEntreprise;
    
    // Filtre par restaurant
    const matchRestaurant = !filterRestaurant || t.restaurantId === filterRestaurant;
    
    // Filtre par salarié
    const matchSalarie = !filterSalarie || t.salarieId === filterSalarie;
    
    // Filtre par période
    const transactionDate = new Date(t.date);
    const matchDateDebut = !dateDebut || transactionDate >= new Date(dateDebut);
    const matchDateFin = !dateFin || transactionDate <= new Date(dateFin + 'T23:59:59');
    
    return matchSearch && matchStatut && matchType && matchEntreprise && 
           matchRestaurant && matchSalarie && matchDateDebut && matchDateFin;
  });

  // Statistiques
  const totalMontant = filteredTransactions.reduce((sum, t) => sum + (t.montant || 0), 0);
  const montantValidees = filteredTransactions
    .filter(t => t.statut === 'VALIDEE')
    .reduce((sum, t) => sum + (t.montant || 0), 0);
  const montantEnAttente = filteredTransactions
    .filter(t => t.statut === 'EN_ATTENTE')
    .reduce((sum, t) => sum + (t.montant || 0), 0);

  // Fonction d'impression
  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    const content = generatePrintContent();
    printWindow.document.write(content);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  // Génération du contenu d'impression
  const generatePrintContent = () => {
    const now = new Date().toLocaleString('fr-FR');
    const periode = dateDebut && dateFin 
      ? `Du ${new Date(dateDebut).toLocaleDateString('fr-FR')} au ${new Date(dateFin).toLocaleDateString('fr-FR')}`
      : 'Toutes les périodes';
    
    let filtresActifs = [];
    if (filterEntreprise) {
      const ent = entreprises.find(e => e.id === filterEntreprise);
      filtresActifs.push(`Entreprise: ${ent?.nom}`);
    }
    if (filterRestaurant) {
      const rest = restaurants.find(r => r.id === filterRestaurant);
      filtresActifs.push(`Restaurant: ${rest?.nom}`);
    }
    if (filterSalarie) {
      const sal = salaries.find(s => s.id === filterSalarie);
      filtresActifs.push(`Salarié: ${sal?.prenom} ${sal?.nom}`);
    }
    if (filterType) filtresActifs.push(`Type: ${filterType}`);
    if (filterStatut) filtresActifs.push(`Statut: ${filterStatut}`);

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Rapport de Transactions - Mealo</title>
        <style>
          @media print {
            @page { margin: 1cm; }
            body { margin: 0; }
          }
          body {
            font-family: Arial, sans-serif;
            padding: 20px;
            color: #333;
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 3px solid #f5870f;
            padding-bottom: 20px;
          }
          .header h1 {
            color: #f5870f;
            margin: 0 0 10px 0;
            font-size: 28px;
          }
          .header p {
            margin: 5px 0;
            color: #666;
          }
          .info-section {
            background: #f9fafb;
            padding: 15px;
            border-radius: 8px;
            margin-bottom: 20px;
          }
          .info-section h3 {
            margin: 0 0 10px 0;
            color: #374151;
            font-size: 16px;
          }
          .info-row {
            display: flex;
            justify-content: space-between;
            margin: 5px 0;
            font-size: 14px;
          }
          .stats {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 15px;
            margin-bottom: 20px;
          }
          .stat-card {
            background: #fff;
            border: 2px solid #e5e7eb;
            border-radius: 8px;
            padding: 15px;
            text-align: center;
          }
          .stat-card h4 {
            margin: 0 0 5px 0;
            color: #6b7280;
            font-size: 12px;
            font-weight: normal;
          }
          .stat-card p {
            margin: 0;
            font-size: 20px;
            font-weight: bold;
            color: #111827;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
            font-size: 12px;
          }
          th {
            background: #f5870f;
            color: white;
            padding: 12px 8px;
            text-align: left;
            font-weight: 600;
          }
          td {
            padding: 10px 8px;
            border-bottom: 1px solid #e5e7eb;
          }
          tr:hover {
            background: #f9fafb;
          }
          .badge {
            display: inline-block;
            padding: 4px 8px;
            border-radius: 12px;
            font-size: 11px;
            font-weight: 600;
          }
          .badge-validee { background: #d1fae5; color: #065f46; }
          .badge-attente { background: #fef3c7; color: #92400e; }
          .badge-annulee { background: #fee2e2; color: #991b1b; }
          .badge-paiement { background: #dbeafe; color: #1e40af; }
          .badge-rechargement { background: #d1fae5; color: #065f46; }
          .badge-remboursement { background: #e9d5ff; color: #6b21a8; }
          .footer {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 2px solid #e5e7eb;
            text-align: center;
            color: #6b7280;
            font-size: 12px;
          }
          .total-row {
            font-weight: bold;
            background: #f9fafb;
            border-top: 2px solid #f5870f;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>🍽️ MEALO - Rapport de Transactions</h1>
          <p><strong>Période:</strong> ${periode}</p>
          <p><strong>Généré le:</strong> ${now}</p>
        </div>

        ${filtresActifs.length > 0 ? `
        <div class="info-section">
          <h3>📋 Filtres Appliqués</h3>
          ${filtresActifs.map(f => `<div class="info-row"><span>${f}</span></div>`).join('')}
        </div>
        ` : ''}

        <div class="stats">
          <div class="stat-card">
            <h4>Total Transactions</h4>
            <p>${filteredTransactions.length}</p>
          </div>
          <div class="stat-card">
            <h4>Montant Total</h4>
            <p>${totalMontant.toLocaleString()} FCFA</p>
          </div>
          <div class="stat-card">
            <h4>Validées</h4>
            <p>${filteredTransactions.filter(t => t.statut === 'VALIDEE').length}</p>
          </div>
          <div class="stat-card">
            <h4>En Attente</h4>
            <p>${filteredTransactions.filter(t => t.statut === 'EN_ATTENTE').length}</p>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Salarié</th>
              <th>Restaurant</th>
              <th>Type</th>
              <th>Montant</th>
              <th>Statut</th>
            </tr>
          </thead>
          <tbody>
            ${filteredTransactions.map(t => `
              <tr>
                <td>${new Date(t.date).toLocaleDateString('fr-FR')}<br>
                    <small>${new Date(t.date).toLocaleTimeString('fr-FR')}</small>
                </td>
                <td>${t.salarie || 'N/A'}</td>
                <td>${t.restaurant || 'N/A'}</td>
                <td><span class="badge badge-${t.type?.toLowerCase()}">${t.type}</span></td>
                <td><strong>${(t.montant || 0).toLocaleString()} FCFA</strong></td>
                <td><span class="badge badge-${t.statut?.toLowerCase().replace('_', '')}">${t.statut}</span></td>
              </tr>
            `).join('')}
            <tr class="total-row">
              <td colspan="4" style="text-align: right;">TOTAL:</td>
              <td colspan="2"><strong>${totalMontant.toLocaleString()} FCFA</strong></td>
            </tr>
          </tbody>
        </table>

        <div class="footer">
          <p>© ${new Date().getFullYear()} Mealo - Système de Gestion des Titres-Restaurant</p>
          <p>Document généré automatiquement - ${filteredTransactions.length} transaction(s)</p>
        </div>
      </body>
      </html>
    `;
  };

  // Export Excel (CSV)
  const handleExportExcel = () => {
    const headers = ['Date', 'Heure', 'Salarié', 'Restaurant', 'Type', 'Montant (FCFA)', 'Statut'];
    const rows = filteredTransactions.map(t => [
      new Date(t.date).toLocaleDateString('fr-FR'),
      new Date(t.date).toLocaleTimeString('fr-FR'),
      t.salarie || 'N/A',
      t.restaurant || 'N/A',
      t.type,
      t.montant || 0,
      t.statut
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `transactions_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Transactions</h1>
            <p className="text-sm text-gray-500 mt-1">
              {filteredTransactions.length} transaction(s) 
              {(dateDebut || dateFin) && ' - Période filtrée'}
            </p>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className="btn-secondary flex items-center gap-2"
            >
              <Filter className="w-5 h-5" />
              Filtres Avancés
            </button>
            <button 
              onClick={handlePrint}
              className="btn-secondary flex items-center gap-2"
            >
              <Printer className="w-5 h-5" />
              Imprimer
            </button>
            <button 
              onClick={handleExportExcel}
              className="btn-primary flex items-center gap-2"
            >
              <Download className="w-5 h-5" />
              Excel
            </button>
          </div>
        </div>

        {/* Filtres Avancés Modal */}
        {showFilters && (
          <div className="card bg-blue-50 border-2 border-blue-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Filter className="w-5 h-5" />
                Filtres Avancés
              </h3>
              <button 
                onClick={() => setShowFilters(false)}
                className="p-2 hover:bg-blue-100 rounded-lg"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Période */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 inline mr-1" />
                  Date Début
                </label>
                <input
                  type="date"
                  value={dateDebut}
                  onChange={(e) => setDateDebut(e.target.value)}
                  className="input w-full"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 inline mr-1" />
                  Date Fin
                </label>
                <input
                  type="date"
                  value={dateFin}
                  onChange={(e) => setDateFin(e.target.value)}
                  className="input w-full"
                />
              </div>

              {/* Entreprise */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Entreprise
                </label>
                <select
                  value={filterEntreprise}
                  onChange={(e) => setFilterEntreprise(e.target.value)}
                  className="input w-full"
                >
                  <option value="">Toutes les entreprises</option>
                  {entreprises.map(e => (
                    <option key={e.id} value={e.id}>{e.nom}</option>
                  ))}
                </select>
              </div>

              {/* Restaurant */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Restaurant
                </label>
                <select
                  value={filterRestaurant}
                  onChange={(e) => setFilterRestaurant(e.target.value)}
                  className="input w-full"
                >
                  <option value="">Tous les restaurants</option>
                  {restaurants.map(r => (
                    <option key={r.id} value={r.id}>{r.nom}</option>
                  ))}
                </select>
              </div>

              {/* Salarié */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Salarié
                </label>
                <select
                  value={filterSalarie}
                  onChange={(e) => setFilterSalarie(e.target.value)}
                  className="input w-full"
                >
                  <option value="">Tous les salariés</option>
                  {salaries.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.prenom} {s.nom} ({s.matricule})
                    </option>
                  ))}
                </select>
              </div>

              {/* Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Type
                </label>
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="input w-full"
                >
                  <option value="">Tous les types</option>
                  <option value="PAIEMENT">Paiement</option>
                  <option value="RECHARGEMENT">Rechargement</option>
                  <option value="REMBOURSEMENT">Remboursement</option>
                </select>
              </div>

              {/* Statut */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Statut
                </label>
                <select
                  value={filterStatut}
                  onChange={(e) => setFilterStatut(e.target.value)}
                  className="input w-full"
                >
                  <option value="">Tous les statuts</option>
                  <option value="VALIDEE">Validée</option>
                  <option value="EN_ATTENTE">En attente</option>
                  <option value="ANNULEE">Annulée</option>
                </select>
              </div>

              {/* Recherche */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Recherche
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Rechercher..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="input pl-10 w-full"
                  />
                </div>
              </div>

              {/* Bouton Reset */}
              <div className="flex items-end">
                <button 
                  onClick={resetFilters}
                  className="btn-secondary w-full"
                >
                  Réinitialiser
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="card">
            <p className="text-sm text-gray-600 mb-1">Total Transactions</p>
            <h3 className="text-3xl font-bold text-gray-900">{filteredTransactions.length}</h3>
          </div>
          <div className="card">
            <p className="text-sm text-gray-600 mb-1">Montant Total</p>
            <h3 className="text-2xl font-bold text-primary-500">
              {(totalMontant / 1000).toFixed(1)}K FCFA
            </h3>
          </div>
          <div className="card">
            <p className="text-sm text-gray-600 mb-1">Validées</p>
            <h3 className="text-2xl font-bold text-secondary-500">
              {filteredTransactions.filter(t => t.statut === 'VALIDEE').length}
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              {(montantValidees / 1000).toFixed(0)}K FCFA
            </p>
          </div>
          <div className="card">
            <p className="text-sm text-gray-600 mb-1">En Attente</p>
            <h3 className="text-2xl font-bold text-yellow-500">
              {filteredTransactions.filter(t => t.statut === 'EN_ATTENTE').length}
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              {(montantEnAttente / 1000).toFixed(0)}K FCFA
            </p>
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
              {filteredTransactions.length === 0 ? (
                <div className="card text-center py-8 text-gray-500">
                  Aucune transaction trouvée
                </div>
              ) : (
                filteredTransactions.map((transaction) => (
                  <div key={transaction.id} className="card">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <p className="text-xs text-gray-500 mb-1">#{transaction.id}</p>
                        <p className="font-medium text-gray-900">{transaction.salarie}</p>
                        <p className="text-sm text-gray-600">{transaction.restaurant}</p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        transaction.statut === 'VALIDEE' 
                          ? 'bg-secondary-100 text-secondary-700'
                          : transaction.statut === 'EN_ATTENTE'
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-red-100 text-red-700'
                      }`}>
                        {transaction.statut}
                      </span>
                    </div>
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Date:</span>
                        <span className="text-gray-900">
                          {new Date(transaction.date).toLocaleDateString('fr-FR')}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Type:</span>
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                          transaction.type === 'PAIEMENT' 
                            ? 'bg-blue-100 text-blue-700'
                            : transaction.type === 'RECHARGEMENT'
                            ? 'bg-secondary-100 text-secondary-700'
                            : 'bg-purple-100 text-purple-700'
                        }`}>
                          {transaction.type}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm pt-2 border-t border-gray-100">
                        <span className="text-gray-500">Montant:</span>
                        <span className="text-lg font-bold text-primary-600">
                          {transaction.montant?.toLocaleString()} FCFA
                        </span>
                      </div>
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
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">ID</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Date</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Salarié</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Restaurant</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Type</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Montant</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTransactions.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="text-center py-8 text-gray-500">
                          Aucune transaction trouvée
                        </td>
                      </tr>
                    ) : (
                      filteredTransactions.map((transaction) => (
                        <tr key={transaction.id} className="border-t border-gray-100 hover:bg-gray-50">
                          <td className="py-4 px-4 text-gray-600 font-mono text-sm">
                            #{transaction.id}
                          </td>
                          <td className="py-4 px-4 text-gray-600">
                            {new Date(transaction.date).toLocaleDateString('fr-FR')}
                            <br />
                            <span className="text-xs text-gray-500">
                              {new Date(transaction.date).toLocaleTimeString('fr-FR')}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-gray-900">{transaction.salarie}</td>
                          <td className="py-4 px-4 text-gray-900">{transaction.restaurant}</td>
                          <td className="py-4 px-4">
                            <span className={`text-sm px-3 py-1 rounded-full font-medium ${
                              transaction.type === 'PAIEMENT' 
                                ? 'bg-blue-100 text-blue-700'
                                : transaction.type === 'RECHARGEMENT'
                                ? 'bg-secondary-100 text-secondary-700'
                                : 'bg-purple-100 text-purple-700'
                            }`}>
                              {transaction.type}
                            </span>
                          </td>
                          <td className="py-4 px-4 font-medium text-gray-900">
                            {transaction.montant?.toLocaleString()} FCFA
                          </td>
                          <td className="py-4 px-4">
                            <span className={`text-sm px-3 py-1 rounded-full font-medium ${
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
          </>
        )}
      </div>
    </AdminLayout>
  );
}
