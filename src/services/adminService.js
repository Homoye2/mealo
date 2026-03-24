import api from '../config/api';

export const adminService = {
  // Dashboard
  async getDashboard() {
    const response = await api.get('/admin/dashboard');
    return response.data;
  },

  // Entreprises
  async createEntreprise(data) {
    const response = await api.post('/admin/entreprises', data);
    return response.data;
  },

  async updateEntrepriseStatut(id, statut) {
    const response = await api.patch(`/admin/entreprises/${id}/statut`, { statut });
    return response.data;
  },

  async deleteEntreprise(id) {
    const response = await api.delete(`/admin/entreprises/${id}`);
    return response.data;
  },

  // Restaurants
  async createRestaurant(data) {
    const response = await api.post('/admin/restaurants', data);
    return response.data;
  },

  async updateRestaurantStatut(id, statut) {
    const response = await api.patch(`/admin/restaurants/${id}/statut`, { statut });
    return response.data;
  },

  // Page d'accueil
  async getPageAccueil() {
    const response = await api.get('/admin/page-accueil');
    return response.data;
  },

  async updatePageAccueil(data) {
    const response = await api.patch('/admin/page-accueil', data);
    return response.data;
  },

  async publierPageAccueil() {
    const response = await api.post('/admin/page-accueil/publier');
    return response.data;
  },
};

export default adminService;
