# 🍽️ MEALO Frontend - React + Vite

Interface utilisateur moderne et responsive pour la plateforme MEALO de titres-restaurant digitaux au Mali.

## 🎨 Design & Technologies

### Stack Technique
- **Framework**: React 18
- **Build Tool**: Vite 8 (Beta)
- **Styling**: Tailwind CSS 3
- **Routing**: React Router DOM 7
- **State Management**: TanStack Query (React Query)
- **HTTP Client**: Axios
- **Charts**: Recharts
- **Icons**: Lucide React

### Design System
- **Couleurs principales**:
  - Primary (Orange): `#f5870f` - Couleur signature MEALO
  - Secondary (Vert): `#22c55e` - Succès et validation
  - Gris: Palette complète pour UI
  
- **Typographie**: Inter (Google Fonts)
- **Composants**: Design system personnalisé avec Tailwind

## 🚀 Installation

```bash
# Installer les dépendances
npm install

# Copier le fichier d'environnement
cp .env.example .env

# Démarrer le serveur de développement
npm run dev
```

Le frontend démarre sur: http://localhost:5174

## 📁 Structure du Projet

```
mealo_frontend/
├── src/
│   ├── assets/          # Images, fonts, etc.
│   ├── components/      # Composants réutilisables
│   ├── config/          # Configuration (API, etc.)
│   │   └── api.js       # Configuration Axios
│   ├── pages/           # Pages de l'application
│   │   ├── HomePage.jsx           # Landing page
│   │   ├── LoginPage.jsx          # Page de connexion
│   │   └── admin/
│   │       └── AdminDashboard.jsx # Dashboard admin
│   ├── services/        # Services API
│   │   ├── authService.js
│   │   └── adminService.js
│   ├── App.jsx          # Composant principal avec routing
│   ├── main.jsx         # Point d'entrée
│   └── index.css        # Styles globaux + Tailwind
├── public/              # Assets statiques
├── .env                 # Variables d'environnement
├── tailwind.config.js   # Configuration Tailwind
├── vite.config.js       # Configuration Vite
└── package.json
```

## 🎯 Pages Implémentées

### 1. Page d'Accueil (Landing Page)
**Route**: `/`

**Sections**:
- Hero avec CTA
- Fonctionnalités pour chaque type d'utilisateur
- Avantages de la plateforme
- Statistiques en temps réel
- Footer avec liens

**Features**:
- ✅ Design moderne et attractif
- ✅ Responsive (mobile, tablet, desktop)
- ✅ Navigation sticky
- ✅ Animations et transitions
- ✅ Menu mobile hamburger

### 2. Page de Connexion
**Route**: `/login`

**Features**:
- ✅ Formulaire de connexion sécurisé
- ✅ Validation des champs
- ✅ Gestion des erreurs
- ✅ Comptes de démonstration affichés
- ✅ Redirection automatique selon le rôle

**Comptes de test**:
```
Admin: admin@mealo.ml / admin@2025
Salarié: mamadou.diallo@orange.ml / Salarie@2025
```

### 3. Dashboard Administrateur
**Route**: `/admin/dashboard`

**Features**:
- ✅ Vue d'ensemble avec KPIs
  - Total entreprises
  - Total salariés
  - Total restaurants
  - Volume de transactions
- ✅ Graphiques interactifs
  - Évolution des transactions (Line Chart)
  - Répartition des acteurs (Pie Chart)
- ✅ Top restaurants avec performances
- ✅ Activité récente
- ✅ Actions rapides
- ✅ Sidebar responsive avec navigation
- ✅ Header avec actions
- ✅ Déconnexion

**Sections**:
1. **Stats Cards**: 4 cartes avec métriques clés
2. **Charts**: Graphiques d'évolution et répartition
3. **Top Restaurants**: Tableau avec performances
4. **Activité Récente**: Timeline des dernières actions
5. **Actions Rapides**: Boutons d'accès rapide

## 🎨 Composants Réutilisables

### Boutons
```jsx
// Bouton primaire
<button className="btn-primary">Texte</button>

// Bouton secondaire
<button className="btn-secondary">Texte</button>

// Bouton outline
<button className="btn-outline">Texte</button>
```

### Cards
```jsx
<div className="card">
  {/* Contenu */}
</div>
```

### Inputs
```jsx
<label className="label">Label</label>
<input className="input" type="text" />
```

## 🔐 Authentification

### Service d'authentification
```javascript
import { authService } from './services/authService';

// Connexion
await authService.login(email, password);

// Déconnexion
await authService.logout();

// Vérifier si authentifié
const isAuth = authService.isAuthenticated();

// Récupérer l'utilisateur actuel
const user = authService.getCurrentUser();
```

### Routes protégées
Les routes sont automatiquement protégées selon le rôle:
- `/admin/*` → Rôle ADMIN requis
- `/entreprise/*` → Rôle ENTREPRISE requis
- `/salarie/*` → Rôle SALARIE requis
- `/restaurant/*` → Rôle RESTAURANT requis

## 📡 API Integration

### Configuration
Le fichier `src/config/api.js` configure Axios avec:
- Base URL depuis `.env`
- Intercepteur pour ajouter le token JWT
- Intercepteur pour gérer les erreurs 401

### Services disponibles

#### Auth Service
```javascript
authService.login(email, password)
authService.logout()
authService.getCurrentUser()
authService.isAuthenticated()
```

#### Admin Service
```javascript
adminService.getDashboard()
adminService.createEntreprise(data)
adminService.updateEntrepriseStatut(id, statut)
adminService.createRestaurant(data)
adminService.getPageAccueil()
adminService.updatePageAccueil(data)
```

## 🎨 Personnalisation

### Couleurs
Modifiez `tailwind.config.js`:
```javascript
colors: {
  primary: {
    500: '#f5870f', // Orange principal
  },
  secondary: {
    500: '#22c55e', // Vert
  },
}
```

### Styles globaux
Modifiez `src/index.css` pour les styles globaux et les classes utilitaires.

## 📱 Responsive Design

Toutes les pages sont responsive avec breakpoints:
- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

### Sidebar responsive
- Desktop: Sidebar fixe visible
- Mobile: Sidebar en overlay avec bouton hamburger

## 🚀 Build & Déploiement

```bash
# Build pour production
npm run build

# Preview du build
npm run preview

# Linter
npm run lint
```

Les fichiers de build sont générés dans `dist/`.

## 🔧 Variables d'Environnement

Créez un fichier `.env`:
```env
VITE_API_URL=http://localhost:3000
```

Pour la production:
```env
VITE_API_URL=https://api.mealo.ml
```

## 📊 Graphiques (Recharts)

### Line Chart - Évolution
```jsx
<LineChart data={data}>
  <Line type="monotone" dataKey="montant" stroke="#f5870f" />
</LineChart>
```

### Pie Chart - Répartition
```jsx
<PieChart>
  <Pie data={data} dataKey="value" />
</PieChart>
```

## 🎯 Prochaines Étapes

### Pages à développer
- [ ] Dashboard Entreprise
  - Gestion des salariés
  - Rechargement de comptes
  - Suivi des factures
  
- [ ] Dashboard Salarié
  - Consultation du solde
  - Génération de QR code
  - Historique des transactions
  - Recherche de restaurants
  
- [ ] Dashboard Restaurant
  - Génération de token QR
  - Scan de QR salarié
  - Suivi des transactions
  - Remboursements

### Fonctionnalités à ajouter
- [ ] Gestion des entreprises (CRUD)
- [ ] Gestion des restaurants (CRUD)
- [ ] Gestion de la page d'accueil (CMS)
- [ ] Notifications en temps réel
- [ ] Export de données (PDF, Excel)
- [ ] Filtres et recherche avancée
- [ ] Mode sombre
- [ ] Internationalisation (i18n)

## 🐛 Dépannage

### Le serveur ne démarre pas
```bash
# Supprimer node_modules et réinstaller
rm -rf node_modules package-lock.json
npm install
```

### Erreur de connexion à l'API
1. Vérifiez que le backend est démarré sur le port 3000
2. Vérifiez le fichier `.env`
3. Vérifiez la console du navigateur pour les erreurs CORS

### Erreur Tailwind CSS
```bash
# Régénérer la configuration
npx tailwindcss init -p
```

## 📚 Documentation

- [React](https://react.dev/)
- [Vite](https://vite.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [React Router](https://reactrouter.com/)
- [TanStack Query](https://tanstack.com/query)
- [Recharts](https://recharts.org/)
- [Lucide Icons](https://lucide.dev/)

## 🎉 Résumé

Le frontend MEALO est maintenant:
- ✅ **Moderne**: Design UI/UX professionnel
- ✅ **Responsive**: Fonctionne sur tous les appareils
- ✅ **Performant**: Vite pour un build ultra-rapide
- ✅ **Sécurisé**: Authentification JWT et routes protégées
- ✅ **Intégré**: Connecté à l'API backend
- ✅ **Extensible**: Architecture modulaire et réutilisable

Bon développement! 🚀
