import api from '../config/api';

export const entrepriseActiviteService = {
  async getActivites(since = null) {
    const params = since ? { since } : {};
    const response = await api.get('/entreprises/activites', { params });
    return response.data;
  },
};

export default entrepriseActiviteService;
