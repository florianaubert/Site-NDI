import { ROOM_ORDER, ROOMS } from '../data/rooms';
import type { PirateTribute, RoomId } from '../types/museum';
import { mountRoomInteraction } from './RoomInteractions';

export interface RoomViewOptions {
  container: HTMLElement;
  roomId: RoomId;
  visitedRooms: RoomId[];
  reducedMotion: boolean;
  pirateTributes: PirateTribute[];
  lanternsLit: number;
  onBackHome: () => void;
  onNavigateRoom: (roomId: RoomId) => void;
  onAddPirateTribute: (
    tribute: Omit<PirateTribute, 'id' | 'timestamp'>
  ) => PirateTribute;
  onLightLantern: () => number;
}

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

export function renderRoomView(options: RoomViewOptions): () => void {
  const { container, roomId } = options;
  const room = ROOMS[roomId];
  let tourIndex = 0;

  const currentIdx = ROOM_ORDER.indexOf(roomId);
  const nextRoomId = ROOM_ORDER[(currentIdx + 1) % ROOM_ORDER.length];
  const nextRoom = ROOMS[nextRoomId];

  container.innerHTML = `
    <article class="room-view" style="--room-accent: ${room.accentColor}">
      <nav class="room-breadcrumb" aria-label="Fil d'Ariane">
        <button type="button" class="btn btn--ghost btn--sm back-home-btn">
          ← Retour à la Roulette (Accueil)
        </button>
        <span class="room-breadcrumb__sep" aria-hidden="true">/</span>
        <span>${escapeHtml(room.wingName)}</span>
        <span class="room-breadcrumb__sep" aria-hidden="true">/</span>
        <strong>${escapeHtml(room.shortLabel)}</strong>
      </nav>

      <header class="room-hero">
        <div class="room-hero__badge-row">
          <span class="room-icon-box room-icon-box--lg" style="color:${room.accentColor}">${room.badgeIconSvg}</span>
          <div>
            <div class="room-hero__eyebrow">${escapeHtml(room.wingName)} • ${escapeHtml(room.eraSpan)}</div>
            <h1 class="room-hero__title">${escapeHtml(room.title)}</h1>
            <p class="room-hero__subtitle">${escapeHtml(room.subtitle)}</p>
          </div>
        </div>

        <p class="room-hero__intro">${escapeHtml(room.introText)}</p>

        <blockquote class="curator-quote">
          <p>${escapeHtml(room.curatorQuote)}</p>
          <footer>— ${escapeHtml(room.curatorName)}</footer>
        </blockquote>
      </header>

      <section class="guided-tour-box" aria-labelledby="tour-heading">
        <div class="guided-tour-box__head">
          <div>
            <span class="tour-eyebrow">Visite guidée de la salle</span>
            <h2 id="tour-heading">Parcours de l’Archiviste 2046</h2>
          </div>
          <div class="tour-steps-indicator" aria-label="Étapes de la visite guidée">
            ${room.guidedTour
              .map(
                (step, i) => `
              <button
                type="button"
                class="tour-dot ${i === 0 ? 'is-active' : ''}"
                data-tour-step="${i}"
                aria-label="Étape ${step.stepNumber} : ${escapeHtml(step.title)}"
              >${step.stepNumber}</button>`
              )
              .join('')}
          </div>
        </div>

        <div class="tour-card" aria-live="polite">
          <div class="tour-card__year">Repère ${escapeHtml(room.guidedTour[0].highlightYear)}</div>
          <h3 class="tour-card__title">${escapeHtml(room.guidedTour[0].title)}</h3>
          <p class="tour-card__narration">${escapeHtml(room.guidedTour[0].narration)}</p>
        </div>

        <div class="tour-controls">
          <button type="button" class="btn btn--ghost btn--sm tour-prev-btn" disabled>
            ← Étape précédente
          </button>
          <button type="button" class="btn btn--ghost btn--sm tour-next-btn">
            Étape suivante →
          </button>
        </div>
      </section>

      <section class="exhibits-section" aria-labelledby="exhibits-heading">
        <div class="section-head">
          <h2 id="exhibits-heading">Collections & Réussites Exposées (2006–2046)</h2>
          <p>Chaque artefact documente une invention, une aventure collective ou un hasard heureux.</p>
        </div>

        <div class="exhibits-grid">
          ${room.exhibits
            .map(
              (item) => `
            <article class="exhibit-card">
              <div class="exhibit-card__top">
                <span class="exhibit-year">${escapeHtml(item.year)}</span>
                <span class="exhibit-provenance">${escapeHtml(item.provenance)}</span>
              </div>
              <h3 class="exhibit-card__title">${escapeHtml(item.title)}</h3>
              <p class="exhibit-card__summary">${escapeHtml(item.summary)}</p>
              <div class="exhibit-card__impact">
                <strong>Héritage 2046 :</strong> ${escapeHtml(item.futureImpact)}
              </div>
              <div class="exhibit-card__code">${escapeHtml(item.artifactCode)}</div>
            </article>`
            )
            .join('')}
        </div>
      </section>

      <section class="room-lab-section" aria-labelledby="lab-heading">
        <div class="section-head">
          <h2 id="lab-heading">${escapeHtml(room.interactionTitle)}</h2>
          <p>${escapeHtml(room.interactionDescription)}</p>
        </div>
        <div class="room-interaction-mount"></div>
      </section>

      <footer class="room-footer-nav">
        <button type="button" class="btn btn--primary back-home-footer-btn">
          ◎ Retourner à la Roulette des Salles
        </button>
        <button type="button" class="btn btn--ghost next-room-btn">
          Salle suivante (${escapeHtml(nextRoom.shortLabel)}) →
        </button>
      </footer>
    </article>
  `;

  const updateTourUI = () => {
    const step = room.guidedTour[tourIndex];
    const yearEl = container.querySelector('.tour-card__year') as HTMLElement;
    const titleEl = container.querySelector('.tour-card__title') as HTMLElement;
    const narrationEl = container.querySelector(
      '.tour-card__narration'
    ) as HTMLElement;
    const prevBtn = container.querySelector('.tour-prev-btn') as HTMLButtonElement;
    const nextBtn = container.querySelector('.tour-next-btn') as HTMLButtonElement;

    yearEl.textContent = `Repère ${step.highlightYear}`;
    titleEl.textContent = step.title;
    narrationEl.textContent = step.narration;

    prevBtn.disabled = tourIndex === 0;
    nextBtn.disabled = tourIndex === room.guidedTour.length - 1;

    container
      .querySelectorAll<HTMLButtonElement>('[data-tour-step]')
      .forEach((dot, i) => {
        dot.classList.toggle('is-active', i === tourIndex);
      });
  };

  container
    .querySelectorAll<HTMLButtonElement>('[data-tour-step]')
    .forEach((dot) => {
      dot.addEventListener('click', () => {
        tourIndex = Number(dot.dataset.tourStep);
        updateTourUI();
      });
    });

  container.querySelector('.tour-prev-btn')?.addEventListener('click', () => {
    if (tourIndex > 0) {
      tourIndex -= 1;
      updateTourUI();
    }
  });

  container.querySelector('.tour-next-btn')?.addEventListener('click', () => {
    if (tourIndex < room.guidedTour.length - 1) {
      tourIndex += 1;
      updateTourUI();
    }
  });

  container
    .querySelector('.back-home-btn')
    ?.addEventListener('click', options.onBackHome);
  container
    .querySelector('.back-home-footer-btn')
    ?.addEventListener('click', options.onBackHome);
  container
    .querySelector('.next-room-btn')
    ?.addEventListener('click', () => options.onNavigateRoom(nextRoomId));

  const mountTarget = container.querySelector(
    '.room-interaction-mount'
  ) as HTMLElement;

  const cleanupInteraction = mountRoomInteraction({
    roomId,
    container: mountTarget,
    reducedMotion: options.reducedMotion,
    pirateTributes: options.pirateTributes,
    lanternsLit: options.lanternsLit,
    onAddPirateTribute: options.onAddPirateTribute,
    onLightLantern: options.onLightLantern,
  });

  return cleanupInteraction;
}
