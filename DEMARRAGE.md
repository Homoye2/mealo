# 🚀 Démarrage Rapide - MEALO Frontend

## ✅ Ce qui a été créé

### Pages implémentées
1. ✅ **Page d'accueil** (`/`) - Landing page moderne et responsive
2. ✅ **Page de connexion** (`/login`) - Authentification sécurisée
3. ✅ **Dashboard Admin** (`/admin/dashboard`) - Vue d'ensemble complète avec KPIs et graphiques

### Architecture
```
Frontend (React + Vite + Tailwind)
├── Page d'accueil
│   ├── Hero section avec CTA
│   ├── Fonctionnalités par type d'utilisateur
│   ├── Avantages de la plateforme
│   └── Footer
├── Authentification
│   ├── Formulaire de connexion
│   ├── Validation des champs
│   └── Redirection selon le rôle
└── Dashboard Admin
    ├── 4 KPIs (Entreprises, Salariés, Restaurants, Volume)
    ├── Graphique d'évolution des transactions
    ├── Graphique de répartition
    ├── Top restaurants
    ├── Activité récente
    └── Actions rapides
```

## 🎯 Démarrage en 3 étapes

### 1. Démarrer le Backend
```bash
cd mealo_backend
npm run start:dev
```
Le backend démarre sur: http://localhost:3000

### 2. Démarrer le Frontend
```bash
cd mealo_frontend
npm run dev
```
Le frontend démarre sur: http://localhost:5174

### 3. Tester l'application
Ouvrez votre navigateur: http://localhost:5174

## 🧪 Test Complet

### Étape 1: Page d'accueil
1. Ouvrez http://localhost:5174
2. Vous verrez la landing page avec:
   - Navigation sticky
   - Hero section avec statistiques
   - Sections fonctionnalités et avantages
   - Footer

### Étape 2: Connexion
1. Cliquez sur "Connexion" dans le header
2. Utilisez un compte de test:
   ```
   Email: admin@mealo.ml
   Password: admin@2025
   ```
3. Cliquez sur "Se connecter"

### Étape 3: Dashboard Admin
Après connexion, vous serez redirigé vers `/admin/dashboard` avec:
- ✅ 4 cartes de statistiques
- ✅ Graphique d'évolution des transactions
- ✅ Graphique de répartition (Pie chart)
- ✅ Tableau des top restaurants
- ✅ Activité récente
- ✅ Actions rapides
- ✅ Sidebar responsive
- ✅ Déconnexion

## 📱 Test Responsive

### Desktop (> 1024px)
- Sidebar fixe visible
- Graphiques côte à côte
- Toutes les fonctionnalités visibles

### Tablet (768px - 1024px)
- Sidebar en overlay
- Graphiques empilés
- Navigation adaptée

### Mobile (< 768px)
- Menu hamburger
- Sidebar en overlay
- Cartes empilées
- Graphiques adaptés

## 🎨 Design System

### Couleurs
- **Primary (Orange)**: `#f5870f` - Couleur signature MEALO
- **Secondary (Vert)**: `#22c55e` - Succès
- **Gris**: Palette complète pour l'UI

### Composants
```jsx
// Boutons
<button className="btn-primary">Primaire</button>
<button className="btn-secondary">Secondaire</button>
<button className="btn-outline">Outline</button>

// Card
<div className="card">Contenu</div>

// Input
<input className="input" type="text" />
<label className="label">Label</label>
```

## 🔐 Authentification

### Comptes de test
```
Admin:
- Email: admin@mealo.ml
- Password: admin@2025
- Accès: /admin/dashboard

Salarié:
- Email: mamadou.diallo@orange.ml
- Password: Salarie@2025
- Accès: /salarie/dashboard (en développement)
```

### Flux d'authentification
1. Utilisateur entre email/password
2. Frontend envoie requête à `/auth/login`
3. Backend retourne token JWT + user
4. Token stocké dans localStorage
5. Redirection selon le rôle
6. Token ajouté automatiquement aux requêtes suivantes

## 📊 Dashboard Admin - Détails

### KPIs (4 cartes)
1. **Entreprises**: Nombre total + tendance
2. **Salariés**: Utilisateurs actifs + tendance
3. **Restaurants**: Partenaires + tendance
4. **Volume**: Transactions en FCFA + tendance

### Graphiques
1. **Line Chart**: Évolution des transactions sur 6 mois
2. **Pie Chart**: Répartition Entreprises/Restaurants/Salariés

### Tableau Top Restaurants
- Nom du restaurant
- Nombre de transactions
- Montant total
- Barre de performance

### Activité Récente
Timeline des dernières actions:
- Ajout de salariés
- Nouveaux restaurants
- Transactions
- Rechargements

### Actions Rapides
4 boutons d'accès rapide:
- Nouvelle entreprise
- Nouveau restaurant
- Voir les salariés
- Paramètres

## 🛠️ Développement

### Structure des fichiers
```
src/
├── config/
│   └── api.js              # Configuration Axios + intercepteurs
├── services/
│   ├── authService.js      # Service d'authentification
│   └── adminService.js     # Service admin (dashboard, CRUD)
├── pages/
│   ├── HomePage.jsx        # Landing page
│   ├── LoginPage.jsx       # Page de connexion
│   └── admin/
│       └── AdminDashboard.jsx  # Dashboard admin
└── App.jsx                 # Routing + ProtectedRoute
```

### Ajouter une nouvelle page

1. Créer le composant:
```jsx
// src/pages/MaPage.jsx
export default function MaPage() {
  return <div>Ma nouvelle page</div>;
}
```

2. Ajouter la route dans `App.jsx`:
```jsx
<Route path="/ma-page" element={<MaPage />} />
```

3. Ajouter un lien:
```jsx
<Link to="/ma-page">Aller à ma page</Link>
```

### Ajouter un service API

1. Créer le service:
```javascript
// src/services/monService.js
import api from '../config/api';

export const monService = {
  async getData() {
    const response = await api.get('/mon-endpoint');
    return response.data;
  },
};
```

2. Utiliser dans un composant:
```jsx
import { monService } from '../services/monService';

const data = await monService.getData();
```

## 🎯 Prochaines Pages à Développer

### 1. Dashboard Entreprise
**Route**: `/entreprise/dashboard`

**Fonctionnalités**:
- Liste des salariés avec CRUD
- Formulaire de rechargement
- Historique des factures
- Statistiques de l'entreprise

### 2. Dashboard Salarié
**Route**: `/salarie/dashboard`

**Fonctionnalités**:
- Affichage du solde
- Bouton "Générer QR code"
- Historique des transactions
- Recherche de restaurants
- Carte interactive

### 3. Dashboard Restaurant
**Route**: `/restaurant/dashboard`

**Fonctionnalités**:
- Génération de token QR de caisse
- Scanner QR salarié
- Liste des transactions
- Suivi des remboursements

### 4. Pages Admin supplémentaires
- `/admin/entreprises` - Gestion des entreprises
- `/admin/restaurants` - Gestion des restaurants
- `/admin/salaries` - Vue globale des salariés
- `/admin/transactions` - Historique complet
- `/admin/page-accueil` - CMS pour la landing page

## 🔧 Configuration

### Variables d'environnement
Fichier `.env`:
```env
VITE_API_URL=http://localhost:3000
```

### Tailwind Config
Fichier `tailwind.config.js`:
```javascript
theme: {
  extend: {
    colors: {
      primary: { 500: '#f5870f' },
      secondary: { 500: '#22c55e' },
    },
  },
}
```

## 📦 Dépendances Installées

```json
{
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^7.1.3",
    "@tanstack/react-query": "^5.64.2",
    "axios": "^1.7.9",
    "recharts": "^2.15.0",
    "lucide-react": "^0.469.0"
  },
  "devDependencies": {
    "vite": "^8.0.0-beta.16",
    "tailwindcss": "^3.4.17",
    "autoprefixer": "^10.4.20",
    "postcss": "^8.4.49"
  }
}
```

## 🎉 Résumé

Vous avez maintenant:
- ✅ Une landing page moderne et attractive
- ✅ Un système d'authentification fonctionnel
- ✅ Un dashboard admin complet avec graphiques
- ✅ Une architecture modulaire et extensible
- ✅ Un design responsive sur tous les appareils
- ✅ Une intégration complète avec l'API backend

## 🚀 Commandes Utiles

```bash
# Développement
npm run dev

# Build production
npm run build

# Preview du build
npm run preview

# Linter
npm run lint
```

## 📞 Support

Pour toute question:
- Backend: Voir `mealo_backend/README.md`
- Frontend: Voir `mealo_frontend/README.md`
- API: http://localhost:3000/api/docs

Bon développement! 🎨
