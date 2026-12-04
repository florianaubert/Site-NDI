export type RoomId =
  | 'tableaux'
  | 'messi'
  | 'yamal'
  | 'gta6'
  | 'pirates-triadou';

export type ExhibitProvenance =
  | 'Concours Lépine'
  | 'Savant un peu fou'
  | 'Collectif passionné'
  | 'Hasard heureux';

export interface ExhibitItem {
  id: string;
  year: string;
  title: string;
  provenance: ExhibitProvenance;
  summary: string;
  futureImpact: string;
  artifactCode: string;
}

export interface GuidedTourStep {
  stepNumber: number;
  title: string;
  narration: string;
  highlightYear: string;
}

export interface RoomDefinition {
  id: RoomId;
  shortLabel: string;
  wheelLabel: string;
  title: string;
  subtitle: string;
  eraSpan: string;
  wingName: string;
  accentColor: string;
  wheelColor: string;
  wheelTextColor: string;
  badgeIconSvg: string;
  curatorQuote: string;
  curatorName: string;
  introText: string;
  exhibits: ExhibitItem[];
  guidedTour: GuidedTourStep[];
  interactionTitle: string;
  interactionDescription: string;
}

export interface UserPreferences {
  soundEnabled: boolean;
  reducedMotion: boolean;
  highContrast: boolean;
}

export interface PirateTribute {
  id: string;
  author: string;
  promo: string;
  message: string;
  timestamp: string;
}

export interface MuseumState {
  currentRoute: { view: 'home' } | { view: 'room'; roomId: RoomId };
  visitedRooms: RoomId[];
  lastSpunRoom: RoomId | null;
  memoryStability: number;
  preferences: UserPreferences;
  pirateTributes: PirateTribute[];
  lanternsLit: number;
}
