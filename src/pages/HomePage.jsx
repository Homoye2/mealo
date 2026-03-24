import { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Utensils, 
  Building2, 
  Users, 
  QrCode, 
  Shield, 
  TrendingUp,
  CheckCircle,
  ArrowRight,
  Menu,
  X,
  Moon,
  Sun
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import Logo from "../assets/logo.png"

export default function HomePage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors duration-200">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm shadow-sm z-50 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center">
              <div className="flex items-start space-x-2 w-35 h-12">
                <img src={Logo} alt="logo" className='w-full h-full object-contain' 
                  style={{ filter: isDark
                  ? ' brightness(0) invert(1)'  // vert clair en dark
                  : 'sepia(1) saturate(5) hue-rotate(90deg) brightness(0.3)' // vert foncé en light
                  }} />
              </div>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              <a href="#fonctionnalites" className="text-gray-600 dark:text-gray-300 hover:text-secondary-500 dark:hover:text-secondary-400 transition-colors">
                Fonctionnalités
              </a>
              <a href="#avantages" className="text-gray-600 dark:text-gray-300 hover:text-secondary-500 dark:hover:text-secondary-400 transition-colors">
                Avantages
              </a>
              <a href="#restaurants" className="text-gray-600 dark:text-gray-300 hover:text-secondary-500 dark:hover:text-secondary-400 transition-colors">
                Restaurants
              </a>
              <a href="#contact" className="text-gray-600 dark:text-gray-300 hover:text-secondary-500 dark:hover:text-secondary-400 transition-colors">
                Contact
              </a>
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
              <Link to="/login" className="bg-[#16A34A] rounded-lg p-2 text-white">
                Connexion
              </Link>
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6 text-gray-900 dark:text-gray-100" />
              ) : (
                <Menu className="w-6 h-6 text-gray-900 dark:text-gray-100" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 transition-colors duration-200">
            <div className="px-4 py-4 space-y-3">
              <a href="#fonctionnalites" className="block text-gray-600 dark:text-gray-300 hover:text-secondary-500 dark:hover:text-secondary-400 py-2 transition-colors">
                Fonctionnalités
              </a>
              <a href="#avantages" className="block text-gray-600 dark:text-gray-300 hover:text-secondary-500 dark:hover:text-secondary-400 py-2 transition-colors">
                Avantages
              </a>
              <a href="#restaurants" className="block text-gray-600 dark:text-gray-300 hover:text-secondary-500 dark:hover:text-secondary-400 py-2 transition-colors">
                Restaurants
              </a>
              <a href="#contact" className="block text-gray-600 dark:text-gray-300 hover:text-secondary-500 dark:hover:text-secondary-400 py-2 transition-colors">
                Contact
              </a>
              <button
                onClick={toggleTheme}
                className="w-full p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-left flex items-center gap-2"
              >
                {theme === 'light' ? (
                  <>
                    <Moon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                    <span className="text-gray-600 dark:text-gray-300">Mode sombre</span>
                  </>
                ) : (
                  <>
                    <Sun className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                    <span className="text-gray-600 dark:text-gray-300">Mode clair</span>
                  </>
                )}
              </button>
              <Link to="/login" className="block btn-primary text-center">
                Connexion
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="pt-24 pb-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-primary-50 via-white to-secondary-50 dark:from-gray-800 dark:via-gray-900 dark:to-gray-800 transition-colors duration-200">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-black/70 dark:text-white/90 leading-tight mb-6 transition-colors duration-200">
                Les Titres-Restaurant
                <span className="text-secondary-500 dark:text-secondary-400"> Digitaux</span> au Mali
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 transition-colors duration-200">
                Solution moderne et sécurisée pour les entreprises, salariés et restaurants. 
                Payez vos repas avec un simple QR code.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/login" className="bg-[#16A34A] rounded-[10px] px-1 text-center flex items-center text-white justify-center gap-2">
                  Commencer maintenant
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <a href="#fonctionnalites" className="btn-outline text-center">
                  En savoir plus
                </a>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-6 mt-12">
                <div>
                  <div className="text-3xl font-bold text-secondary-500 dark:text-secondary-400 transition-colors duration-200">20+</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 transition-colors duration-200">Restaurants</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-secondary-500 dark:text-secondary-400 transition-colors duration-200">5+</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 transition-colors duration-200">Entreprises</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-secondary-500 dark:text-secondary-400 transition-colors duration-200">100%</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 transition-colors duration-200">Sécurisé</div>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="relative z-10 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 transition-colors duration-200">
                <div className="flex items-center justify-center w-full h-64 bg-gradient-to-br from-primary-100 to-secondary-100 dark:from-primary-900/30 dark:to-secondary-900/30 rounded-xl transition-colors duration-200">
                  <QrCode className="w-32 h-32 text-secondary-500 dark:text-secondary-400" />
                </div>
                <div className="mt-6 space-y-3">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-secondary-500 dark:text-secondary-400" />
                    <span className="text-gray-700 dark:text-gray-300 transition-colors duration-200">Paiement instantané</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-secondary-500 dark:text-secondary-400" />
                    <span className="text-gray-700 dark:text-gray-300 transition-colors duration-200">100% sécurisé</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-secondary-500 dark:text-secondary-400" />
                    <span className="text-gray-700 dark:text-gray-300 transition-colors duration-200">Sans contact</span>
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-6 -right-6 w-64 h-64 bg-primary-200 rounded-full blur-3xl opacity-30"></div>
              <div className="absolute -top-6 -left-6 w-64 h-64 bg-secondary-200 rounded-full blur-3xl opacity-30"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="fonctionnalites" className="py-20 px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-900 transition-colors duration-200">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4 transition-colors duration-200">
              Une Solution Pour Tous
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto transition-colors duration-200">
              MEALO connecte entreprises, salariés et restaurants dans un écosystème digital moderne
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Entreprises */}
            <div className="card hover:shadow-lg transition-all duration-200">
              <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-lg flex items-center justify-center mb-4 transition-colors duration-200">
                <Building2 className="w-6 h-6 text-primary-500 dark:text-primary-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-3 transition-colors duration-200">Pour les Entreprises</h3>
              <ul className="space-y-2 text-gray-600 dark:text-gray-300">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-secondary-500 dark:text-secondary-400 flex-shrink-0 mt-0.5" />
                  <span>Gestion simplifiée des salariés</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-secondary-500 dark:text-secondary-400 flex-shrink-0 mt-0.5" />
                  <span>Rechargement en masse</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-secondary-500 dark:text-secondary-400 flex-shrink-0 mt-0.5" />
                  <span>Suivi des dépenses en temps réel</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-secondary-500 dark:text-secondary-400 flex-shrink-0 mt-0.5" />
                  <span>Avantages fiscaux</span>
                </li>
              </ul>
            </div>

            {/* Salariés */}
            <div className="card hover:shadow-lg transition-all duration-200">
              <div className="w-12 h-12 bg-secondary-100 dark:bg-secondary-900/30 rounded-lg flex items-center justify-center mb-4 transition-colors duration-200">
                <Users className="w-6 h-6 text-secondary-500 dark:text-secondary-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-3 transition-colors duration-200">Pour les Salariés</h3>
              <ul className="space-y-2 text-gray-600 dark:text-gray-300">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-secondary-500 dark:text-secondary-400 flex-shrink-0 mt-0.5" />
                  <span>Paiement par QR code</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-secondary-500 dark:text-secondary-400 flex-shrink-0 mt-0.5" />
                  <span>Consultation du solde en temps réel</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-secondary-500 dark:text-secondary-400 flex-shrink-0 mt-0.5" />
                  <span>Historique des transactions</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-secondary-500 dark:text-secondary-400 flex-shrink-0 mt-0.5" />
                  <span>Recherche de restaurants</span>
                </li>
              </ul>
            </div>

            {/* Restaurants */}
            <div className="card hover:shadow-lg transition-all duration-200">
              <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-lg flex items-center justify-center mb-4 transition-colors duration-200">
                <Utensils className="w-6 h-6 text-primary-500 dark:text-primary-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-3 transition-colors duration-200">Pour les Restaurants</h3>
              <ul className="space-y-2 text-gray-600 dark:text-gray-300">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-secondary-500 dark:text-secondary-400 flex-shrink-0 mt-0.5" />
                  <span>Nouveaux clients garantis</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-secondary-500 dark:text-secondary-400 flex-shrink-0 mt-0.5" />
                  <span>Paiement sécurisé instantané</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-secondary-500 dark:text-secondary-400 flex-shrink-0 mt-0.5" />
                  <span>Remboursement mensuel</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-secondary-500 dark:text-secondary-400 flex-shrink-0 mt-0.5" />
                  <span>Visibilité accrue</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Advantages Section */}
      <section id="avantages" className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-800 transition-colors duration-200">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4 transition-colors duration-200">
              Pourquoi Choisir MEALO ?
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center mx-auto mb-4 transition-colors duration-200">
                <Shield className="w-8 h-8 text-primary-500 dark:text-primary-400" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2 transition-colors duration-200">100% Sécurisé</h3>
              <p className="text-gray-600 dark:text-gray-300 transition-colors duration-200">
                Transactions cryptées et code PIN pour chaque paiement
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-secondary-100 dark:bg-secondary-900/30 rounded-full flex items-center justify-center mx-auto mb-4 transition-colors duration-200">
                <QrCode className="w-8 h-8 text-secondary-500 dark:text-secondary-400" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2 transition-colors duration-200">Simple & Rapide</h3>
              <p className="text-gray-600 dark:text-gray-300 transition-colors duration-200">
                Payez en quelques secondes avec un QR code
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center mx-auto mb-4 transition-colors duration-200">
                <TrendingUp className="w-8 h-8 text-primary-500 dark:text-primary-400" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2 transition-colors duration-200">Économique</h3>
              <p className="text-gray-600 dark:text-gray-300 transition-colors duration-200">
                Avantages fiscaux pour les entreprises
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-secondary-100 dark:bg-secondary-900/30 rounded-full flex items-center justify-center mx-auto mb-4 transition-colors duration-200">
                <Users className="w-8 h-8 text-secondary-500 dark:text-secondary-400" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2 transition-colors duration-200">Support 24/7</h3>
              <p className="text-gray-600 dark:text-gray-300 transition-colors duration-200">
                Équipe disponible pour vous accompagner
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-secondary-500 to-secondary-600 dark:from-secondary-600 dark:to-secondary-700 transition-colors duration-200">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Prêt à Moderniser Vos Titres-Restaurant ?
          </h2>
          <p className="text-xl text-white/90 mb-8">
            Rejoignez les entreprises qui font confiance à MEALO
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/login" className="bg-white text-secondary-600 hover:bg-gray-100 font-medium py-3 px-8 rounded-lg transition-colors duration-200">
              Commencer Maintenant
            </Link>
            <a href="#contact" className="border-2 border-white text-white hover:bg-white/10 font-medium py-3 px-8 rounded-lg transition-colors duration-200">
              Nous Contacter
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-gray-900 dark:bg-gray-950 text-gray-300 dark:text-gray-400 py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
               <div className="flex items-start space-x-2 w-35 h-12">
                <img src={Logo} alt="logo" className='w-full h-full object-contain' 
                  style={{filter:'brightness(0) invert(1)'}} />
               </div>
              </div>
              <p className="text-sm">
                La solution digitale de titres-restaurant au Mali
              </p>
            </div>

            <div>
              <h4 className="text-white font-bold mb-4">Produit</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#fonctionnalites" className="hover:text-primary-400 transition-colors">Fonctionnalités</a></li>
                <li><a href="#avantages" className="hover:text-primary-400 transition-colors">Avantages</a></li>
                <li><a href="#restaurants" className="hover:text-primary-400 transition-colors">Restaurants</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold mb-4">Entreprise</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-primary-400 transition-colors">À propos</a></li>
                <li><a href="#" className="hover:text-primary-400 transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-primary-400 transition-colors">Carrières</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold mb-4">Contact</h4>
              <ul className="space-y-2 text-sm">
                <li>Email: contact@mealo.ml</li>
                <li>Tél: +223 70 00 00 00</li>
                <li>Bamako, Mali</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 dark:border-gray-900 mt-8 pt-8 text-center text-sm transition-colors duration-200">
            <p>&copy; 2025 MEALO. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
