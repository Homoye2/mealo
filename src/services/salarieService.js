import api from '../config/api';

export const salarieService = {
  // Récupérer tous les salariés (admin - vue globale)
  async getAll(filters = {}) {
    const params = new URLSearchParams(filters);
    const response = await api.get(`/admin/salaries?${params}`);
    return response.data;
  },

  // Récupérer un salarié par ID
  async getById(id) {
    const response = await api.get(`/admin/salaries/${id}`);
    return response.data;
  },

  // Récupérer les salariés d'une entreprise
  async getByEntreprise(entrepriseId) {
    const response = await api.get(`/entreprises/${entrepriseId}/salaries`);
    return response.data;
  },

  // Créer un salarié
  async create(entrepriseId, data) {
    const response = await api.post(`/entreprises/${entrepriseId}/salaries`, data);
    return response.data;
  },

  // Modifier un salarié
  async update(entrepriseId, salarieId, data) {
    const response = await api.patch(`/entreprises/${entrepriseId}/salaries/${salarieId}`, data);
    return response.data;
  },

  // Supprimer un salarié
  async delete(entrepriseId, salarieId) {
    const response = await api.delete(`/entreprises/${entrepriseId}/salaries/${salarieId}`);
    return response.data;
  },

  // Recharger des comptes
  async recharger(entrepriseId, data) {
    const response = await api.post(`/entreprises/${entrepriseId}/recharger`, data);
    return response.data;
  },
};

export default salarieService;
