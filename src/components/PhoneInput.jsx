import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search } from 'lucide-react';

// Liste des pays avec indicatifs — Afrique de l'Ouest en premier
export const COUNTRIES = [
  // Afrique de l'Ouest (prioritaires)
  { code: 'ML', name: 'Mali', dial: '+223', flag: '🇲🇱' },
  { code: 'SN', name: 'Sénégal', dial: '+221', flag: '🇸🇳' },
  { code: 'CI', name: "Côte d'Ivoire", dial: '+225', flag: '🇨🇮' },
  { code: 'BF', name: 'Burkina Faso', dial: '+226', flag: '🇧🇫' },
  { code: 'GN', name: 'Guinée', dial: '+224', flag: '🇬🇳' },
  { code: 'NE', name: 'Niger', dial: '+227', flag: '🇳🇪' },
  { code: 'TG', name: 'Togo', dial: '+228', flag: '🇹🇬' },
  { code: 'BJ', name: 'Bénin', dial: '+229', flag: '🇧🇯' },
  { code: 'MR', name: 'Mauritanie', dial: '+222', flag: '🇲🇷' },
  { code: 'GW', name: 'Guinée-Bissau', dial: '+245', flag: '🇬🇼' },
  { code: 'GM', name: 'Gambie', dial: '+220', flag: '🇬🇲' },
  { code: 'SL', name: 'Sierra Leone', dial: '+232', flag: '🇸🇱' },
  { code: 'LR', name: 'Liberia', dial: '+231', flag: '🇱🇷' },
  { code: 'GH', name: 'Ghana', dial: '+233', flag: '🇬🇭' },
  { code: 'NG', name: 'Nigeria', dial: '+234', flag: '🇳🇬' },
  // Séparateur — reste du monde
  { code: 'FR', name: 'France', dial: '+33', flag: '🇫🇷' },
  { code: 'BE', name: 'Belgique', dial: '+32', flag: '🇧🇪' },
  { code: 'CH', name: 'Suisse', dial: '+41', flag: '🇨🇭' },
  { code: 'CA', name: 'Canada', dial: '+1', flag: '🇨🇦' },
  { code: 'US', name: 'États-Unis', dial: '+1', flag: '🇺🇸' },
  { code: 'GB', name: 'Royaume-Uni', dial: '+44', flag: '🇬🇧' },
  { code: 'DE', name: 'Allemagne', dial: '+49', flag: '🇩🇪' },
  { code: 'ES', name: 'Espagne', dial: '+34', flag: '🇪🇸' },
  { code: 'IT', name: 'Italie', dial: '+39', flag: '🇮🇹' },
  { code: 'PT', name: 'Portugal', dial: '+351', flag: '🇵🇹' },
  { code: 'MA', name: 'Maroc', dial: '+212', flag: '🇲🇦' },
  { code: 'DZ', name: 'Algérie', dial: '+213', flag: '🇩🇿' },
  { code: 'TN', name: 'Tunisie', dial: '+216', flag: '🇹🇳' },
  { code: 'CM', name: 'Cameroun', dial: '+237', flag: '🇨🇲' },
  { code: 'CD', name: 'Congo (RDC)', dial: '+243', flag: '🇨🇩' },
  { code: 'CG', name: 'Congo', dial: '+242', flag: '🇨🇬' },
  { code: 'GA', name: 'Gabon', dial: '+241', flag: '🇬🇦' },
  { code: 'SN', name: 'Sénégal', dial: '+221', flag: '🇸🇳' },
];

// Déduplique par code pays
const UNIQUE_COUNTRIES = COUNTRIES.filter((c, i, arr) => arr.findIndex(x => x.code === c.code) === i);

/**
 * Composant PhoneInput avec sélecteur de pays
 *
 * Props:
 *   value: string — numéro complet avec indicatif (ex: "+223 70 00 00 00")
 *   onChange: (fullNumber: string) => void
 *   required?: boolean
 *   placeholder?: string
 *   className?: string
 *   defaultCountry?: string — code pays par défaut (ex: "ML")
 */
export default function PhoneInput({
  value = '',
  onChange,
  required = false,
  placeholder = '70 00 00 00',
  className = '',
  defaultCountry = 'ML',
}) {
  // Détecter le pays et le numéro local depuis la valeur initiale
  const detectFromValue = (val) => {
    if (!val) return { country: UNIQUE_COUNTRIES.find(c => c.code === defaultCountry) || UNIQUE_COUNTRIES[0], local: '' };
    const match = UNIQUE_COUNTRIES.find(c => val.startsWith(c.dial));
    if (match) {
      return { country: match, local: val.slice(match.dial.length).trim() };
    }
    return { country: UNIQUE_COUNTRIES.find(c => c.code === defaultCountry) || UNIQUE_COUNTRIES[0], local: val };
  };

  const initial = detectFromValue(value);
  const [selectedCountry, setSelectedCountry] = useState(initial.country);
  const [localNumber, setLocalNumber] = useState(initial.local);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const dropdownRef = useRef(null);
  const searchRef = useRef(null);

  // Sync si value change de l'extérieur
  useEffect(() => {
    const detected = detectFromValue(value);
    if (detected.country.code !== selectedCountry.code) setSelectedCountry(detected.country);
    if (detected.local !== localNumber) setLocalNumber(detected.local);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  // Fermer dropdown au clic extérieur
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
        setSearch('');
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Focus search quand dropdown s'ouvre
  useEffect(() => {
    if (open && searchRef.current) searchRef.current.focus();
  }, [open]);

  const handleLocalChange = (e) => {
    const raw = e.target.value.replace(/[^\d\s\-]/g, '');
    setLocalNumber(raw);
    onChange?.(`${selectedCountry.dial} ${raw}`.trim());
  };

  const handleSelectCountry = (country) => {
    setSelectedCountry(country);
    setOpen(false);
    setSearch('');
    onChange?.(`${country.dial} ${localNumber}`.trim());
  };

  const filtered = UNIQUE_COUNTRIES.filter(c =>
    !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.dial.includes(search)
  );

  const WEST_AFRICA_CODES = ['ML','SN','CI','BF','GN','NE','TG','BJ','MR','GW','GM','SL','LR','GH','NG'];
  const westAfrica = filtered.filter(c => WEST_AFRICA_CODES.includes(c.code));
  const others = filtered.filter(c => !WEST_AFRICA_CODES.includes(c.code));

  return (
    <div className={`relative flex ${className}`} ref={dropdownRef}>
      {/* Bouton sélecteur pays */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-r-0 border-gray-300 dark:border-gray-600 rounded-l-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors flex-shrink-0 min-w-[90px]"
      >
        <span className="text-lg leading-none">{selectedCountry.flag}</span>
        <span className="text-sm font-medium text-gray-700 dark:text-gray-200">{selectedCountry.dial}</span>
        <ChevronDown className={`w-3.5 h-3.5 text-gray-400 transition-transform flex-shrink-0 ${open ? 'rotate-180' : ''}`} />
      </button>

      {/* Input numéro */}
      <input
        type="tel"
        required={required}
        value={localNumber}
        onChange={handleLocalChange}
        placeholder={placeholder}
        className="input rounded-l-none flex-1 min-w-0"
      />

      {/* Dropdown */}
      {open && (
        <div className="absolute top-full left-0 mt-1 w-72 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl z-50 overflow-hidden">
          {/* Search */}
          <div className="p-2 border-b border-gray-100 dark:border-gray-700">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
              <input
                ref={searchRef}
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Rechercher un pays..."
                className="w-full pl-8 pr-3 py-1.5 text-sm bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-primary-500 text-gray-900 dark:text-white placeholder-gray-400"
              />
            </div>
          </div>

          <div className="max-h-56 overflow-y-auto">
            {/* Afrique de l'Ouest */}
            {westAfrica.length > 0 && (
              <>
                {!search && (
                  <div className="px-3 py-1.5 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider bg-gray-50 dark:bg-gray-700/50">
                    Afrique de l'Ouest
                  </div>
                )}
                {westAfrica.map(c => (
                  <CountryOption key={c.code} country={c} selected={selectedCountry.code === c.code} onSelect={handleSelectCountry} />
                ))}
              </>
            )}

            {/* Autres pays */}
            {others.length > 0 && (
              <>
                {!search && westAfrica.length > 0 && (
                  <div className="px-3 py-1.5 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider bg-gray-50 dark:bg-gray-700/50">
                    Autres pays
                  </div>
                )}
                {others.map(c => (
                  <CountryOption key={c.code} country={c} selected={selectedCountry.code === c.code} onSelect={handleSelectCountry} />
                ))}
              </>
            )}

            {filtered.length === 0 && (
              <div className="px-3 py-4 text-sm text-gray-400 text-center">Aucun résultat</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function CountryOption({ country, selected, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(country)}
      className={`w-full flex items-center gap-3 px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-left ${selected ? 'bg-primary-50 dark:bg-primary-900/20' : ''}`}
    >
      <span className="text-base leading-none w-6 text-center">{country.flag}</span>
      <span className="flex-1 text-gray-900 dark:text-white">{country.name}</span>
      <span className="text-gray-400 dark:text-gray-500 font-mono text-xs">{country.dial}</span>
      {selected && <span className="w-1.5 h-1.5 rounded-full bg-primary-500 flex-shrink-0" />}
    </button>
  );
}
