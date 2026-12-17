interface CookieBannerProps {
  onAcceptAll: () => void;
  onOpenSettings: () => void;
}

export function CookieBanner({ onAcceptAll, onOpenSettings }: CookieBannerProps) {
  return (
    <div className="jp-cookie-layer" role="region" aria-label="Preferencje prywatności">
      <div className="jp-cookie-dialog" role="dialog" aria-labelledby="cookieBannerTitle">
        <div className="jp-cookie-body">
          <div id="cookieBannerTitle" className="jp-cookie-title">
            Odpowiedzialne wykorzystanie Twoich danych
          </div>
          <p className="jp-cookie-text">
            Wraz z{' '}
            <a
              href="#settings"
              className="jp-cookie-link"
              onClick={(e) => {
                e.preventDefault();
                onOpenSettings();
              }}
            >
              naszymi 1093 partnerami
            </a>{' '}
            przetwarzamy Twoje osobiste dane, np. adres IP, korzystając z takich technologii jak
            pliki cookie, do dopasowania treści i reklam, oferować funkcje społecznościowe i
            analizowania ruchu oraz aby analizować preferencje w celach technicznych z partnerem
            analitycznym.
          </p>
          <p className="jp-cookie-text">
            Dowiedz się więcej odnośnie tego, jak Twoje dane są przetwarzane oraz zmień własne
            preferencje w{' '}
            <a
              href="#details"
              className="jp-cookie-link"
              onClick={(e) => {
                e.preventDefault();
                onOpenSettings();
              }}
            >
              sekcji szczegółów
            </a>
            . W Deklaracji plików cookie naszej witryny możesz sprawdzić informacje o danych i
            połączyć je z danymi otrzymanymi od Ciebie lub wycofać swoją zgodę w dowolnej chwili.
          </p>
        </div>
        <div className="jp-cookie-buttons">
          <button type="button" className="jp-cookie-btn-allow" onClick={onAcceptAll}>
            Zezwól na wszystkie
          </button>
          <button type="button" className="jp-cookie-btn-custom" onClick={onOpenSettings}>
            Spersonalizuj ›
          </button>
        </div>
      </div>
    </div>
  );
}
