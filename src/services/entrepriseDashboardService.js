import api from '../config/api';

export const entrepriseDashboardService = {
  async getDashboard() {
    const res = await api.get('/entreprises/dashboard');
    return res.data;
  },
  async getSalaries() {
    const res = await api.get('/entreprises/salaries');
    return res.data;
  },
  async createSalarie(data) {
    const res = await api.post('/entreprises/salaries', data);
    return res.data;
  },
  async updateSalarie(id, data) {
    const res = await api.patch(`/entreprises/salaries/${id}`, data);
    return res.data;
  },
  async deleteSalarie(id) {
    const res = await api.delete(`/entreprises/salaries/${id}`);
    return res.data;
  },
  async rechargerComptes(data) {
    const res = await api.post('/entreprises/recharger', data);
    return res.data;
  },
  async rechargerIndividuel(recharges) {
    const res = await api.post('/entreprises/recharger/individuel', { recharges });
    return res.data;
  },
  async importSalaries(file) {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post('/entreprises/salaries/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
  async getCredentials(id) {
    const res = await api.get(`/entreprises/salaries/${id}/credentials`);
    return res.data;
  },
  async getFactures() {
    const res = await api.get('/entreprises/factures');
    return res.data;
  },
  async getFinances() {
    const res = await api.get('/entreprises/finances');
    return res.data;
  },
  async getProfil() {
    const res = await api.get('/entreprises/profil');
    return res.data;
  },
  async updateProfil(data) {
    const res = await api.patch('/entreprises/profil', data);
    return res.data;
  },
};
