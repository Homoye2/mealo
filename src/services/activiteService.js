import api from '../config/api';

export const activiteService = {
  /**
   * Récupère les activités récentes depuis une date donnée
   * @param {string|null} since - ISO date string, null = dernières 24h
   */
  async getActivites(since = null) {
    const params = since ? { since } : {};
    const response = await api.get('/admin/activites', { params });
    return response.data;
  },
};

export default activiteService;
