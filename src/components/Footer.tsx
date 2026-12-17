import { useState, useRef, useEffect } from 'react';
import { ThemeMode, UiLang } from '../types';
import { UI_TEXT } from '../utils/i18n';
import { GlobeSvg } from './Icons';

interface FooterProps {
  theme: ThemeMode;
  lang: UiLang;
  onChangeTheme: (theme: ThemeMode) => void;
  onChangeLang: (lang: UiLang) => void;
  onOpenInfoModal: (topic: 'terms' | 'privacy' | 'settings' | 'help' | 'report') => void;
}

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'id', label: 'Bahasa Indonesia' },
  { code: 'cs', label: 'čeština' },
  { code: 'de', label: 'Deutsch' },
  { code: 'es', label: 'español' },
  { code: 'fr', label: 'français' },
  { code: 'hu', label: 'magyar' },
  { code: 'it', label: 'italiano' },
  { code: 'nl', label: 'Nederlands' },
  { code: 'pl', label: 'polski' },
  { code: 'pt-BR', label: 'português (Brasil)' },
  { code: 'pt-PT', label: 'português (Portugal)' },
  { code: 'sr-Latn', label: 'srpski (latinica)' },
  { code: 'sv', label: 'svenska' },
  { code: 'tr', label: 'Türkçe' },
  { code: 'bg', label: 'български' },
  { code: 'ru', label: 'русский' },
  { code: 'sr', label: 'српски' },
  { code: 'ar', label: 'العربية' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'zh-Hans', label: '中文 (简体)' },
  { code: 'zh-Hant', label: '中文 (繁體)' },
  { code: 'ja', label: '日本語' },
];

export function Footer({
  theme,
  lang,
  onChangeTheme,
  onChangeLang,
  onOpenInfoModal,
}: FooterProps) {
  const t = UI_TEXT[lang];
  const [openMenu, setOpenMenu] = useState<'theme' | 'privacy' | 'help' | null>(null);
  const footerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (footerRef.current && !footerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  return (
    <footer className="jp-footer" ref={footerRef}>
      <div className="jp-footer-inner">
        <ul className="jp-footer-links">
          <li className="jp-footer-item">
            <button
              type="button"
              className="jp-footer-link"
              onClick={() => onOpenInfoModal('help')}
              title="Społeczność"
            >
              <span
                style={{
                  display: 'inline-flex',
                  width: 15,
                  height: 15,
                  borderRadius: '50%',
                  background: '#9ca3af',
                  color: '#fff',
                  fontSize: 10,
                  fontWeight: 700,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                f
              </span>
              FB
            </button>
          </li>
          <li className="jp-footer-item">
            <button
              type="button"
              className="jp-footer-link"
              onClick={() => onOpenInfoModal('terms')}
            >
              {t.terms}
            </button>
          </li>
          <li className="jp-footer-item">
            <button
              type="button"
              className="jp-footer-link"
              onClick={() => setOpenMenu((m) => (m === 'privacy' ? null : 'privacy'))}
            >
              {t.privacy} ▾
            </button>
            {openMenu === 'privacy' && (
              <div className="jp-dropup-menu">
                <button
                  type="button"
                  className="jp-dropdown-item"
                  onClick={() => {
                    setOpenMenu(null);
                    onOpenInfoModal('privacy');
                  }}
                >
                  Polityka prywatności
                </button>
                <button
                  type="button"
                  className="jp-dropdown-item"
                  onClick={() => {
                    setOpenMenu(null);
                    onOpenInfoModal('settings');
                  }}
                >
                  Pamięć lokalna
                </button>
              </div>
            )}
          </li>
          <li className="jp-footer-item">
            <button
              type="button"
              className="jp-footer-link"
              onClick={() => onOpenInfoModal('settings')}
            >
              {t.settings}
            </button>
          </li>
          <li className="jp-footer-item">
            <button
              type="button"
              className="jp-footer-link"
              onClick={() => setOpenMenu((m) => (m === 'theme' ? null : 'theme'))}
            >
              ⚙ {t.theme} ▾
            </button>
            {openMenu === 'theme' && (
              <div className="jp-dropup-menu">
                {(
                  [
                    ['light', 'Jasny (Domyślny)'],
                    ['dark', 'Ciemny (Nocny)'],
                    ['cream', 'Kremowy (Ciepły)'],
                    ['sky', 'Błękitny'],
                  ] as [ThemeMode, string][]
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    className={`jp-dropdown-item ${theme === mode ? 'is-selected' : ''}`}
                    onClick={() => {
                      onChangeTheme(mode);
                      setOpenMenu(null);
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </li>
          <li className="jp-footer-item">
            <button
              type="button"
              className="jp-footer-link"
              onClick={() => setOpenMenu((m) => (m === 'help' ? null : 'help'))}
            >
              {t.help} ▾
            </button>
            {openMenu === 'help' && (
              <div className="jp-dropup-menu">
                <button
                  type="button"
                  className="jp-dropdown-item"
                  onClick={() => {
                    setOpenMenu(null);
                    onOpenInfoModal('help');
                  }}
                >
                  Jak układać puzzle?
                </button>
                <button
                  type="button"
                  className="jp-dropdown-item"
                  onClick={() => {
                    setOpenMenu(null);
                    onOpenInfoModal('help');
                  }}
                >
                  Tworzenie własnych puzzli
                </button>
              </div>
            )}
          </li>
          <li className="jp-footer-item">
            <button
              type="button"
              className="jp-footer-link"
              onClick={() => onOpenInfoModal('report')}
            >
              {t.report}
            </button>
          </li>
        </ul>

        <form className="jp-footer-lang" onSubmit={(e) => e.preventDefault()}>
          <GlobeSvg />
          <select
            name="uilang"
            aria-label="Wybierz język"
            className="jp-lang-select"
            value={lang === 'en' ? 'en' : 'pl'}
            onChange={(e) => onChangeLang(e.target.value === 'en' ? 'en' : 'pl')}
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
        </form>
      </div>
    </footer>
  );
}
