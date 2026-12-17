export type PieceShape = 'classic' | 'square' | 'wave' | 'hex';

export type PuzzleCategory =
  | 'Wszystkie'
  | 'Krajobrazy'
  | 'Zwierzęta'
  | 'Kwiaty'
  | 'Sztuka'
  | 'Architektura'
  | 'Kosmos i Fantazja'
  | 'Słodkości'
  | 'Pojazdy'
  | 'Moje puzzle';

export type ArtworkSceneType =
  | 'lotus'
  | 'tulips'
  | 'cupcakes'
  | 'lake-rocks'
  | 'comic-kart'
  | 'market-feast'
  | 'orchids'
  | 'rhino-meadow'
  | 'ancient-village'
  | 'city-plaza'
  | 'vintage-car'
  | 'autumn-lane'
  | 'sunset-town'
  | 'cozy-cafe'
  | 'river-boats'
  | 'two-cats'
  | 'white-kitties'
  | 'jungle-gorilla'
  | 'alpine-peak'
  | 'white-courtyard'
  | 'festival-parade'
  | 'gourmet-plates'
  | 'winter-treats'
  | 'retro-camper'
  | 'wild-horses'
  | 'desert-train'
  | 'sky-acrobats'
  | 'cosmic-nebula'
  | 'stained-glass'
  | 'coral-reef'
  | 'mandala-bloom';

export interface PuzzleItem {
  id: string;
  title: string;
  author: string;
  pieces: number;
  shape: PieceShape;
  category: PuzzleCategory;
  section: 'suggested' | 'featured' | 'custom';
  isHero?: boolean;
  avatarColor?: string;
  avatarInitials?: string;
  hasAvatarPhoto?: boolean;
  scene: ArtworkSceneType;
  seed: number;
  palette: [string, string, string, string, string];
  customDataUrl?: string;
  customText?: string;
  rotationEnabled?: boolean;
  createdAt?: number;
}

export type ThemeMode = 'light' | 'dark' | 'cream' | 'sky';
export type UiLang = 'pl' | 'en';
