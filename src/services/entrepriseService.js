import api from '../config/api';

export const entrepriseService = {
  async getAll() {
    const response = await api.get('/admin/entreprises');
    return response.data;
  },

  async getById(id) {
    const response = await api.get(`/admin/entreprises/${id}`);
    return response.data;
  },

  async create(data) {
    const response = await api.post('/admin/entreprises', data);
    return response.data;
  },

  async update(id, data) {
    const response = await api.patch(`/admin/entreprises/${id}`, data);
    return response.data;
  },

  async updateStatut(id, statut) {
    const response = await api.patch(`/admin/entreprises/${id}/statut`, { statut });
    return response.data;
  },

  async delete(id) {
    const response = await api.delete(`/admin/entreprises/${id}`);
    return response.data;
  },
};

export default entrepriseService;
