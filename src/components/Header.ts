import { ROOM_ORDER, ROOMS } from '../data/rooms';
import type { RoomId, UserPreferences } from '../types/museum';

export interface HeaderOptions {
  container: HTMLElement;
  visitedRooms: RoomId[];
  memoryStability: number;
  preferences: UserPreferences;
  isHome: boolean;
  onGoHome: () => void;
  onNavigateRoom: (roomId: RoomId) => void;
  onTogglePreference: (key: keyof UserPreferences) => void;
  onResetProgress: () => void;
}

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

export function renderHeader(options: HeaderOptions): void {
  const {
    container,
    visitedRooms,
    memoryStability,
    preferences,
    isHome,
  } = options;

  container.innerHTML = `
    <header class="site-header">
      <div class="site-header__inner">
        <button
          type="button"
          class="brand-btn"
          aria-label="Chronomusée 2046 — Retour à l'accueil et à la roulette"
        >
          <span class="brand-btn__emblem" aria-hidden="true">◈</span>
          <span class="brand-btn__text">
            <strong>Chronomusée 2046</strong>
            <small>20e Nuit de l’Info • 2006–2046</small>
          </span>
        </button>

        <div class="memory-meter" aria-label="Stabilité de la mémoire du futur">
          <div class="memory-meter__label">
            <span>Mémoire de 2046</span>
            <strong>${memoryStability}% (${visitedRooms.length}/${ROOM_ORDER.length})</strong>
          </div>
          <div
            class="memory-meter__track"
            role="progressbar"
            aria-valuenow="${memoryStability}"
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <div class="memory-meter__fill" style="width: ${memoryStability}%"></div>
          </div>
        </div>

        <div class="header-actions">
          ${
            !isHome
              ? `<button type="button" class="btn btn--ghost btn--sm header-home-btn">
                  ◎ Roulette
                </button>`
              : ''
          }

          <details class="a11y-popover">
            <summary class="btn btn--ghost btn--sm">
              Accessibilité & Plan
            </summary>
            <div class="a11y-popover__panel">
              <div class="a11y-group">
                <p class="a11y-group__title">Confort & Accessibilité</p>
                <button type="button" class="a11y-toggle" data-pref="soundEnabled" aria-pressed="${preferences.soundEnabled}">
                  <span>Effets sonores</span>
                  <strong>${preferences.soundEnabled ? 'Activés' : 'Coupés'}</strong>
                </button>
                <button type="button" class="a11y-toggle" data-pref="reducedMotion" aria-pressed="${preferences.reducedMotion}">
                  <span>Mouvement réduit</span>
                  <strong>${preferences.reducedMotion ? 'Activé' : 'Désactivé'}</strong>
                </button>
                <button type="button" class="a11y-toggle" data-pref="highContrast" aria-pressed="${preferences.highContrast}">
                  <span>Contraste renforcé</span>
                  <strong>${preferences.highContrast ? 'Activé' : 'Désactivé'}</strong>
                </button>
              </div>

              <div class="a11y-group">
                <p class="a11y-group__title">Plan direct (Lecteur d’écran / Clavier)</p>
                <ul class="a11y-room-links">
                  ${ROOM_ORDER.map((id) => {
                    const r = ROOMS[id];
                    const done = visitedRooms.includes(id);
                    return `
                      <li>
                        <button type="button" class="a11y-room-btn" data-room-id="${id}">
                          <span>${escapeHtml(r.shortLabel)}</span>
                          <span>${done ? '✓' : '→'}</span>
                        </button>
                      </li>`;
                  }).join('')}
                </ul>
              </div>

              <div class="a11y-group">
                <button type="button" class="btn btn--ghost btn--sm reset-progress-btn">
                  Réinitialiser la visite
                </button>
              </div>
            </div>
          </details>
        </div>
      </div>
    </header>
  `;

  container
    .querySelector('.brand-btn')
    ?.addEventListener('click', options.onGoHome);
  container
    .querySelector('.header-home-btn')
    ?.addEventListener('click', options.onGoHome);

  container
    .querySelectorAll<HTMLButtonElement>('[data-pref]')
    .forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.pref as keyof UserPreferences | undefined;
        if (key) options.onTogglePreference(key);
      });
    });

  container
    .querySelectorAll<HTMLButtonElement>('.a11y-room-btn')
    .forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.roomId as RoomId | undefined;
        if (id) {
          const details = container.querySelector('.a11y-popover');
          details?.removeAttribute('open');
          options.onNavigateRoom(id);
        }
      });
    });

  container
    .querySelector('.reset-progress-btn')
    ?.addEventListener('click', options.onResetProgress);
}
