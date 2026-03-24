import api from '../config/api';

export const restaurantService = {
  async getAll() {
    const response = await api.get('/admin/restaurants');
    return response.data;
  },

  async getById(id) {
    const response = await api.get(`/admin/restaurants/${id}`);
    return response.data;
  },

  async create(data) {
    const response = await api.post('/admin/restaurants', data);
    return response.data;
  },

  async update(id, data) {
    const response = await api.patch(`/admin/restaurants/${id}`, data);
    return response.data;
  },

  async updateCommission(id, commission) {
    const response = await api.patch(`/admin/restaurants/${id}/commission`, { commission });
    return response.data;
  },

  async updateStatut(id, statut) {
    const response = await api.patch(`/admin/restaurants/${id}/statut`, { statut });
    return response.data;
  },

  async delete(id) {
    const response = await api.delete(`/admin/restaurants/${id}`);
    return response.data;
  },
};

export default restaurantService;
