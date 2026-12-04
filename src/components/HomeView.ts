import { ROOM_ORDER, ROOMS } from '../data/rooms';
import type { RoomId } from '../types/museum';
import { RouletteWheel } from './RouletteWheel';

export interface HomeViewOptions {
  container: HTMLElement;
  visitedRooms: RoomId[];
  lastSpunRoom: RoomId | null;
  memoryStability: number;
  reducedMotion: boolean;
  onEnterRoom: (roomId: RoomId) => void;
  onResultChosen: (roomId: RoomId) => void;
}

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

export function renderHomeView(options: HomeViewOptions): {
  destroy: () => void;
  update: (visitedRooms: RoomId[], reducedMotion: boolean) => void;
} {
  const { container } = options;
  const allVisited = options.visitedRooms.length === ROOM_ORDER.length;

  container.innerHTML = `
    <div class="home-view">
      <section class="hero-banner" aria-labelledby="hero-title">
        <div class="hero-banner__eyebrow">
          <span>Nuit de l’Info 2026 • 20e Édition</span>
          <span class="dot-sep" aria-hidden="true">•</span>
          <span>Retour de 2046</span>
        </div>
        <h1 id="hero-title" class="hero-banner__title">
          Le Chronomusée des Réussites de l’Humanité
        </h1>
        <p class="hero-banner__lead">
          En tapant n’importe quoi dans le prompt d’une obscure IA, vous avez entrevu l’an <strong>2046</strong>.
          Avant que vos souvenirs du futur ne s’effacent, faites tourner la <strong>roulette temporelle</strong>
          pour ouvrir les cinq salles du musée et transmettre ces merveilles aux Nuitudiants d’aujourd’hui.
        </p>

        ${
          allVisited
            ? `
          <div class="guardian-certificate" role="status">
            <span class="guardian-certificate__badge">★ MÉMOIRE DE 2046 STABILISÉE À 100 %</span>
            <p>
              Bravo ! Vous avez exploré les 5 salles du Chronomusée. L’avenir entrevu pour 2046 est désormais préservé pour les générations futures.
            </p>
          </div>`
            : ''
        }
      </section>

      <div class="roulette-mount"></div>

      <section class="museum-wings-section" aria-labelledby="wings-heading">
        <div class="section-head">
          <h2 id="wings-heading">Les 5 Salles du Musée (2006–2046)</h2>
          <p>
            Tournez la roulette ci-dessus pour accéder aux salles. Les salles déjà découvertes restent librement accessibles pour vos révisions.
          </p>
        </div>

        <div class="wings-grid">
          ${ROOM_ORDER.map((id) => {
            const room = ROOMS[id];
            const visited = options.visitedRooms.includes(id);
            const isSelected = options.lastSpunRoom === id;
            const canDirectEnter = visited || isSelected;
            return `
              <article
                class="wing-card ${visited ? 'is-visited' : ''} ${
              canDirectEnter ? 'is-unlocked' : 'is-locked'
            }"
                style="--room-accent: ${room.accentColor}"
              >
                <div class="wing-card__head">
                  <span class="room-icon-box" style="color:${room.accentColor}">${
              room.badgeIconSvg
            }</span>
                  <span class="wing-card__era">${escapeHtml(room.eraSpan)}</span>
                </div>
                <h3 class="wing-card__title">${escapeHtml(room.title)}</h3>
                <p class="wing-card__subtitle">${escapeHtml(room.subtitle)}</p>
                <div class="wing-card__footer">
                  <span class="wing-status">
                    ${
                      visited
                        ? '✓ Souvenir stabilisé'
                        : isSelected
                          ? '◎ Tirée à la roulette'
                          : '🔒 À tirer à la roulette'
                    }
                  </span>
                  ${
                    canDirectEnter
                      ? `<button type="button" class="btn btn--ghost btn--sm direct-enter-btn" data-room-id="${id}">
                          Visiter →
                        </button>`
                      : `<button type="button" class="btn btn--ghost btn--sm spin-prompt-btn">
                          Lancer la roulette ↑
                        </button>`
                  }
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </section>
    </div>
  `;

  const rouletteMount = container.querySelector('.roulette-mount') as HTMLElement;
  const wheel = new RouletteWheel({
    container: rouletteMount,
    visitedRooms: options.visitedRooms,
    initialSelectedRoom: options.lastSpunRoom,
    reducedMotion: options.reducedMotion,
    onEnterRoom: options.onEnterRoom,
    onResultChosen: options.onResultChosen,
  });

  container
    .querySelectorAll<HTMLButtonElement>('.direct-enter-btn')
    .forEach((btn) => {
      btn.addEventListener('click', () => {
        const roomId = btn.dataset.roomId as RoomId | undefined;
        if (roomId) options.onEnterRoom(roomId);
      });
    });

  container
    .querySelectorAll<HTMLButtonElement>('.spin-prompt-btn')
    .forEach((btn) => {
      btn.addEventListener('click', () => {
        rouletteMount.scrollIntoView({
          behavior: options.reducedMotion ? 'auto' : 'smooth',
          block: 'center',
        });
        setTimeout(
          () => {
            wheel.spinRandom();
          },
          options.reducedMotion ? 0 : 280
        );
      });
    });

  return {
    destroy: () => wheel.destroy(),
    update: (visitedRooms: RoomId[], reducedMotion: boolean) => {
      wheel.updateState(visitedRooms, reducedMotion);
    },
  };
}
