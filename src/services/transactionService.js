import api from '../config/api';

export const transactionService = {
  // Récupérer toutes les transactions (admin)
  async getAll(filters = {}) {
    const params = new URLSearchParams(filters);
    const response = await api.get(`/admin/transactions?${params}`);
    return response.data;
  },

  // Récupérer les transactions d'un restaurant
  async getRestaurantTransactions(restaurantId) {
    const response = await api.get(`/restaurants/${restaurantId}/transactions`);
    return response.data;
  },

  // Récupérer les transactions d'une entreprise
  async getEntrepriseTransactions(entrepriseId) {
    const response = await api.get(`/entreprises/${entrepriseId}/transactions`);
    return response.data;
  },

  // Récupérer l'historique d'un salarié
  async getSalarieHistorique(salarieId) {
    const response = await api.get(`/salaries/${salarieId}/historique`);
    return response.data;
  },
};

export default transactionService;
