import { useState, useRef, useEffect } from 'react';
import { PuzzleCategory, UiLang } from '../types';
import { UI_TEXT } from '../utils/i18n';
import { getLogoImgSrc, HamburgerSvg, SearchSvg } from './Icons';

export type ActivePage = 'home' | 'play' | 'create';

const CATEGORIES: PuzzleCategory[] = [
  'Wszystkie',
  'Moje puzzle',
  'Krajobrazy',
  'Zwierzęta',
  'Kwiaty',
  'Sztuka',
  'Architektura',
  'Kosmos i Fantazja',
  'Słodkości',
  'Pojazdy',
];

interface NavbarProps {
  activePage: ActivePage;
  selectedCategory: PuzzleCategory;
  searchQuery: string;
  userNickname: string | null;
  lang: UiLang;
  customCount: number;
  onNavigateHome: () => void;
  onNavigateCreate: () => void;
  onSelectCategory: (cat: PuzzleCategory) => void;
  onSearchChange: (q: string) => void;
  onOpenAuth: (mode: 'register' | 'login') => void;
  onLogout: () => void;
}

export function Navbar({
  activePage,
  selectedCategory,
  searchQuery,
  userNickname,
  lang,
  customCount,
  onNavigateHome,
  onNavigateCreate,
  onSelectCategory,
  onSearchChange,
  onOpenAuth,
  onLogout,
}: NavbarProps) {
  const t = UI_TEXT[lang];
  const [browseOpen, setBrowseOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const browseRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (browseRef.current && !browseRef.current.contains(e.target as Node)) {
        setBrowseOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header className="jp-header">
      <nav id="topBar" className="jp-nav-inner" aria-label="Nawigacja główna">
        <a
          href="#/"
          className="jp-logo-link"
          onClick={(e) => {
            e.preventDefault();
            setMobileMenuOpen(false);
            onNavigateHome();
          }}
          aria-label="Strona główna"
        >
          <img src={getLogoImgSrc()} alt="Puzzle" width={35} height={35} />
        </a>

        <button
          type="button"
          className="jp-hamburger"
          aria-label="Menu"
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((v) => !v)}
        >
          <HamburgerSvg />
        </button>

        <ul className="jp-nav-links">
          <li className="jp-nav-item">
            <button
              type="button"
              className={`jp-nav-btn ${activePage === 'home' && selectedCategory === 'Wszystkie' ? 'is-active' : ''}`}
              onClick={onNavigateHome}
            >
              {t.home}
            </button>
          </li>
          <li className="jp-nav-item" ref={browseRef}>
            <button
              type="button"
              className={`jp-nav-btn ${selectedCategory !== 'Wszystkie' ? 'is-active' : ''}`}
              onClick={() => setBrowseOpen((v) => !v)}
              aria-expanded={browseOpen}
            >
              {t.browse} <span style={{ fontSize: 11 }}>▾</span>
            </button>
            {browseOpen && (
              <div className="jp-dropdown-menu" role="menu">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    role="menuitem"
                    className={`jp-dropdown-item ${selectedCategory === cat ? 'is-selected' : ''}`}
                    onClick={() => {
                      onSelectCategory(cat);
                      setBrowseOpen(false);
                    }}
                  >
                    <span>{cat}</span>
                    {cat === 'Moje puzzle' && customCount > 0 && (
                      <span style={{ fontSize: 12, opacity: 0.75 }}>{customCount}</span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </li>
          <li className="jp-nav-item">
            <button
              type="button"
              className={`jp-nav-btn ${activePage === 'create' ? 'is-active' : ''}`}
              onClick={onNavigateCreate}
            >
              {t.create}
            </button>
          </li>
        </ul>

        <form
          className="jp-search-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (activePage !== 'home') onNavigateHome();
          }}
        >
          <input
            type="search"
            name="q"
            className="jp-search-input"
            placeholder={t.searchPlaceholder}
            value={searchQuery}
            onChange={(e) => {
              onSearchChange(e.target.value);
              if (activePage !== 'home') onNavigateHome();
            }}
            aria-label={t.searchPlaceholder}
          />
          <button type="submit" className="jp-search-submit" aria-label="Szukaj">
            <SearchSvg />
          </button>
        </form>

        <ul className="jp-auth-actions">
          {userNickname ? (
            <>
              <li>
                <button
                  type="button"
                  className="jp-btn-primary"
                  onClick={onNavigateCreate}
                >
                  + {t.create}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="jp-btn-secondary"
                  onClick={onLogout}
                  title="Kliknij, aby wylogować"
                >
                  {userNickname}
                </button>
              </li>
            </>
          ) : (
            <>
              <li>
                <button
                  type="button"
                  className="jp-btn-primary"
                  onClick={() => onOpenAuth('register')}
                >
                  {t.register}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="jp-btn-secondary"
                  onClick={() => onOpenAuth('login')}
                >
                  {t.login}
                </button>
              </li>
            </>
          )}
        </ul>
      </nav>

      {mobileMenuOpen && (
        <div className="jp-mobile-drawer">
          <button
            type="button"
            className={`jp-mobile-link ${activePage === 'home' ? 'is-active' : ''}`}
            onClick={() => {
              onNavigateHome();
              setMobileMenuOpen(false);
            }}
          >
            {t.home}
          </button>
          <button
            type="button"
            className={`jp-mobile-link ${activePage === 'create' ? 'is-active' : ''}`}
            onClick={() => {
              onNavigateCreate();
              setMobileMenuOpen(false);
            }}
          >
            {t.create}
          </button>
          <div className="jp-mobile-cats">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`jp-cat-pill ${selectedCategory === cat ? 'is-selected' : ''}`}
                onClick={() => {
                  onSelectCategory(cat);
                  setMobileMenuOpen(false);
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
