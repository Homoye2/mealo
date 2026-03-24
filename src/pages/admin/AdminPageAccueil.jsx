import { useState, useEffect } from 'react';
import { Home, Save, Eye } from 'lucide-react';
import { adminService } from '../../services/adminService';
import AdminLayout from '../../components/AdminLayout';

export default function AdminPageAccueil() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    titre: '',
    description: '',
    contenu: '',
    publie: false,
  });

  useEffect(() => {
    loadPageAccueil();
  }, []);

  const loadPageAccueil = async () => {
    try {
      const data = await adminService.getPageAccueil();
      setFormData({
        titre: data.titre || '',
        description: data.description || '',
        contenu: data.contenu || '',
        publie: data.publie || false,
      });
    } catch (error) {
      console.error('Erreur chargement page:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminService.updatePageAccueil(formData);
      alert('Page mise à jour avec succès');
    } catch (error) {
      console.error('Erreur sauvegarde:', error);
      alert('Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!confirm('Êtes-vous sûr de vouloir publier cette page ?')) return;
    try {
      await adminService.publierPageAccueil();
      setFormData({ ...formData, publie: true });
      alert('Page publiée avec succès');
    } catch (error) {
      console.error('Erreur publication:', error);
      alert('Erreur lors de la publication');
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Page d'accueil</h1>
            <p className="text-sm text-gray-500 mt-1">Gérer le contenu de la page publique</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => window.open('/', '_blank')}
              className="btn-secondary flex items-center gap-2"
            >
              <Eye className="w-5 h-5" />
              Prévisualiser
            </button>
            <button
              onClick={handlePublish}
              disabled={formData.publie}
              className={`btn-primary flex items-center gap-2 ${
                formData.publie ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              <Home className="w-5 h-5" />
              {formData.publie ? 'Publiée' : 'Publier'}
            </button>
          </div>
        </div>

        {/* Status */}
        {formData.publie && (
          <div className="card bg-secondary-50 border-secondary-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-secondary-500 rounded-full flex items-center justify-center">
                <Eye className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-medium text-secondary-900">Page publiée</p>
                <p className="text-sm text-secondary-700">Cette page est visible au public</p>
              </div>
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Titre */}
          <div className="card">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Titre principal</h3>
            <input
              type="text"
              required
              value={formData.titre}
              onChange={(e) => setFormData({ ...formData, titre: e.target.value })}
              className="input w-full text-2xl font-bold"
              placeholder="Bienvenue sur Mealo"
            />
          </div>

          {/* Description */}
          <div className="card">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Description</h3>
            <textarea
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="input w-full"
              rows="3"
              placeholder="La solution digitale de titres-restaurant au Mali"
            />
          </div>

          {/* Contenu */}
          <div className="card">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Contenu HTML</h3>
            <textarea
              required
              value={formData.contenu}
              onChange={(e) => setFormData({ ...formData, contenu: e.target.value })}
              className="input w-full font-mono text-sm"
              rows="15"
              placeholder="<h1>Bienvenue</h1>..."
            />
            <p className="text-sm text-gray-500 mt-2">
              Vous pouvez utiliser du HTML pour formater le contenu
            </p>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={loadPageAccueil}
              className="btn-secondary"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-primary flex items-center gap-2"
            >
              <Save className="w-5 h-5" />
              {saving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>

        {/* Preview */}
        <div className="card">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Aperçu</h3>
          <div className="border-2 border-gray-200 rounded-lg p-6 bg-gray-50">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">{formData.titre}</h1>
            <p className="text-xl text-gray-600 mb-6">{formData.description}</p>
            <div
              className="prose max-w-none"
              dangerouslySetInnerHTML={{ __html: formData.contenu }}
            />
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
