import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from './contexts/ThemeContext';
import { NotificationProvider } from './contexts/NotificationContext';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminEntreprises from './pages/admin/AdminEntreprises';
import AdminEntrepriseDetails from './pages/admin/AdminEntrepriseDetails';
import AdminRestaurants from './pages/admin/AdminRestaurants';
import AdminRestaurantDetails from './pages/admin/AdminRestaurantDetails';
import AdminSalaries from './pages/admin/AdminSalaries';
import AdminSalarieDetails from './pages/admin/AdminSalarieDetails';
import AdminTransactions from './pages/admin/AdminTransactions';
import AdminPageAccueil from './pages/admin/AdminPageAccueil';
import AdminProfile from './pages/admin/AdminProfile';
import AdminNotifications from './pages/admin/AdminNotifications';
import EntrepriseDashboard from './pages/entreprise/EntrepriseDashboard';
import EntrepriseSalaries from './pages/entreprise/EntrepriseSalaries';
import EntrepriseRecharger from './pages/entreprise/EntrepriseRecharger';
import EntrepriseFacturation from './pages/entreprise/EntrepriseFacturation';
import EntrepriseFinances from './pages/entreprise/EntrepriseFinances';
import EntrepriseParametres from './pages/entreprise/EntrepriseParametres';
import EntrepriseNotifications from './pages/entreprise/EntrepriseNotifications';
import { EntrepriseNotificationProvider } from './contexts/EntrepriseNotificationContext';
import { authService } from './services/authService';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

// Protected Route Component
function ProtectedRoute({ children, allowedRoles }) {
  const isAuthenticated = authService.isAuthenticated();
  const user = authService.getCurrentUser();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function App() {
  return (
    <ThemeProvider>
      <NotificationProvider>
      <EntrepriseNotificationProvider>
      <QueryClientProvider client={queryClient}>
        <Router>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />

            {/* Admin Routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/entreprises"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminEntreprises />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/entreprises/:id"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminEntrepriseDetails />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/restaurants"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminRestaurants />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/restaurants/:id"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminRestaurantDetails />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/salaries"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminSalaries />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/salaries/:id"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminSalarieDetails />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/transactions"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminTransactions />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/page-accueil"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminPageAccueil />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/profile"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminProfile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/notifications"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminNotifications />
                </ProtectedRoute>
              }
            />
           

          {/* Entreprise Routes */}
          <Route path="/entreprise/dashboard" element={<ProtectedRoute allowedRoles={['ENTREPRISE']}><EntrepriseDashboard /></ProtectedRoute>} />
          <Route path="/entreprise/salaries" element={<ProtectedRoute allowedRoles={['ENTREPRISE']}><EntrepriseSalaries /></ProtectedRoute>} />
          <Route path="/entreprise/recharger" element={<ProtectedRoute allowedRoles={['ENTREPRISE']}><EntrepriseRecharger /></ProtectedRoute>} />
          <Route path="/entreprise/facturation" element={<ProtectedRoute allowedRoles={['ENTREPRISE']}><EntrepriseFacturation /></ProtectedRoute>} />
          <Route path="/entreprise/finances" element={<ProtectedRoute allowedRoles={['ENTREPRISE']}><EntrepriseFinances /></ProtectedRoute>} />
          <Route path="/entreprise/parametres" element={<ProtectedRoute allowedRoles={['ENTREPRISE']}><EntrepriseParametres /></ProtectedRoute>} />
          <Route path="/entreprise/notifications" element={<ProtectedRoute allowedRoles={['ENTREPRISE']}><EntrepriseNotifications /></ProtectedRoute>} />

          {/* Salarié Routes */}
          <Route
            path="/salarie/dashboard"
            element={
              <ProtectedRoute allowedRoles={['SALARIE']}>
                <div className="p-8">
                  <h1 className="text-2xl font-bold">Dashboard Salarié</h1>
                  <p className="text-gray-600 mt-2">En cours de développement...</p>
                </div>
              </ProtectedRoute>
            }
          />

          {/* Restaurant Routes */}
          <Route
            path="/restaurant/dashboard"
            element={
              <ProtectedRoute allowedRoles={['RESTAURANT']}>
                <div className="p-8">
                  <h1 className="text-2xl font-bold">Dashboard Restaurant</h1>
                  <p className="text-gray-600 mt-2">En cours de développement...</p>
                </div>
              </ProtectedRoute>
            }
          />

          {/* 404 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </QueryClientProvider>
    </EntrepriseNotificationProvider>
    </NotificationProvider>
    </ThemeProvider>
  );
}

export default App;
