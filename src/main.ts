import { renderHeader } from './components/Header';
import { renderHomeView } from './components/HomeView';
import { renderRoomView } from './components/RoomView';
import { ROOM_ORDER, ROOMS } from './data/rooms';
import './styles/main.css';
import type {
  MuseumState,
  PirateTribute,
  RoomId,
  UserPreferences,
} from './types/museum';
import { soundManager } from './utils/audio';
import {
  computeMemoryStability,
  loadLanternsLit,
  loadPirateTributes,
  loadPreferences,
  loadVisitedRooms,
  saveLanternsLit,
  savePirateTributes,
  savePreferences,
  saveVisitedRooms,
} from './utils/storage';

function parseHashRoute(): MuseumState['currentRoute'] {
  const hash = window.location.hash;
  const match = hash.match(/^#\/salle\/([a-z0-9-]+)$/);
  if (match) {
    const candidate = match[1] as RoomId;
    if (ROOM_ORDER.includes(candidate)) {
      return { view: 'room', roomId: candidate };
    }
  }
  return { view: 'home' };
}

class ChronomuseumApp {
  private root: HTMLElement;
  private headerSlot!: HTMLElement;
  private mainSlot!: HTMLElement;
  private footerSlot!: HTMLElement;

  private state: MuseumState;
  private cleanupActiveView: (() => void) | null = null;
  private updateHomeView:
    | ((visitedRooms: RoomId[], reducedMotion: boolean) => void)
    | null = null;

  constructor(root: HTMLElement) {
    this.root = root;
    const visited = loadVisitedRooms();
    const prefs = loadPreferences();

    this.state = {
      currentRoute: parseHashRoute(),
      visitedRooms: visited,
      lastSpunRoom: null,
      memoryStability: computeMemoryStability(visited.length),
      preferences: prefs,
      pirateTributes: loadPirateTributes(),
      lanternsLit: loadLanternsLit(),
    };

    if (this.state.currentRoute.view === 'room') {
      this.markRoomVisited(this.state.currentRoute.roomId);
    }

    this.applyPreferences();
    this.buildShell();
    this.renderAll();

    window.addEventListener('hashchange', () => {
      const nextRoute = parseHashRoute();
      this.state.currentRoute = nextRoute;
      if (nextRoute.view === 'room') {
        this.markRoomVisited(nextRoute.roomId);
      }
      this.renderAll();
      window.scrollTo({ top: 0, behavior: 'auto' });
    });
  }

  private buildShell(): void {
    this.root.innerHTML = `
      <div class="app-shell">
        <div class="header-slot"></div>
        <main id="main-content" class="main-content" tabindex="-1"></main>
        <footer class="site-footer">
          <p><strong>Chronomusée 2046</strong> — Musée des Réussites de l’Humanité (2006–2046)</p>
          <p>Créé pour la 20e édition de la Nuit de l’Info • Accessible à toutes et tous</p>
        </footer>
      </div>
    `;
    this.headerSlot = this.root.querySelector('.header-slot') as HTMLElement;
    this.mainSlot = this.root.querySelector('#main-content') as HTMLElement;
    this.footerSlot = this.root.querySelector('.site-footer') as HTMLElement;
    void this.footerSlot;
  }

  private applyPreferences(): void {
    const { soundEnabled, reducedMotion, highContrast } = this.state.preferences;
    soundManager.setEnabled(soundEnabled);
    document.documentElement.classList.toggle('reduced-motion', reducedMotion);
    document.documentElement.classList.toggle(
      'theme-high-contrast',
      highContrast
    );
  }

  private markRoomVisited(roomId: RoomId): void {
    if (!this.state.visitedRooms.includes(roomId)) {
      this.state.visitedRooms = [...this.state.visitedRooms, roomId];
      saveVisitedRooms(this.state.visitedRooms);
    }
    this.state.memoryStability = computeMemoryStability(
      this.state.visitedRooms.length
    );
  }

  private navigateHome = (): void => {
    if (window.location.hash !== '#/' && window.location.hash !== '') {
      window.location.hash = '#/';
    } else {
      this.state.currentRoute = { view: 'home' };
      this.renderAll();
    }
  };

  private navigateRoom = (roomId: RoomId): void => {
    this.markRoomVisited(roomId);
    const targetHash = `#/salle/${roomId}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    } else {
      this.state.currentRoute = { view: 'room', roomId };
      this.renderAll();
    }
  };

  private handleTogglePreference = (key: keyof UserPreferences): void => {
    this.state.preferences = {
      ...this.state.preferences,
      [key]: !this.state.preferences[key],
    };
    savePreferences(this.state.preferences);
    this.applyPreferences();
    this.renderHeaderOnly();
    if (this.updateHomeView) {
      this.updateHomeView(
        this.state.visitedRooms,
        this.state.preferences.reducedMotion
      );
    }
  };

  private handleResetProgress = (): void => {
    this.state.visitedRooms = [];
    this.state.lastSpunRoom = null;
    this.state.memoryStability = computeMemoryStability(0);
    saveVisitedRooms([]);
    this.navigateHome();
  };

  private handleAddPirateTribute = (
    input: Omit<PirateTribute, 'id' | 'timestamp'>
  ): PirateTribute => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
      now.getDate()
    )} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

    const entry: PirateTribute = {
      id: `user-${Date.now()}`,
      author: input.author,
      promo: input.promo,
      message: input.message,
      timestamp,
    };
    this.state.pirateTributes = [entry, ...this.state.pirateTributes];
    savePirateTributes(this.state.pirateTributes);
    return entry;
  };

  private handleLightLantern = (): number => {
    this.state.lanternsLit += 1;
    saveLanternsLit(this.state.lanternsLit);
    return this.state.lanternsLit;
  };

  private renderHeaderOnly(): void {
    renderHeader({
      container: this.headerSlot,
      visitedRooms: this.state.visitedRooms,
      memoryStability: this.state.memoryStability,
      preferences: this.state.preferences,
      isHome: this.state.currentRoute.view === 'home',
      onGoHome: this.navigateHome,
      onNavigateRoom: this.navigateRoom,
      onTogglePreference: this.handleTogglePreference,
      onResetProgress: this.handleResetProgress,
    });
  }

  private renderAll(): void {
    this.renderHeaderOnly();

    if (this.cleanupActiveView) {
      this.cleanupActiveView();
      this.cleanupActiveView = null;
    }
    this.updateHomeView = null;

    if (this.state.currentRoute.view === 'home') {
      document.title = 'Chronomusée 2046 — Accueil & Roulette des Salles';
      const homeHandle = renderHomeView({
        container: this.mainSlot,
        visitedRooms: this.state.visitedRooms,
        lastSpunRoom: this.state.lastSpunRoom,
        memoryStability: this.state.memoryStability,
        reducedMotion: this.state.preferences.reducedMotion,
        onEnterRoom: this.navigateRoom,
        onResultChosen: (roomId) => {
          this.state.lastSpunRoom = roomId;
        },
      });
      this.cleanupActiveView = homeHandle.destroy;
      this.updateHomeView = homeHandle.update;
    } else {
      const { roomId } = this.state.currentRoute;
      document.title = `${ROOMS[roomId].title} — Chronomusée 2046`;
      this.cleanupActiveView = renderRoomView({
        container: this.mainSlot,
        roomId,
        visitedRooms: this.state.visitedRooms,
        reducedMotion: this.state.preferences.reducedMotion,
        pirateTributes: this.state.pirateTributes,
        lanternsLit: this.state.lanternsLit,
        onBackHome: this.navigateHome,
        onNavigateRoom: this.navigateRoom,
        onAddPirateTribute: this.handleAddPirateTribute,
        onLightLantern: this.handleLightLantern,
      });
    }
  }
}

const appRoot = document.getElementById('app');
if (appRoot) {
  new ChronomuseumApp(appRoot);
}
