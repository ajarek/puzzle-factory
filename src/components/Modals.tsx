import { useState } from 'react';
import { ThemeMode } from '../types';

interface AuthModalProps {
  mode: 'register' | 'login';
  onClose: () => void;
  onSuccess: (nickname: string) => void;
}

export function AuthModal({ mode, onClose, onSuccess }: AuthModalProps) {
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = nickname.trim() || 'Układacz';
    onSuccess(clean);
  };

  return (
    <div className="jp-modal-backdrop" onClick={onClose}>
      <div className="jp-modal" onClick={(e) => e.stopPropagation()}>
        <div className="jp-modal-header">
          <h3 className="jp-modal-title">
            {mode === 'register' ? 'Załóż darmowe konto' : 'Zaloguj się'}
          </h3>
          <button type="button" className="jp-close-x" onClick={onClose} aria-label="Zamknij">
            ×
          </button>
        </div>
        <form onSubmit={submit}>
          <div className="jp-field">
            <label htmlFor="authNick">Nazwa użytkownika</label>
            <input
              id="authNick"
              type="text"
              className="jp-input"
              placeholder="np. KasiaPuzzle"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              maxLength={18}
              required
              autoFocus
            />
          </div>
          <div className="jp-field">
            <label htmlFor="authPass">Hasło</label>
            <input
              id="authPass"
              type="password"
              className="jp-input"
              placeholder="••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 0 }}>
            Profil zapisuje się lokalnie w Twojej przeglądarce i podpisuje tworzone puzzle Twoim nickiem.
          </p>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button type="button" className="jp-btn-secondary" onClick={onClose}>
              Anuluj
            </button>
            <button type="submit" className="jp-btn-primary">
              {mode === 'register' ? 'Załóż konto' : 'Zaloguj się'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface InfoModalProps {
  topic: 'terms' | 'privacy' | 'settings' | 'help' | 'report';
  theme: ThemeMode;
  onChangeTheme: (t: ThemeMode) => void;
  onClearSaved: () => void;
  onClose: () => void;
}

export function InfoModal({
  topic,
  theme,
  onChangeTheme,
  onClearSaved,
  onClose,
}: InfoModalProps) {
  const titles: Record<InfoModalProps['topic'], string> = {
    terms: 'Warunki usługi',
    privacy: 'Polityka prywatności',
    settings: 'Ustawienia aplikacji',
    help: 'Pomoc i wskazówki',
    report: 'Zgłoś nadużycie',
  };

  return (
    <div className="jp-modal-backdrop" onClick={onClose}>
      <div className="jp-modal" onClick={(e) => e.stopPropagation()}>
        <div className="jp-modal-header">
          <h3 className="jp-modal-title">{titles[topic]}</h3>
          <button type="button" className="jp-close-x" onClick={onClose} aria-label="Zamknij">
            ×
          </button>
        </div>

        {topic === 'help' && (
          <div style={{ fontSize: 14, lineHeight: 1.55 }}>
            <p>
              <strong>Układanie puzzli:</strong> Kliknij dowolny obrazek, aby otworzyć planszę.
              Przeciągaj elementy myszką lub palcem — sąsiednie kawałki łączą się automatycznie!
            </p>
            <p>
              <strong>Tworzenie własnych puzzli:</strong> Wybierz <em>Stwórz</em> na górnym pasku,
              aby wygenerować własną grafikę, narysować obrazek pędzlem lub wgrać zdjęcie z dysku.
            </p>
          </div>
        )}

        {topic === 'settings' && (
          <div>
            <div className="jp-field">
              <label>Motyw kolorystyczny</label>
              <select
                className="jp-input"
                value={theme}
                onChange={(e) => onChangeTheme(e.target.value as ThemeMode)}
              >
                <option value="light">Jasny (Domyślny)</option>
                <option value="dark">Ciemny (Nocny)</option>
                <option value="cream">Kremowy (Ciepły)</option>
                <option value="sky">Błękitny</option>
              </select>
            </div>
            <button type="button" className="jp-btn-secondary" onClick={onClearSaved}>
              Wyczyść zapisane puzzle i wyniki
            </button>
          </div>
        )}

        {(topic === 'terms' || topic === 'privacy') && (
          <p style={{ fontSize: 14, lineHeight: 1.55 }}>
            Wszystkie tworzone układanki, wgrane zdjęcia oraz postępy układania są przechowywane
            wyłącznie lokalnie w pamięci Twojej przeglądarki (localStorage), bez wysyłania danych na
            zewnętrzne serwery.
          </p>
        )}

        {topic === 'report' && (
          <p style={{ fontSize: 14, lineHeight: 1.55 }}>
            Jeśli chcesz usunąć własną utworzoną układankę z lokalnej galerii, przejdź do
            Ustawień i wyczyść zapisane dane.
          </p>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 18 }}>
          <button type="button" className="jp-btn-primary" onClick={onClose}>
            Zamknij
          </button>
        </div>
      </div>
    </div>
  );
}
