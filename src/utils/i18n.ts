import { UiLang } from '../types';

export const UI_TEXT: Record<
  UiLang,
  {
    home: string;
    browse: string;
    create: string;
    searchPlaceholder: string;
    register: string;
    login: string;
    suggested: string;
    featured: string;
    myPuzzles: string;
    seeMore: string;
    showLess: string;
    pieces: string;
    terms: string;
    privacy: string;
    settings: string;
    theme: string;
    help: string;
    report: string;
    noResults: string;
    clearSearch: string;
  }
> = {
  pl: {
    home: 'Strona główna',
    browse: 'Przeglądaj',
    create: 'Stwórz',
    searchPlaceholder: 'Szukaj...',
    register: 'Załóż konto',
    login: 'Zaloguj się',
    suggested: 'Sugerowane puzzle',
    featured: 'Polecane puzzle',
    myPuzzles: 'Twoje utworzone puzzle',
    seeMore: 'Zobacz więcej',
    showLess: 'Pokaż mniej',
    pieces: 'elementów',
    terms: 'Warunki usługi',
    privacy: 'Privacy',
    settings: 'Ustawienia',
    theme: 'Motyw',
    help: 'Pomoc',
    report: 'Zgłoś nadużycie',
    noResults: 'Nie znaleziono puzzli pasujących do wyszukiwania.',
    clearSearch: 'Wyczyść filtr',
  },
  en: {
    home: 'Home',
    browse: 'Explore',
    create: 'Create',
    searchPlaceholder: 'Search...',
    register: 'Sign Up',
    login: 'Sign In',
    suggested: 'Suggested Puzzles',
    featured: 'Featured Puzzles',
    myPuzzles: 'Your Created Puzzles',
    seeMore: 'See more',
    showLess: 'Show less',
    pieces: 'pieces',
    terms: 'Terms of Service',
    privacy: 'Privacy',
    settings: 'Settings',
    theme: 'Theme',
    help: 'Help',
    report: 'Report abuse',
    noResults: 'No puzzles match your search.',
    clearSearch: 'Clear filter',
  },
};
