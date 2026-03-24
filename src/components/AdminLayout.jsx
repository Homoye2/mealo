import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Activity,
  Building2,
  Users,
  Utensils,
  DollarSign,
  Home,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  User,
  Sun,
  Moon,
  Calendar
} from 'lucide-react';
import { authService } from '../services/authService';
import { useTheme } from '../contexts/ThemeContext';
import { useNotifications } from '../contexts/NotificationContext';
import ToastNotification from './ToastNotification';
import Logo from "../assets/logo.png"

export default function AdminLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { unreadCount } = useNotifications();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [currentDate, setCurrentDate] = useState('');
  const isDark = theme === 'dark';

  useEffect(() => {
    // Mettre à jour la date
    const updateDate = () => {
      const date = new Date();
      const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
      const formattedDate = date.toLocaleDateString('fr-FR', options);
      // Capitaliser la première lettre
      setCurrentDate(formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1));
    };
    
    updateDate();
    // Mettre à jour toutes les minutes
    const interval = setInterval(updateDate, 60000);
    
    return () => clearInterval(interval);
  }, []);


  const handleLogout = async () => {
    await authService.logout();
    navigate('/login');
  };

  const menuItems = [
    { path: '/admin/dashboard', icon: Activity, label: 'Dashboard' },
    { path: '/admin/entreprises', icon: Building2, label: 'Entreprises' },
    { path: '/admin/restaurants', icon: Utensils, label: 'Restaurants' },
    { path: '/admin/salaries', icon: Users, label: 'Salariés' },
    { path: '/admin/transactions', icon: DollarSign, label: 'Transactions' },
    { path: '/admin/page-accueil', icon: Home, label: 'Page d\'accueil' },
  ];

  // Simuler le nombre de notifications non lues - supprimé, on utilise le context

  // Obtenir le nom de la page actuelle
  const getCurrentPageName = () => {
    const currentItem = menuItems.find(item => item.path === location.pathname);
    if (currentItem) return currentItem.label;
    
    if (location.pathname === '/admin/profile') return 'Mon Profil';
    if (location.pathname === '/admin/notifications') return 'Notifications';
    if (location.pathname === '/admin/parametres') return 'Paramètres';
    
    return 'Dashboard';
  };

  return (
    <div className="min-h-screen  flex">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transform transition-all duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-full flex flex-col">
          {/* Logo */}
          <div className="h-16 flex items-center justify-between px-6 border-b border-gray-200 dark:border-gray-700 transition-colors duration-200">
            <Link to="/" className="flex items-center space-x-2">
              <div className="flex items-center space-x-2 w-30 h-12">
                 <img src={Logo} alt="logo"
                  className='w-full h-full object-contain' 
                 style={{ filter: isDark
                  ? ' brightness(0) invert(1)'  // vert clair en dark
                  : 'sepia(1) saturate(5) hue-rotate(90deg) brightness(0.3)' // vert foncé en light
                  }} />
              </div>
            </Link>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden">
              <X className="w-6 h-6 text-gray-500 dark:text-gray-400" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all duration-200 ${
                    isActive
                      ? 'text-black dark:text-white bg-secondary-50 dark:bg-gray-700'
                      : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* User */}
          <div className="p-2 border-t border-gray-200 dark:border-gray-700 transition-colors duration-200">
           
            <button
              onClick={()=>navigate('/admin/profile')}
              className="w-full flex items-center  gap-2 px-4 py-2 text-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors duration-200"
            >
              <Settings className="w-4 h-4" />
              Paramètres
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:ml-64">
        {/* Header */}
        <header className="h-16 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
            >
              <Menu className="w-6 h-6 text-gray-600 dark:text-gray-300" />
            </button>
            
            {/* Page Title & Date */}
            <div className="hidden sm:block">
              <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                {getCurrentPageName()}
              </h2>
              <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                <Calendar className="w-3 h-3" />
                <span>{currentDate}</span>
              </div>
            </div>
          </div>

          {/* Header Actions */}
          <div className="flex items-center gap-2">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              title={theme === 'light' ? 'Mode sombre' : 'Mode clair'}
            >
              {theme === 'light' ? (
                <Moon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
              ) : (
                <Sun className="w-5 h-5 text-gray-600 dark:text-gray-300" />
              )}
            </button>

            {/* Notifications */}
            <Link
              to="/admin/notifications"
              className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              title="Notifications"
            >
              <Bell className="w-5 h-5 text-gray-600 dark:text-gray-300" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>

            {/* Profile Menu */}
            <div className="relative">
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-2 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <div className="w-8 h-8 bg-secondary-100 dark:bg-secondary-900 dark:bg-opacity-30 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-secondary-600 dark:text-secondary-400" />
                </div>
                <span className="hidden sm:block text-sm font-medium text-gray-900 dark:text-gray-100">Admin</span>
              </button>

              {/* Dropdown Menu */}
              {showProfileMenu && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setShowProfileMenu(false)}
                  ></div>
                  <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-2 z-20">
                    <Link
                      to="/admin/profile"
                      className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                      onClick={() => setShowProfileMenu(false)}
                    >
                      <User className="w-4 h-4" />
                      Mon profil
                    </Link>
                    <hr className="my-2 border-gray-200 dark:border-gray-700" />
                    <button
                      onClick={() => {
                        setShowProfileMenu(false);
                        handleLogout();
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900 dark:hover:bg-opacity-20"
                    >
                      <LogOut className="w-4 h-4" />
                      Déconnexion
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      {/* Toast Notifications */}
      <ToastNotification />
    </div>
  );
}
