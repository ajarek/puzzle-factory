import { useState, useEffect, useMemo } from 'react';
import { DEFAULT_PUZZLES } from './data/puzzles';
import { PuzzleCategory, PuzzleItem, ThemeMode, UiLang } from './types';
import { UI_TEXT } from './utils/i18n';
import { Navbar, ActivePage } from './components/Navbar';
import { PuzzleCard } from './components/PuzzleCard';
import { Footer } from './components/Footer';
import { PuzzleBoard } from './components/PuzzleBoard';
import { PuzzleCreator } from './components/PuzzleCreator';
import { AuthModal, InfoModal } from './components/Modals';
import { CookieBanner } from './components/CookieBanner';

const STORAGE_CUSTOM = 'jp_custom_puzzles_v1';
const STORAGE_SOLVED = 'jp_solved_puzzles_v1';
const STORAGE_THEME = 'jp_theme_v1';
const STORAGE_USER = 'jp_user_v1';
const STORAGE_COOKIE = 'jp_cookie_consent_v1';

export function App() {
  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [activePuzzle, setActivePuzzle] = useState<PuzzleItem | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<PuzzleCategory>('Wszystkie');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandSuggested, setExpandSuggested] = useState<boolean>(false);
  const [expandFeatured, setExpandFeatured] = useState<boolean>(false);

  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(STORAGE_THEME) as ThemeMode | null;
    return saved || 'light';
  });
  const [lang, setLang] = useState<UiLang>('pl');
  const [userNickname, setUserNickname] = useState<string | null>(() =>
    localStorage.getItem(STORAGE_USER)
  );
  const [customPuzzles, setCustomPuzzles] = useState<PuzzleItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_CUSTOM);
      return raw ? (JSON.parse(raw) as PuzzleItem[]) : [];
    } catch {
      return [];
    }
  });
  const [solvedMap, setSolvedMap] = useState<Record<string, number>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SOLVED);
      return raw ? (JSON.parse(raw) as Record<string, number>) : {};
    } catch {
      return {};
    }
  });

  const [authModal, setAuthModal] = useState<'register' | 'login' | null>(null);
  const [infoModal, setInfoModal] = useState<
    'terms' | 'privacy' | 'settings' | 'help' | 'report' | null
  >(null);
  const [cookieAccepted, setCookieAccepted] = useState<boolean>(
    () => localStorage.getItem(STORAGE_COOKIE) === 'accepted'
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_THEME, theme);
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CUSTOM, JSON.stringify(customPuzzles));
    } catch {
      // Ignore quota errors on large custom uploads
    }
  }, [customPuzzles]);

  useEffect(() => {
    localStorage.setItem(STORAGE_SOLVED, JSON.stringify(solvedMap));
  }, [solvedMap]);

  const t = UI_TEXT[lang];
  const allPuzzles = useMemo(
    () => [...customPuzzles, ...DEFAULT_PUZZLES],
    [customPuzzles]
  );

  const isFiltered =
    selectedCategory !== 'Wszystkie' || searchQuery.trim().length > 0;

  const filteredPuzzles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allPuzzles.filter((p) => {
      const matchCat =
        selectedCategory === 'Wszystkie' ||
        (selectedCategory === 'Moje puzzle'
          ? p.section === 'custom'
          : p.category === selectedCategory);
      const matchQ =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.author.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [allPuzzles, selectedCategory, searchQuery]);

  const suggestedList = useMemo(() => {
    const base = DEFAULT_PUZZLES.filter((p) => p.section === 'suggested');
    if (expandSuggested) {
      return [...base, ...DEFAULT_PUZZLES.filter((p) => p.section === 'featured' && !p.isHero).slice(0, 6)];
    }
    return base;
  }, [expandSuggested]);

  const featuredList = useMemo(() => {
    const base = DEFAULT_PUZZLES.filter((p) => p.section === 'featured');
    if (expandFeatured) {
      return [...base, ...DEFAULT_PUZZLES.filter((p) => p.section === 'suggested')];
    }
    return base;
  }, [expandFeatured]);

  const handleOpenPuzzle = (puzzle: PuzzleItem) => {
    setActivePuzzle(puzzle);
    setActivePage('play');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreatePuzzle = (puzzle: PuzzleItem, playImmediately: boolean) => {
    setCustomPuzzles((prev) => [puzzle, ...prev]);
    if (playImmediately) {
      setActivePuzzle(puzzle);
      setActivePage('play');
    } else {
      setSelectedCategory('Wszystkie');
      setActivePage('home');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSolved = (puzzleId: string, seconds: number) => {
    setSolvedMap((prev) => {
      const best = prev[puzzleId];
      if (best !== undefined && best <= seconds) return prev;
      return { ...prev, [puzzleId]: seconds };
    });
  };

  return (
    <div className="jp-page-shell">
      <Navbar
        activePage={activePage}
        selectedCategory={selectedCategory}
        searchQuery={searchQuery}
        userNickname={userNickname}
        lang={lang}
        customCount={customPuzzles.length}
        onNavigateHome={() => {
          setSelectedCategory('Wszystkie');
          setSearchQuery('');
          setActivePage('home');
        }}
        onNavigateCreate={() => setActivePage('create')}
        onSelectCategory={(cat) => {
          setSelectedCategory(cat);
          setActivePage('home');
        }}
        onSearchChange={setSearchQuery}
        onOpenAuth={(mode) => setAuthModal(mode)}
        onLogout={() => {
          setUserNickname(null);
          localStorage.removeItem(STORAGE_USER);
        }}
      />

      <main className="jp-main">
        {activePage === 'play' && activePuzzle && (
          <PuzzleBoard
            puzzle={activePuzzle}
            onBack={() => setActivePage('home')}
            onSolved={handleSolved}
          />
        )}

        {activePage === 'create' && (
          <PuzzleCreator
            defaultAuthor={userNickname || 'Twórca'}
            onCancel={() => setActivePage('home')}
            onCreatePuzzle={handleCreatePuzzle}
          />
        )}

        {activePage === 'home' && isFiltered && (
          <section className="jp-section">
            <div className="jp-active-filter-bar">
              <div>
                <strong>
                  {selectedCategory !== 'Wszystkie' ? selectedCategory : 'Wyniki wyszukiwania'}
                </strong>
                {searchQuery.trim() && (
                  <span style={{ marginLeft: 8, color: 'var(--text-muted)' }}>
                    „{searchQuery.trim()}”
                  </span>
                )}
                <span style={{ marginLeft: 8, color: 'var(--text-muted)' }}>
                  ({filteredPuzzles.length})
                </span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {selectedCategory === 'Moje puzzle' && (
                  <button
                    type="button"
                    className="jp-btn-primary"
                    onClick={() => setActivePage('create')}
                  >
                    + {t.create}
                  </button>
                )}
                <button
                  type="button"
                  className="jp-btn-secondary"
                  onClick={() => {
                    setSelectedCategory('Wszystkie');
                    setSearchQuery('');
                  }}
                >
                  {t.clearSearch}
                </button>
              </div>
            </div>

            {filteredPuzzles.length === 0 ? (
              <div
                className="jp-workspace-card"
                style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)' }}
              >
                <p style={{ marginTop: 0 }}>{t.noResults}</p>
                <button
                  type="button"
                  className="jp-btn-primary"
                  onClick={() => setActivePage('create')}
                >
                  ✨ Stwórz własne puzzle
                </button>
              </div>
            ) : (
              <div className="jp-grid">
                {filteredPuzzles.map((p) => (
                  <PuzzleCard
                    key={p.id}
                    puzzle={{ ...p, isHero: false }}
                    isSolved={solvedMap[p.id] !== undefined}
                    onSelect={handleOpenPuzzle}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {activePage === 'home' && !isFiltered && (
          <>
            {customPuzzles.length > 0 && (
              <section className="jp-section">
                <div className="jp-section-header">
                  <h2 className="jp-section-title">{t.myPuzzles}</h2>
                  <button
                    type="button"
                    className="jp-btn-primary"
                    onClick={() => setActivePage('create')}
                  >
                    + {t.create}
                  </button>
                </div>
                <div className="jp-grid">
                  {customPuzzles.map((p) => (
                    <PuzzleCard
                      key={p.id}
                      puzzle={p}
                      isSolved={solvedMap[p.id] !== undefined}
                      onSelect={handleOpenPuzzle}
                    />
                  ))}
                </div>
              </section>
            )}

            <section className="jp-section">
              <div className="jp-section-header">
                <h2 className="jp-section-title">{t.suggested}</h2>
                <ul className="jp-more-list">
                  <li>
                    <button
                      type="button"
                      className="jp-btn-secondary"
                      onClick={() => setExpandSuggested((v) => !v)}
                    >
                      {expandSuggested ? t.showLess : `${t.seeMore} ›`}
                    </button>
                  </li>
                </ul>
              </div>
              <div className="jp-grid">
                {suggestedList.map((p) => (
                  <PuzzleCard
                    key={p.id}
                    puzzle={p}
                    isSolved={solvedMap[p.id] !== undefined}
                    onSelect={handleOpenPuzzle}
                  />
                ))}
              </div>
            </section>

            <section className="jp-section jp-section-gap-top">
              <div className="jp-section-header">
                <h2 className="jp-section-title">{t.featured}</h2>
                <ul className="jp-more-list">
                  <li>
                    <button
                      type="button"
                      className="jp-btn-secondary"
                      onClick={() => setExpandFeatured((v) => !v)}
                    >
                      {expandFeatured ? t.showLess : `${t.seeMore} ›`}
                    </button>
                  </li>
                </ul>
              </div>
              <div className="jp-grid-featured">
                {featuredList.map((p) => (
                  <PuzzleCard
                    key={p.id}
                    puzzle={p}
                    isSolved={solvedMap[p.id] !== undefined}
                    onSelect={handleOpenPuzzle}
                  />
                ))}
              </div>
            </section>
          </>
        )}
      </main>

      <Footer
        theme={theme}
        lang={lang}
        onChangeTheme={setTheme}
        onChangeLang={setLang}
        onOpenInfoModal={(topic) => setInfoModal(topic)}
      />

      {authModal && (
        <AuthModal
          mode={authModal}
          onClose={() => setAuthModal(null)}
          onSuccess={(nick) => {
            setUserNickname(nick);
            localStorage.setItem(STORAGE_USER, nick);
            setAuthModal(null);
          }}
        />
      )}

      {!cookieAccepted && activePage === 'home' && (
        <CookieBanner
          onAcceptAll={() => {
            setCookieAccepted(true);
            localStorage.setItem(STORAGE_COOKIE, 'accepted');
          }}
          onOpenSettings={() => {
            setCookieAccepted(true);
            localStorage.setItem(STORAGE_COOKIE, 'accepted');
            setInfoModal('settings');
          }}
        />
      )}

      {infoModal && (
        <InfoModal
          topic={infoModal}
          theme={theme}
          onChangeTheme={setTheme}
          onClearSaved={() => {
            setCustomPuzzles([]);
            setSolvedMap({});
            localStorage.removeItem(STORAGE_CUSTOM);
            localStorage.removeItem(STORAGE_SOLVED);
            setInfoModal(null);
          }}
          onClose={() => setInfoModal(null)}
        />
      )}
    </div>
  );
}
export default App;
