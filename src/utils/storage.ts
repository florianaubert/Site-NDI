import { INITIAL_PIRATE_TRIBUTES, ROOM_ORDER } from '../data/rooms';
import type { PirateTribute, RoomId, UserPreferences } from '../types/museum';

const STORAGE_KEYS = {
  visited: 'chronomusee_2046_visited',
  preferences: 'chronomusee_2046_prefs',
  tributes: 'chronomusee_2046_triadou_tributes',
  lanterns: 'chronomusee_2046_triadou_lanterns',
} as const;

function isRoomId(value: unknown): value is RoomId {
  return typeof value === 'string' && ROOM_ORDER.includes(value as RoomId);
}

export function loadVisitedRooms(): RoomId[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.visited);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(new Set(parsed.filter(isRoomId)));
  } catch {
    return [];
  }
}

export function saveVisitedRooms(rooms: RoomId[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.visited, JSON.stringify(rooms));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadPreferences(): UserPreferences {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const defaults: UserPreferences = {
    soundEnabled: true,
    reducedMotion: prefersReduced,
    highContrast: false,
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEYS.preferences);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean'
          ? parsed.soundEnabled
          : defaults.soundEnabled,
      reducedMotion:
        typeof parsed.reducedMotion === 'boolean'
          ? parsed.reducedMotion
          : defaults.reducedMotion,
      highContrast:
        typeof parsed.highContrast === 'boolean'
          ? parsed.highContrast
          : defaults.highContrast,
    };
  } catch {
    return defaults;
  }
}

export function savePreferences(prefs: UserPreferences): void {
  try {
    localStorage.setItem(STORAGE_KEYS.preferences, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadPirateTributes(): PirateTribute[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.tributes);
    if (!raw) return [...INITIAL_PIRATE_TRIBUTES];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return [...INITIAL_PIRATE_TRIBUTES];
    }
    return parsed as PirateTribute[];
  } catch {
    return [...INITIAL_PIRATE_TRIBUTES];
  }
}

export function savePirateTributes(tributes: PirateTribute[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.tributes, JSON.stringify(tributes));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadLanternsLit(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.lanterns);
    const parsed = raw ? Number.parseInt(raw, 10) : 42;
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 42;
  } catch {
    return 42;
  }
}

export function saveLanternsLit(count: number): void {
  try {
    localStorage.setItem(STORAGE_KEYS.lanterns, String(count));
  } catch {
    // Ignore storage quota errors
  }
}

export function computeMemoryStability(visitedCount: number): number {
  const base = 24; // Souvenirs en train de s'effacer au début
  const perRoom = Math.floor((100 - base) / ROOM_ORDER.length);
  if (visitedCount >= ROOM_ORDER.length) return 100;
  return Math.min(100, base + visitedCount * perRoom);
}
