import { PieceShape } from '../types';

export function getLogoImgSrc(): string {
  return (
    "data:image/svg+xml," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><rect width="36" height="36" rx="5" fill="#17abe6"/><path d="M15 7.5a2.8 2.8 0 0 1 6 0v2h4.2a2 2 0 0 1 2 2v4.2h2a2.8 2.8 0 0 1 0 5.6h-2v4.2a2 2 0 0 1-2 2H21v-2a2.8 2.8 0 0 0-6 0v2h-4.2a2 2 0 0 1-2-2v-4.2h2a2.8 2.8 0 0 0 0-5.6h-2V11.5a2 2 0 0 1 2-2H15v-2z" fill="#ffffff"/></svg>`
    )
  );
}

export function getAvatarImgSrc(
  initials: string,
  bgColor?: string,
  hasPhoto?: boolean
): string {
  if (!hasPhoto) {
    return (
      "data:image/svg+xml," +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 34"><rect width="34" height="34" fill="#b8c0cc"/><circle cx="17" cy="12.5" r="5.8" fill="#e5e9f0"/><path d="M5 31c1.6-6.4 6.4-9.5 12-9.5s10.4 3.1 12 9.5z" fill="#e5e9f0"/></svg>`
      )
    );
  }
  const color = bgColor || '#17abe6';
  const safeInit = initials.replace(/[<>&"]/g, '');
  return (
    "data:image/svg+xml," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 34"><rect width="34" height="34" fill="${color}"/><text x="17" y="21.5" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="700" fill="#ffffff">${safeInit}</text></svg>`
    )
  );
}

export function getPieceShapeImgSrc(shape: PieceShape): string {
  let inner = '';
  if (shape === 'square') {
    inner = `<rect x="4" y="4" width="20" height="20" rx="2" fill="#ffffff"/>`;
  } else if (shape === 'hex') {
    inner = `<polygon points="14,2 25,8.5 25,19.5 14,26 3,19.5 3,8.5" fill="#ffffff"/>`;
  } else if (shape === 'wave') {
    inner = `<path d="M6 5c4 2 12-2 16 0 2 4-2 12 0 16-4 2-12-2-16 0-2-4 2-12 0-16z" fill="#ffffff"/>`;
  } else {
    inner = `<path d="M11 3.5a2.6 2.6 0 0 1 5.2 0v2h4a1.5 1.5 0 0 1 1.5 1.5v4h2a2.6 2.6 0 0 1 0 5.2h-2v4a1.5 1.5 0 0 1-1.5 1.5h-4v-2a2.6 2.6 0 0 0-5.2 0v2h-4A1.5 1.5 0 0 1 5.5 20.2v-4h2a2.6 2.6 0 0 0 0-5.2h-2V7A1.5 1.5 0 0 1 7 5.5h4v-2z" fill="#ffffff"/>`;
  }
  return (
    "data:image/svg+xml," +
    encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 28">${inner}</svg>`)
  );
}

export function BrandLogoSvg() {
  return (
    <svg viewBox="0 0 36 36" width="35" height="35" aria-hidden="true">
      <rect width="36" height="36" rx="5" fill="#17abe6" />
      <path
        d="M15 7.5a2.8 2.8 0 0 1 6 0v2h4.2a2 2 0 0 1 2 2v4.2h2a2.8 2.8 0 0 1 0 5.6h-2v4.2a2 2 0 0 1-2 2H21v-2a2.8 2.8 0 0 0-6 0v2h-4.2a2 2 0 0 1-2-2v-4.2h2a2.8 2.8 0 0 0 0-5.6h-2V11.5a2 2 0 0 1 2-2H15v-2z"
        fill="#ffffff"
      />
    </svg>
  );
}

export function PieceShapeSvg({
  shape,
  className,
}: {
  shape: PieceShape;
  className?: string;
}) {
  if (shape === 'square') {
    return (
      <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
        <rect x="4" y="4" width="20" height="20" rx="2" fill="#ffffff" />
      </svg>
    );
  }
  if (shape === 'hex') {
    return (
      <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
        <polygon points="14,2 25,8.5 25,19.5 14,26 3,19.5 3,8.5" fill="#ffffff" />
      </svg>
    );
  }
  if (shape === 'wave') {
    return (
      <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
        <path
          d="M6 5c4 2 12-2 16 0 2 4-2 12 0 16-4 2-12-2-16 0-2-4 2-12 0-16z"
          fill="#ffffff"
        />
      </svg>
    );
  }
  // classic interlocking puzzle piece
  return (
    <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
      <path
        d="M11 3.5a2.6 2.6 0 0 1 5.2 0v2h4a1.5 1.5 0 0 1 1.5 1.5v4h2a2.6 2.6 0 0 1 0 5.2h-2v4a1.5 1.5 0 0 1-1.5 1.5h-4v-2a2.6 2.6 0 0 0-5.2 0v2h-4A1.5 1.5 0 0 1 5.5 20.2v-4h2a2.6 2.6 0 0 0 0-5.2h-2V7A1.5 1.5 0 0 1 7 5.5h4v-2z"
        fill="#ffffff"
      />
    </svg>
  );
}

export function UserSilhouetteSvg() {
  return (
    <svg viewBox="0 0 32 32" width="100%" height="100%" aria-hidden="true">
      <rect width="32" height="32" fill="#b8c0cc" />
      <circle cx="16" cy="12" r="5.5" fill="#e5e9f0" />
      <path d="M5 29c1.5-6 6-9 11-9s9.5 3 11 9z" fill="#e5e9f0" />
    </svg>
  );
}

export function HamburgerSvg() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
      <rect x="3" y="5" width="18" height="2.6" rx="1" />
      <rect x="3" y="10.7" width="18" height="2.6" rx="1" />
      <rect x="3" y="16.4" width="18" height="2.6" rx="1" />
    </svg>
  );
}

export function SearchSvg() {
  return (
    <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="8.5" cy="8.5" r="5.5" />
      <path d="M13 13l4.2 4.2" strokeLinecap="round" />
    </svg>
  );
}

export function GlobeSvg() {
  return (
    <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <circle cx="10" cy="10" r="8" />
      <ellipse cx="10" cy="10" rx="3.5" ry="8" />
      <path d="M2.5 10h15M3.5 6h13M3.5 14h13" />
    </svg>
  );
}
