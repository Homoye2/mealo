import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Phone, Lock, AlertCircle } from 'lucide-react';
import { authService } from '../services/authService';
import LogoWhite from  '../assets/logo_white.png'
import Details from '../assets/details_login.png'
export default function LoginPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    identifiant: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authService.login(formData.identifiant, formData.password);
      
      const user = response.data?.user;
      if (user) {
        switch (user.role) {
          case 'ADMIN':
            navigate('/admin/dashboard');
            break;
          case 'ENTREPRISE':
            navigate('/entreprise/dashboard');
            break;
          case 'SALARIE':
            navigate('/salarie/dashboard');
            break;
          case 'RESTAURANT':
            navigate('/restaurant/dashboard');
            break;
          default:
            navigate('/');
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Identifiant ou mot de passe incorrect');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center px-4 sm:px-6 lg:px-8 transition-colors duration-200">
       <div className='grid grid-cols-1 md:grid-cols-2 gap-10  '>
          <div className='bg-[#043717] hidden md:flex flex-col w-[674px] h-[821px] rounded-[20px] py-20 px-10 mt-20 space-y-40 transition-colors duration-200'>
            <div className='w-40 md:w-[243px] h-auto relative overflow-hidden'>
                <img src={LogoWhite} alt="logo" className='w-full h-full '/>
             </div>
            <div className='flex flex-col space-y-5 bg-[#99999933] dark:bg-gray-800/50 rounded-[30px] p-2 transition-colors duration-200'>
              <span className='text-[32px] text-white font-bold'>
                Protégez ce qui compte aujourd'hui, sécurisez votre avenir dès maintenant.
              </span>
              <span className='text-[16px] text-white dark:text-gray-300 transition-colors duration-200'>
                Notre équipe analysera votre demande avec attention afin de vous proposer une solution personnalisée, transparente et avantageuse. Vos informations sont strictement confidentielles et utilisées uniquement pour vous offrir le meilleur accompagnement possible.
              </span>
            </div>
             
          </div>

          <div className='min-h-screen md:min-h-screen w-full relative flex items-center justify-center'
           style={{
              backgroundImage: `url(${Details})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'repeat'
            }}
           >
             <div className="w-full flex flex-col  items-center justify-center">
             
              <div 
              className="card w-full max-w-[517px] rounded-[20px] transition-colors duration-200 shadow-lg"
               style={{
                background: 'rgba(255, 255, 255, 0.15)',
                backdropFilter: 'blur(12px)',
                border: '1px solid rgba(255, 255, 255, 0.2)'
              }}>
                <div className='flex justify-center mb-4 md:hidden'>
                  <img src={LogoWhite} alt="logo" className='w-32 h-auto' style={{filter: 'invert(1) brightness(0)'}} />
                </div>
                <div className='flex flex-col space-y-2 pb-4'>
                    <span className='text-[21px] font-bold text-black dark:text-white'>Bienvenue à nouveau sur notre plateforme </span>
                    <span className='text-[18px] font-medium text-[#6F6F6F]'>Entrez vos identifiants pour accéder à votre espace</span>
                </div>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Error Alert */}
                  {error && (
                    <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg p-4 flex items-start gap-3 transition-colors duration-200">
                      <AlertCircle className="w-5 h-5 text-red-500 dark:text-red-400 flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-red-700 dark:text-red-300">{error}</div>
                    </div>
                  )}

                  {/* Identifiant */}
                  <div>
                    <label className="label">
                      <Phone className="w-4 h-4 inline mr-2" />
                      Email ou téléphone
                    </label>
                    <input
                      type="text"
                      name="identifiant"
                      value={formData.identifiant}
                      onChange={handleChange}
                      className="input"
                      placeholder="Email ou numéro de téléphone"
                      required
                    />
                  </div>

                  {/* Password */}
                  <div>
                    <label className="label">
                      <Lock className="w-4 h-4 inline mr-2" />
                      Mot de passe
                    </label>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      className="input"
                      placeholder="••••••••"
                      required
                    />
                  </div>

                  {/* Remember & Forgot */}
                  <div className="flex items-center justify-between text-sm">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" className="rounded border-gray-300 dark:border-gray-600 text-primary-500 focus:ring-primary-500" />
                      <span className="text-gray-600 dark:text-gray-300 transition-colors duration-200">Se souvenir de moi</span>
                    </label>
                    <a href="#" className="text-[#16A34A] dark:text-secondary-400 hover:text-primary-600 dark:hover:text-primary-300 font-medium transition-colors">
                      Mot de passe oublié ?
                    </a>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-[#16A34A] rounded-lg p-1 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Connexion...' : 'Se connecter'}
                  </button>
                </form>

                {/* Demo Accounts */}
                <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700 transition-colors duration-200">
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-3 transition-colors duration-200">Comptes de démonstration :</p>
                  <div className="space-y-2 text-xs">
                    <div className="bg-gray-50 dark:bg-gray-700/50 rounded p-2 transition-colors duration-200">
                      <strong className="text-gray-900 dark:text-gray-100">Admin:</strong> <span className="text-gray-700 dark:text-gray-300">admin@mealo.ml / Admin@2025</span>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-700/50 rounded p-2 transition-colors duration-200">
                      <strong className="text-gray-900 dark:text-gray-100">Salarié:</strong> <span className="text-gray-700 dark:text-gray-300">mamadou.diallo@orange.ml / Salarie@2025</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Back to Home */}
              <div className="text-center mt-6">
                <Link to="/" className="text-gray-600 dark:text-gray-300 hover:text-[#16A34A] dark:hover:text-[#16A34A] text-sm transition-colors">
                  ← Retour à l'accueil
                </Link>
              </div>
             </div>
          </div>
           
       </div>
     
   
    </div>
  );
}
