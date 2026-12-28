import { useState, useRef, useEffect } from 'react';
import {
  ChevronDown,
  Phone,
  LogIn,
  Menu,
  X,
  Smartphone,
  Eye,
  Languages,
  ArrowRight,
  Type,
  Contrast,
} from 'lucide-react';
import { NAV_MENUS } from '../data/insuranceData';

interface NavbarProps {
  onOpenLogin: () => void;
  onJumpToQuote: () => void;
  language: 'EN' | 'HI';
  onToggleLanguage: () => void;
}

export function Navbar({ onOpenLogin, onJumpToQuote, language, onToggleLanguage }: NavbarProps) {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [a11yOpen, setA11yOpen] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('a11y-large-text', largeText);
  }, [largeText]);

  useEffect(() => {
    document.documentElement.classList.toggle('a11y-high-contrast', highContrast);
  }, [highContrast]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
        setA11yOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setA11yOpen(false);
        setMobileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const menuKeys = Object.keys(NAV_MENUS);

  return (
    <header ref={navRef} className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur border-b border-gray-200">
      {/* Top utility strip */}
      <div className="bg-[#f5f5f5] border-b border-gray-200 text-xs text-[#444444]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
          <div className="hidden md:flex items-center gap-4">
            <a href="#transparency" className="hover:text-[#1a1a1a] transition-colors">
              Grievance Redressal
            </a>
            <span className="text-gray-300" aria-hidden="true">|</span>
            <a href="#transparency" className="hover:text-[#1a1a1a] transition-colors">
              Investor Relations
            </a>
            <span className="text-gray-300" aria-hidden="true">|</span>
            <a href="#posp" className="hover:text-[#1a1a1a] transition-colors">
              Become an Agent/POSP
            </a>
          </div>
          <div className="flex items-center gap-4 ml-auto">
            <a href="#app" className="inline-flex items-center gap-1.5 hover:text-[#1a1a1a] transition-colors">
              <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
              <span>QuickCover App</span>
            </a>
            <div className="relative">
              <button
                type="button"
                onClick={() => setA11yOpen((v) => !v)}
                aria-expanded={a11yOpen}
                className="inline-flex items-center gap-1 hover:text-[#1a1a1a] cursor-pointer transition-colors"
              >
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Accessibility</span>
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              {a11yOpen && (
                <div className="absolute right-0 top-full mt-2 w-60 rounded-xl bg-white shadow-xl border border-gray-200 p-3 z-50 space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                    Display Preferences
                  </p>
                  <button
                    type="button"
                    onClick={() => setLargeText((v) => !v)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium cursor-pointer border transition-colors ${
                      largeText
                        ? 'bg-[#fffbe5] border-[#ffbb00] text-[#1a1a1a]'
                        : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Type className="w-3.5 h-3.5" aria-hidden="true" />
                      Larger Text
                    </span>
                    <span>{largeText ? 'ON' : 'OFF'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setHighContrast((v) => !v)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium cursor-pointer border transition-colors ${
                      highContrast
                        ? 'bg-[#fffbe5] border-[#ffbb00] text-[#1a1a1a]'
                        : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Contrast className="w-3.5 h-3.5" aria-hidden="true" />
                      Higher Contrast
                    </span>
                    <span>{highContrast ? 'ON' : 'OFF'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main navigation bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          {/* Original brand mark inspired by bold amber/charcoal minimalism */}
          <a
            href="#quote"
            className="flex items-center gap-2 group shrink-0"
            aria-label="QuickCover Insurance Home"
          >
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#ffbb00] text-[#1a1a1a] font-extrabold text-lg shadow-sm group-hover:bg-[#e5a800] transition-colors">
              Q
            </span>
            <span className="font-display font-extrabold text-xl tracking-tight text-[#1a1a1a]">
              quick<span className="text-[#b47b00]">cover</span>
            </span>
          </a>

          {/* Desktop mega-menus */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary">
            {menuKeys.map((key) => {
              const isOpen = openMenu === key;
              return (
                <div key={key} className="relative">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenMenu(isOpen ? null : key)}
                    className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
                      isOpen
                        ? 'bg-[#fffbe5] text-[#1a1a1a]'
                        : 'text-[#202124] hover:bg-gray-100'
                    }`}
                  >
                    {key}
                    <ChevronDown
                      className={`w-4 h-4 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>

                  {isOpen && (
                    <div className="absolute left-0 top-full mt-2 w-80 rounded-2xl bg-white shadow-2xl border border-gray-200 p-3 z-50">
                      <div className="px-3 py-2 mb-1 border-b border-gray-100">
                        <p className="text-sm font-bold text-[#1a1a1a]">{key} Products &amp; Services</p>
                        <p className="text-xs text-gray-500">Simple &amp; transparent policies built for clarity.</p>
                      </div>
                      <ul className="space-y-0.5">
                        {NAV_MENUS[key].map((item) => (
                          <li key={item.label}>
                            <a
                              href={item.href}
                              onClick={() => setOpenMenu(null)}
                              className="flex items-start justify-between gap-2 px-3 py-2.5 rounded-xl hover:bg-[#fffbe5] transition-colors group"
                            >
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-semibold text-[#1a1a1a] group-hover:text-[#b47b00]">
                                    {item.label}
                                  </span>
                                  {item.tag && (
                                    <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-[#ffbb00] text-[#1a1a1a]">
                                      {item.tag}
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
                              </div>
                              <ArrowRight
                                className="w-4 h-4 text-gray-300 group-hover:text-[#b47b00] mt-1 shrink-0"
                                aria-hidden="true"
                              />
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label="Toggle language"
            className="hidden sm:inline-flex items-center gap-1.5 h-10 px-3 rounded-full border border-gray-200 text-xs font-semibold text-[#202124] hover:bg-gray-50 cursor-pointer transition-colors"
          >
            <Languages className="w-4 h-4 text-gray-600" aria-hidden="true" />
            {language}
          </button>

          <button
            type="button"
            onClick={onOpenLogin}
            className="inline-flex items-center gap-1.5 h-10 px-4 sm:px-5 rounded-full bg-[#ffbb00] hover:bg-[#e5a800] text-[#1a1a1a] text-sm font-bold shadow-xs cursor-pointer transition-colors"
          >
            <LogIn className="w-4 h-4" aria-hidden="true" />
            <span>Login</span>
          </button>

          <a
            href="#claims"
            aria-label="24/7 Helpline & Claims Support"
            title="Helpline: 1800-000-0000 (Demo)"
            className="hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-full border border-gray-200 text-[#1a1a1a] hover:bg-[#fffbe5] hover:border-[#ffbb00] transition-colors"
          >
            <Phone className="w-4 h-4" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 text-[#1a1a1a] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-gray-200 bg-white px-4 py-4 space-y-3 max-h-[80vh] overflow-y-auto">
          {menuKeys.map((key) => (
            <div key={key} className="border-b border-gray-100 pb-3 last:border-b-0">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">{key}</p>
              <div className="grid grid-cols-1 gap-1">
                {NAV_MENUS[key].map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium text-[#1a1a1a] hover:bg-[#fffbe5]"
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="w-4 h-4 text-gray-400" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          ))}
          <div className="pt-2 flex gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onJumpToQuote();
              }}
              className="flex-1 h-11 rounded-xl bg-[#ffbb00] text-[#1a1a1a] font-bold text-sm cursor-pointer"
            >
              Get Instant Quote
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
