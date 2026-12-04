import { ROOM_ORDER, ROOMS } from '../data/rooms';
import type { RoomId } from '../types/museum';
import { soundManager } from '../utils/audio';

export interface RouletteWheelOptions {
  container: HTMLElement;
  visitedRooms: RoomId[];
  initialSelectedRoom: RoomId | null;
  reducedMotion: boolean;
  onEnterRoom: (roomId: RoomId) => void;
  onResultChosen: (roomId: RoomId) => void;
}

const TAU = Math.PI * 2;
const POINTER_ANGLE = -Math.PI / 2;
const PEG_COUNT = 20; // 20 éditions de la Nuit de l'Info (2006–2026)

function normalizeAngle(angle: number): number {
  return ((angle % TAU) + TAU) % TAU;
}

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

export class RouletteWheel {
  private container: HTMLElement;
  private canvas!: HTMLCanvasElement;
  private ctx!: CanvasRenderingContext2D;
  private spinBtn!: HTMLButtonElement;
  private skipVisitedCheckbox!: HTMLInputElement;
  private liveRegion!: HTMLElement;
  private resultSlot!: HTMLElement;

  private visitedRooms: RoomId[];
  private selectedRoom: RoomId | null;
  private reducedMotion: boolean;
  private onEnterRoom: (roomId: RoomId) => void;
  private onResultChosen: (roomId: RoomId) => void;

  private rotation = 0.35; // Angle initial esthétique
  private pointerKick = 0; // Déflexion visuelle du cliquet
  private lastPegBucket = -1;
  private isSpinning = false;
  private rafId: number | null = null;
  private resizeObserver: ResizeObserver | null = null;

  // État pour le lancer à la souris / tactile (drag & flick)
  private isDragging = false;
  private dragStartPointerAngle = 0;
  private dragLastAngle = 0;
  private angularVelocity = 0;
  private lastMoveTime = 0;

  constructor(options: RouletteWheelOptions) {
    this.container = options.container;
    this.visitedRooms = [...options.visitedRooms];
    this.selectedRoom = options.initialSelectedRoom;
    this.reducedMotion = options.reducedMotion;
    this.onEnterRoom = options.onEnterRoom;
    this.onResultChosen = options.onResultChosen;

    this.renderShell();
    this.bindEvents();
    this.resizeCanvas();
    this.draw();
    this.renderResultPanel();
  }

  public updateState(visitedRooms: RoomId[], reducedMotion: boolean): void {
    this.visitedRooms = [...visitedRooms];
    this.reducedMotion = reducedMotion;
    this.draw();
    this.renderResultPanel();
  }

  public destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.resizeObserver?.disconnect();
  }

  private renderShell(): void {
    this.container.innerHTML = `
      <section class="roulette-stage" aria-labelledby="roulette-heading">
        <div class="roulette-stage__wheel-col">
          <div class="roulette-header-inline">
            <h2 id="roulette-heading" class="section-heading">
              La Roulette des Salles du Futur
            </h2>
            <p class="roulette-hint">
              Cliquez sur <strong>Tourner la roulette</strong> ou faites-la glisser à la main pour découvrir votre prochaine salle.
            </p>
          </div>

          <div class="wheel-frame">
            <canvas
              class="wheel-canvas"
              width="480"
              height="480"
              role="img"
              aria-label="Roulette interactive contenant 5 salles : Tableaux, Messi, Yamal, GTA6, et La reconnaissance des pirates du triadou."
            ></canvas>
            <button
              type="button"
              class="wheel-center-btn"
              aria-label="Tourner la roulette des salles"
              title="Lancer la roulette"
            >
              <span>TOURNER</span>
            </button>
          </div>

          <div class="wheel-controls">
            <button type="button" class="btn btn--primary btn--lg spin-action-btn">
              <span class="btn-icon" aria-hidden="true">◎</span>
              Tourner la roulette
            </button>

            <label class="toggle-chip">
              <input type="checkbox" class="skip-visited-input" />
              <span>Prioriser les salles non visitées</span>
            </label>
          </div>

          <div class="sr-only" aria-live="polite" aria-atomic="true"></div>
        </div>

        <div class="roulette-stage__result-col">
          <div class="roulette-result-slot"></div>
        </div>
      </section>
    `;

    this.canvas = this.container.querySelector('.wheel-canvas') as HTMLCanvasElement;
    const context = this.canvas.getContext('2d');
    if (!context) {
      throw new Error('Impossible d’initialiser le contexte 2D de la roulette.');
    }
    this.ctx = context;

    this.spinBtn = this.container.querySelector('.spin-action-btn') as HTMLButtonElement;
    this.skipVisitedCheckbox = this.container.querySelector(
      '.skip-visited-input'
    ) as HTMLInputElement;
    this.liveRegion = this.container.querySelector(
      '[aria-live="polite"]'
    ) as HTMLElement;
    this.resultSlot = this.container.querySelector(
      '.roulette-result-slot'
    ) as HTMLElement;
  }

  private bindEvents(): void {
    const centerBtn = this.container.querySelector(
      '.wheel-center-btn'
    ) as HTMLButtonElement;

    this.spinBtn.addEventListener('click', () => this.spinRandom());
    centerBtn.addEventListener('click', () => this.spinRandom());

    // Drag & flick sur le canvas
    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.isSpinning || this.reducedMotion) return;
      this.isDragging = true;
      this.canvas.setPointerCapture(e.pointerId);
      this.dragStartPointerAngle = this.getPointerAngle(e);
      this.dragLastAngle = this.rotation;
      this.angularVelocity = 0;
      this.lastMoveTime = performance.now();
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.isDragging) return;
      const now = performance.now();
      const angle = this.getPointerAngle(e);
      let delta = angle - this.dragStartPointerAngle;
      if (delta > Math.PI) delta -= TAU;
      if (delta < -Math.PI) delta += TAU;

      const dt = Math.max(8, now - this.lastMoveTime);
      this.rotation += delta;
      this.angularVelocity = ((this.rotation - this.dragLastAngle) / dt) * 16.67;

      this.dragStartPointerAngle = angle;
      this.dragLastAngle = this.rotation;
      this.lastMoveTime = now;

      this.checkPegCrossing(Math.abs(this.angularVelocity));
      this.draw();
    });

    const endDrag = () => {
      if (!this.isDragging) return;
      this.isDragging = false;
      if (Math.abs(this.angularVelocity) > 0.045) {
        this.spinWithPhysics(this.angularVelocity);
      } else {
        // S'il n'y a pas assez d'élan, un simple clic/tap ne bloque rien
        const landed = this.getRoomAtRotation(this.rotation);
        this.selectedRoom = landed;
        this.renderResultPanel();
      }
    };

    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);

    this.resizeObserver = new ResizeObserver(() => {
      this.resizeCanvas();
      this.draw();
    });
    this.resizeObserver.observe(this.canvas);
  }

  private getPointerAngle(e: PointerEvent): number {
    const rect = this.canvas.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return Math.atan2(e.clientY - cy, e.clientX - cx);
  }

  private resizeCanvas(): void {
    const rect = this.canvas.getBoundingClientRect();
    const cssSize = Math.max(260, Math.min(500, rect.width || 440));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(cssSize * dpr);
    this.canvas.height = Math.round(cssSize * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private getRoomAtRotation(rot: number): RoomId {
    const sliceAngle = TAU / ROOM_ORDER.length;
    const relative = normalizeAngle(POINTER_ANGLE - rot);
    const index = Math.floor(relative / sliceAngle) % ROOM_ORDER.length;
    return ROOM_ORDER[index];
  }

  private pickTargetRoom(): RoomId {
    const unvisited = ROOM_ORDER.filter(
      (id) => !this.visitedRooms.includes(id)
    );
    const pool =
      this.skipVisitedCheckbox.checked && unvisited.length > 0
        ? unvisited
        : ROOM_ORDER;
    const idx = Math.floor(Math.random() * pool.length);
    return pool[idx];
  }

  public spinRandom(): void {
    if (this.isSpinning) return;

    const targetRoom = this.pickTargetRoom();
    const targetIndex = ROOM_ORDER.indexOf(targetRoom);
    const sliceAngle = TAU / ROOM_ORDER.length;

    // Évite les bordures exactes (entre 18% et 82% de la part)
    const interiorFraction = 0.18 + Math.random() * 0.64;
    const desiredRelative = (targetIndex + interiorFraction) * sliceAngle;
    const desiredNormalizedRot = normalizeAngle(POINTER_ANGLE - desiredRelative);

    if (this.reducedMotion) {
      this.rotation = desiredNormalizedRot;
      this.pointerKick = 0;
      this.finishSpin(targetRoom);
      return;
    }

    const currentNorm = normalizeAngle(this.rotation);
    let deltaToTarget = desiredNormalizedRot - currentNorm;
    if (deltaToTarget <= 0) deltaToTarget += TAU;

    const extraTurns = (5 + Math.floor(Math.random() * 3)) * TAU;
    const startRotation = this.rotation;
    const totalDelta = extraTurns + deltaToTarget;
    const duration = 3900 + Math.random() * 700;
    const startTime = performance.now();

    this.setSpinningState(true);
    this.lastPegBucket = this.getPegBucket(this.rotation);

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Ease out quintic très naturel pour une roue lestée
      const eased = 1 - Math.pow(1 - t, 4.2);
      const prevRotation = this.rotation;
      this.rotation = startRotation + totalDelta * eased;

      const instantSpeed = Math.abs(this.rotation - prevRotation);
      this.checkPegCrossing(instantSpeed);
      this.pointerKick *= 0.84;

      this.draw();

      if (t < 1) {
        this.rafId = requestAnimationFrame(animate);
      } else {
        this.pointerKick = 0;
        this.draw();
        this.finishSpin(targetRoom);
      }
    };

    this.rafId = requestAnimationFrame(animate);
  }

  private spinWithPhysics(initialVelocity: number): void {
    this.setSpinningState(true);
    let velocity = Math.max(-0.65, Math.min(0.65, initialVelocity));
    this.lastPegBucket = this.getPegBucket(this.rotation);

    const step = () => {
      this.rotation += velocity;
      velocity *= 0.978; // Friction douce
      this.checkPegCrossing(Math.abs(velocity));
      this.pointerKick *= 0.84;
      this.draw();

      if (Math.abs(velocity) > 0.0022) {
        this.rafId = requestAnimationFrame(step);
      } else {
        this.pointerKick = 0;
        this.draw();
        const landed = this.getRoomAtRotation(this.rotation);
        this.finishSpin(landed);
      }
    };

    this.rafId = requestAnimationFrame(step);
  }

  private getPegBucket(rot: number): number {
    const pegSpacing = TAU / PEG_COUNT;
    return Math.floor(normalizeAngle(POINTER_ANGLE - rot) / pegSpacing);
  }

  private checkPegCrossing(speed: number): void {
    const bucket = this.getPegBucket(this.rotation);
    if (bucket !== this.lastPegBucket) {
      this.lastPegBucket = bucket;
      this.pointerKick = Math.min(0.45, 0.14 + speed * 0.9);
      soundManager.playPegTick(Math.min(1, speed * 2.5));
    }
  }

  private setSpinningState(spinning: boolean): void {
    this.isSpinning = spinning;
    this.spinBtn.disabled = spinning;
    const centerBtn = this.container.querySelector(
      '.wheel-center-btn'
    ) as HTMLButtonElement | null;
    if (centerBtn) {
      centerBtn.disabled = spinning;
    }
    this.canvas.classList.toggle('is-spinning', spinning);
    if (spinning) {
      this.renderResultPanel();
    }
  }

  private finishSpin(roomId: RoomId): void {
    this.setSpinningState(false);
    this.selectedRoom = roomId;
    soundManager.playVictoryChime();
    this.onResultChosen(roomId);
    this.draw();
    this.renderResultPanel();

    const room = ROOMS[roomId];
    this.liveRegion.textContent = `La roulette s'est arrêtée sur la salle ${room.title}. Vous pouvez maintenant entrer dans cette salle.`;
  }

  private draw(): void {
    const ctx = this.ctx;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = this.canvas.width / dpr;
    const cx = size / 2;
    const cy = size / 2;
    const outerRadius = size * 0.455;
    const wheelRadius = size * 0.42;
    const sliceAngle = TAU / ROOM_ORDER.length;

    ctx.clearRect(0, 0, size, size);

    // Halo d'ambiance sous la roue
    const halo = ctx.createRadialGradient(
      cx,
      cy,
      wheelRadius * 0.3,
      cx,
      cy,
      outerRadius * 1.12
    );
    halo.addColorStop(0, 'rgba(233, 185, 73, 0.16)');
    halo.addColorStop(0.7, 'rgba(56, 189, 248, 0.08)');
    halo.addColorStop(1, 'rgba(8, 12, 23, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, outerRadius * 1.12, 0, TAU);
    ctx.fill();

    // Couronne extérieure en laiton
    const rimGrad = ctx.createLinearGradient(
      cx - outerRadius,
      cy - outerRadius,
      cx + outerRadius,
      cy + outerRadius
    );
    rimGrad.addColorStop(0, '#f6d365');
    rimGrad.addColorStop(0.5, '#b7791f');
    rimGrad.addColorStop(1, '#f3c65f');
    ctx.fillStyle = rimGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, outerRadius, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Secteurs des 5 salles
    ROOM_ORDER.forEach((roomId, idx) => {
      const room = ROOMS[roomId];
      const start = this.rotation + idx * sliceAngle;
      const end = start + sliceAngle;
      const mid = start + sliceAngle / 2;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, wheelRadius, start, end);
      ctx.closePath();

      const sectorGrad = ctx.createRadialGradient(
        cx,
        cy,
        wheelRadius * 0.18,
        cx,
        cy,
        wheelRadius
      );
      sectorGrad.addColorStop(0, '#111827');
      sectorGrad.addColorStop(0.35, room.wheelColor);
      sectorGrad.addColorStop(1, room.wheelColor);
      ctx.fillStyle = sectorGrad;
      ctx.fill();

      // Bordure dorée entre secteurs
      ctx.strokeStyle = 'rgba(246, 211, 101, 0.72)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Halo si salle actuellement sélectionnée
      if (!this.isSpinning && this.selectedRoom === roomId) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.fill();
      }

      // Texte orienté radialement
      ctx.translate(cx, cy);
      ctx.rotate(mid);

      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = room.wheelTextColor;
      const fontSize = Math.max(11, Math.round(size * 0.033));
      ctx.font = `700 ${fontSize}px system-ui, -apple-system, sans-serif`;

      const label = room.wheelLabel;
      const textRadius = wheelRadius * 0.86;
      if (label.length > 14) {
        // Coupe propre sur deux lignes pour "Pirates du Triadou"
        ctx.font = `700 ${Math.max(10, fontSize - 1.5)}px system-ui, -apple-system, sans-serif`;
        ctx.fillText('Pirates du', textRadius, -fontSize * 0.55);
        ctx.fillText('Triadou', textRadius, fontSize * 0.55);
      } else {
        ctx.fillText(label, textRadius, 0);
      }

      // Pastille dorée si déjà visitée
      if (this.visitedRooms.includes(roomId)) {
        const dotR = Math.max(4, size * 0.013);
        const dotX = wheelRadius * 0.93;
        ctx.fillStyle = '#e9b949';
        ctx.beginPath();
        ctx.arc(dotX, 0, dotR, 0, TAU);
        ctx.fill();
      }

      ctx.restore();
    });

    // 20 chevilles dorées sur la couronne (20 éditions NDI)
    const pegRadius = wheelRadius + (outerRadius - wheelRadius) * 0.52;
    for (let i = 0; i < PEG_COUNT; i++) {
      const pegAngle = this.rotation + (i * TAU) / PEG_COUNT;
      const px = cx + Math.cos(pegAngle) * pegRadius;
      const py = cy + Math.sin(pegAngle) * pegRadius;

      ctx.beginPath();
      ctx.arc(px, py, Math.max(2.5, size * 0.008), 0, TAU);
      ctx.fillStyle = '#fffbeb';
      ctx.fill();
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // Moyeu central décoratif
    const hubRadius = size * 0.135;
    ctx.beginPath();
    ctx.arc(cx, cy, hubRadius, 0, TAU);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.strokeStyle = '#e9b949';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Aiguille / pointeur en haut (12h) avec déflexion dynamique
    ctx.save();
    const pointerTipY = cy - wheelRadius + 8;
    const pointerBaseY = cy - outerRadius - 12;
    ctx.translate(cx, pointerBaseY);
    ctx.rotate(-this.pointerKick);

    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(14, 0);
    ctx.lineTo(0, pointerTipY - pointerBaseY);
    ctx.closePath();

    const needleGrad = ctx.createLinearGradient(0, 0, 0, 32);
    needleGrad.addColorStop(0, '#fef08a');
    needleGrad.addColorStop(1, '#d97706');
    ctx.fillStyle = needleGrad;
    ctx.fill();
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  }

  private renderResultPanel(): void {
    if (this.isSpinning) {
      this.resultSlot.innerHTML = `
        <div class="result-card result-card--spinning">
          <div class="result-card__eyebrow">Voyage temporel en cours…</div>
          <h3 class="result-card__title">Calibrage des souvenirs de 2046</h3>
          <p class="result-card__desc">
            Les engrenages de l’Archive tournent entre 2006 et 2046. Observez l’aiguille en laiton…
          </p>
        </div>
      `;
      return;
    }

    if (!this.selectedRoom) {
      const remaining = ROOM_ORDER.length - this.visitedRooms.length;
      this.resultSlot.innerHTML = `
        <div class="result-card result-card--idle">
          <div class="result-card__eyebrow">Accueil du Chronomusée • 20e Édition</div>
          <h3 class="result-card__title">Prêt à explorer les réussites de l’Humanité ?</h3>
          <p class="result-card__desc">
            Vos souvenirs de 2046 s’effacent peu à peu. Lancez la roulette pour ouvrir l’une des
            <strong>5 salles thématiques</strong> : <em>Tableaux</em>, <em>Messi</em>,
            <em>Yamal</em>, <em>GTA6</em> ou <em>La reconnaissance des pirates du triadou</em>.
          </p>
          <div class="result-card__meta">
            <span>Salles restantes à stabiliser : <strong>${remaining} / ${ROOM_ORDER.length}</strong></span>
          </div>
          <ul class="mini-room-pills" aria-label="Salles disponibles sur la roulette">
            ${ROOM_ORDER.map((id) => {
              const r = ROOMS[id];
              const visited = this.visitedRooms.includes(id);
              return `<li class="mini-pill ${visited ? 'is-visited' : ''}">
                <span class="mini-pill__dot" style="background:${r.accentColor}"></span>
                <span>${escapeHtml(r.shortLabel)}</span>
                ${visited ? '<span class="mini-pill__check" title="Salle visitée">✓</span>' : ''}
              </li>`;
            }).join('')}
          </ul>
        </div>
      `;
      return;
    }

    const room = ROOMS[this.selectedRoom];
    const alreadyVisited = this.visitedRooms.includes(room.id);

    this.resultSlot.innerHTML = `
      <div class="result-card result-card--selected" style="--room-accent: ${room.accentColor}">
        <div class="result-card__top">
          <span class="result-card__eyebrow">${escapeHtml(room.wingName)} • ${escapeHtml(room.eraSpan)}</span>
          ${
            alreadyVisited
              ? '<span class="status-badge status-badge--ok">Mémoire déjà stabilisée</span>'
              : '<span class="status-badge status-badge--new">Nouvelle salle débloquée !</span>'
          }
        </div>
        <div class="result-card__head">
          <span class="room-icon-box" style="color:${room.accentColor}">${room.badgeIconSvg}</span>
          <div>
            <h3 class="result-card__title">${escapeHtml(room.title)}</h3>
            <p class="result-card__subtitle">${escapeHtml(room.subtitle)}</p>
          </div>
        </div>
        <p class="result-card__desc">${escapeHtml(room.introText)}</p>
        <div class="result-card__actions">
          <button type="button" class="btn btn--accent enter-room-btn">
            Entrer dans la salle →
          </button>
          <button type="button" class="btn btn--ghost respin-btn">
            Relancer la roulette
          </button>
        </div>
      </div>
    `;

    const enterBtn = this.resultSlot.querySelector('.enter-room-btn');
    const respinBtn = this.resultSlot.querySelector('.respin-btn');
    enterBtn?.addEventListener('click', () => {
      if (this.selectedRoom) {
        this.onEnterRoom(this.selectedRoom);
      }
    });
    respinBtn?.addEventListener('click', () => this.spinRandom());
  }
}
