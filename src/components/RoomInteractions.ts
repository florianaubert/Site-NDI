import type { PirateTribute, RoomId } from '../types/museum';

export interface RoomInteractionContext {
  roomId: RoomId;
  container: HTMLElement;
  reducedMotion: boolean;
  pirateTributes: PirateTribute[];
  lanternsLit: number;
  onAddPirateTribute: (tribute: Omit<PirateTribute, 'id' | 'timestamp'>) => PirateTribute;
  onLightLantern: () => number;
}

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

export function mountRoomInteraction(
  ctx: RoomInteractionContext
): () => void {
  switch (ctx.roomId) {
    case 'tableaux':
      return mountTableauxStudio(ctx.container);
    case 'messi':
      return mountMessiFreeKick(ctx.container, ctx.reducedMotion);
    case 'yamal':
      return mountYamalRadar(ctx.container);
    case 'gta6':
      return mountGtaTerminal(ctx.container);
    case 'pirates-triadou':
      return mountTriadouSanctuary(ctx);
  }
}

/* ==========================================================================
   1. TABLEAUX : Révélateur Temporel 2006 <-> 2046 + Mode Pinceau
   ========================================================================== */
interface PaintingSpec {
  id: string;
  title: string;
  artist: string;
  palette2006: [string, string, string];
  palette2046: [string, string, string];
  motif: 'starry' | 'mona' | 'code' | 'pic';
}

const PAINTINGS: PaintingSpec[] = [
  {
    id: 'pic',
    title: 'Nuit Étoilée sur le Pic Saint-Loup',
    artist: 'Atelier Solaire du Triadou (2044)',
    palette2006: ['#1e293b', '#334155', '#94a3b8'],
    palette2046: ['#09152b', '#1d4ed8', '#facc15'],
    motif: 'pic',
  },
  {
    id: 'starry',
    title: 'La Nuit de l’Info Étoilée',
    artist: 'Collectif Nuitudiants (2008 / 2046)',
    palette2006: ['#1f2937', '#4b5563', '#cbd5e1'],
    palette2046: ['#0f172a', '#0284c7', '#fbbf24'],
    motif: 'starry',
  },
  {
    id: 'mona',
    title: 'La Joconde Quantique',
    artist: 'Restauration Algues-Solaire (2037)',
    palette2006: ['#292524', '#57534e', '#d6d3d1'],
    palette2046: ['#14532d', '#ca8a04', '#fef08a'],
    motif: 'mona',
  },
  {
    id: 'code',
    title: 'Le Triomphe du Code Libre',
    artist: 'Concours Lépine Arts (2038)',
    palette2006: ['#18181b', '#3f3f46', '#a1a1aa'],
    palette2046: ['#311042', '#ec4899', '#38bdf8'],
    motif: 'code',
  },
];

function mountTableauxStudio(container: HTMLElement): () => void {
  let activePainting = PAINTINGS[0];
  let revealPercent = 55;
  let brushMode = false;
  let brushColor = '#e9b949';
  let isDrawing = false;
  let strokes: Array<{ points: Array<{ x: number; y: number }>; color: string }> = [];

  container.innerHTML = `
    <div class="interactive-panel tableaux-studio">
      <div class="studio-toolbar">
        <div class="painting-tabs" role="tablist" aria-label="Choix du tableau">
          ${PAINTINGS.map(
            (p, idx) => `
            <button
              type="button"
              role="tab"
              aria-selected="${idx === 0 ? 'true' : 'false'}"
              class="chip-btn ${idx === 0 ? 'is-active' : ''}"
              data-painting-id="${p.id}"
            >${escapeHtml(p.title)}</button>`
          ).join('')}
        </div>

        <div class="studio-modes">
          <button type="button" class="btn btn--ghost btn--sm mode-toggle-btn">
            Passer en mode Pinceau libre
          </button>
          <button type="button" class="btn btn--ghost btn--sm clear-strokes-btn" hidden>
            Effacer mes coups de pinceau
          </button>
        </div>
      </div>

      <div class="studio-canvas-wrap">
        <canvas class="painting-canvas" width="680" height="360" aria-label="Toile interactive du musée"></canvas>
      </div>

      <div class="studio-controls">
        <div class="slider-group reveal-control">
          <label for="reveal-range">
            Curseur Temporel : <strong>2006</strong> ↔ <strong>2046</strong> (<span class="reveal-val">55</span>%)
          </label>
          <input id="reveal-range" type="range" min="0" max="100" value="55" />
        </div>

        <div class="brush-palette" hidden>
          <span>Couleur du pigment :</span>
          ${['#e9b949', '#38bdf8', '#34d399', '#f472b6', '#ffffff']
            .map(
              (c, i) => `
            <button
              type="button"
              class="color-swatch ${i === 0 ? 'is-active' : ''}"
              style="background:${c}"
              data-color="${c}"
              aria-label="Couleur ${c}"
            ></button>`
            )
            .join('')}
        </div>

        <p class="studio-caption">
          <strong class="painting-title">${escapeHtml(activePainting.title)}</strong> —
          <span class="painting-artist">${escapeHtml(activePainting.artist)}</span>
        </p>
      </div>
    </div>
  `;

  const canvas = container.querySelector('.painting-canvas') as HTMLCanvasElement;
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const rangeInput = container.querySelector('#reveal-range') as HTMLInputElement;
  const revealVal = container.querySelector('.reveal-val') as HTMLElement;
  const revealControl = container.querySelector('.reveal-control') as HTMLElement;
  const brushPalette = container.querySelector('.brush-palette') as HTMLElement;
  const modeBtn = container.querySelector('.mode-toggle-btn') as HTMLButtonElement;
  const clearBtn = container.querySelector('.clear-strokes-btn') as HTMLButtonElement;
  const titleEl = container.querySelector('.painting-title') as HTMLElement;
  const artistEl = container.querySelector('.painting-artist') as HTMLElement;

  const drawEraScene = (
    p: PaintingSpec,
    era: '2006' | '2046',
    w: number,
    h: number
  ) => {
    const [bg1, bg2, accent] = era === '2006' ? p.palette2006 : p.palette2046;
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, bg1);
    grad.addColorStop(1, bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Grille pixel rétro en 2006 vs halo lumineux en 2046
    if (era === '2006') {
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 24) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 24) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    } else {
      const sun = ctx.createRadialGradient(w * 0.72, h * 0.28, 10, w * 0.72, h * 0.28, 170);
      sun.addColorStop(0, accent);
      sun.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, w, h);
    }

    // Motif spécifique
    ctx.save();
    if (p.motif === 'pic') {
      // Pic Saint-Loup stylisé
      ctx.fillStyle = era === '2006' ? '#1e293b' : '#0f172a';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(w * 0.28, h * 0.56);
      ctx.lineTo(w * 0.48, h * 0.34);
      ctx.lineTo(w * 0.64, h * 0.62);
      ctx.lineTo(w * 0.85, h * 0.48);
      ctx.lineTo(w, h * 0.7);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // Étoiles
      ctx.fillStyle = accent;
      for (let i = 0; i < 18; i++) {
        const sx = ((i * 89 + 40) % (w - 40)) + 20;
        const sy = ((i * 53 + 20) % (h * 0.45)) + 16;
        ctx.beginPath();
        ctx.arc(sx, sy, era === '2046' ? 2.8 : 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (p.motif === 'starry') {
      // Volutes lumineuses
      ctx.strokeStyle = accent;
      ctx.lineWidth = era === '2046' ? 4 : 2;
      for (let r = 24; r <= 96; r += 24) {
        ctx.beginPath();
        ctx.arc(w * 0.38, h * 0.38, r, 0.2, Math.PI * 1.6);
        ctx.stroke();
      }
      ctx.fillStyle = era === '2006' ? '#0f172a' : '#020617';
      ctx.fillRect(0, h * 0.72, w, h * 0.28);
    } else if (p.motif === 'mona') {
      // Silhouette géométrique de portrait
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.36, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = era === '2006' ? '#44403c' : '#1e293b';
      ctx.beginPath();
      ctx.moveTo(w * 0.35, h);
      ctx.quadraticCurveTo(w * 0.5, h * 0.48, w * 0.65, h);
      ctx.fill();
    } else {
      // Motif Code Libre : cercles et nœuds reliés
      const nodes = [
        [w * 0.2, h * 0.35],
        [w * 0.45, h * 0.25],
        [w * 0.72, h * 0.4],
        [w * 0.34, h * 0.7],
        [w * 0.62, h * 0.72],
      ];
      ctx.strokeStyle = accent;
      ctx.lineWidth = era === '2046' ? 3 : 1.5;
      nodes.forEach(([x1, y1], i) => {
        const [x2, y2] = nodes[(i + 1) % nodes.length];
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      });
      nodes.forEach(([nx, ny]) => {
        ctx.fillStyle = era === '2046' ? '#ffffff' : accent;
        ctx.beginPath();
        ctx.arc(nx, ny, era === '2046' ? 9 : 6, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.restore();

    // Étiquette discrète d'époque
    ctx.fillStyle = 'rgba(8, 12, 23, 0.72)';
    ctx.fillRect(era === '2006' ? 14 : w - 134, 14, 120, 28);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      era === '2006' ? 'ARCHIVE 2006' : 'FUTUR 2046',
      era === '2006' ? 74 : w - 74,
      32
    );
  };

  const renderCanvas = () => {
    const w = canvas.width;
    const h = canvas.height;
    const splitX = (revealPercent / 100) * w;

    ctx.clearRect(0, 0, w, h);

    // Moitié droite : 2046
    drawEraScene(activePainting, '2046', w, h);

    // Moitié gauche : 2006 clippée
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, splitX, h);
    ctx.clip();
    drawEraScene(activePainting, '2006', w, h);
    ctx.restore();

    // Ligne de séparation temporelle
    ctx.strokeStyle = '#e9b949';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(splitX, 0);
    ctx.lineTo(splitX, h);
    ctx.stroke();

    // Coups de pinceau du visiteur
    for (const stroke of strokes) {
      if (stroke.points.length < 2) continue;
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      for (let i = 1; i < stroke.points.length; i++) {
        ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
      }
      ctx.stroke();
    }
  };

  renderCanvas();

  container.querySelectorAll<HTMLButtonElement>('[data-painting-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const found = PAINTINGS.find((p) => p.id === btn.dataset.paintingId);
      if (!found) return;
      activePainting = found;
      container.querySelectorAll('[data-painting-id]').forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      titleEl.textContent = found.title;
      artistEl.textContent = found.artist;
      renderCanvas();
    });
  });

  rangeInput.addEventListener('input', () => {
    revealPercent = Number(rangeInput.value);
    revealVal.textContent = String(revealPercent);
    renderCanvas();
  });

  modeBtn.addEventListener('click', () => {
    brushMode = !brushMode;
    modeBtn.textContent = brushMode
      ? 'Revenir au Révélateur 2006 ↔ 2046'
      : 'Passer en mode Pinceau libre';
    brushPalette.hidden = !brushMode;
    clearBtn.hidden = !brushMode;
    revealControl.hidden = brushMode;
    canvas.style.cursor = brushMode ? 'crosshair' : 'default';
  });

  clearBtn.addEventListener('click', () => {
    strokes = [];
    renderCanvas();
  });

  container.querySelectorAll<HTMLButtonElement>('[data-color]').forEach((swatch) => {
    swatch.addEventListener('click', () => {
      brushColor = swatch.dataset.color || '#e9b949';
      container
        .querySelectorAll('.color-swatch')
        .forEach((s) => s.classList.remove('is-active'));
      swatch.classList.add('is-active');
    });
  });

  const toCanvasCoords = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  canvas.addEventListener('pointerdown', (e) => {
    if (!brushMode) return;
    isDrawing = true;
    canvas.setPointerCapture(e.pointerId);
    strokes.push({ points: [toCanvasCoords(e)], color: brushColor });
    renderCanvas();
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!brushMode || !isDrawing) return;
    const current = strokes[strokes.length - 1];
    current.points.push(toCanvasCoords(e));
    renderCanvas();
  });

  const stopDraw = () => {
    isDrawing = false;
  };
  canvas.addEventListener('pointerup', stopDraw);
  canvas.addEventListener('pointercancel', stopDraw);

  return () => {};
}

/* ==========================================================================
   2. MESSI : Simulateur de Frappe Enroulée 2046
   ========================================================================== */
function mountMessiFreeKick(
  container: HTMLElement,
  reducedMotion: boolean
): () => void {
  let angleDeg = 12;
  let curveForce = 18;
  let goalsScored = 0;
  let attempts = 0;
  let animId: number | null = null;
  let ballPos: { x: number; y: number } | null = null;
  let trail: Array<{ x: number; y: number }> = [];
  let outcomeText = 'Ajustez l’angle et l’effet puis tirez vers la lucarne !';

  container.innerHTML = `
    <div class="interactive-panel messi-sim">
      <div class="sim-top-bar">
        <div class="sim-scoreboard">
          <span>Buts en lucarne : <strong class="messi-goals">0</strong></span>
          <span>Tentatives : <strong class="messi-attempts">0</strong></span>
        </div>
        <div class="sim-outcome" aria-live="polite">${escapeHtml(outcomeText)}</div>
      </div>

      <canvas class="messi-canvas" width="640" height="320" aria-label="Terrain de simulation de coup franc de Lionel Messi"></canvas>

      <div class="sim-controls">
        <label>
          Angle de départ (<span class="angle-val">12</span>°)
          <input type="range" class="angle-range" min="-28" max="28" value="12" />
        </label>
        <label>
          Effet Magnus (<span class="curve-val">18</span>)
          <input type="range" class="curve-range" min="-30" max="30" value="18" />
        </label>
        <button type="button" class="btn btn--accent shoot-btn">Tirer le coup franc</button>
      </div>
    </div>
  `;

  const canvas = container.querySelector('.messi-canvas') as HTMLCanvasElement;
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const angleInput = container.querySelector('.angle-range') as HTMLInputElement;
  const curveInput = container.querySelector('.curve-range') as HTMLInputElement;
  const angleVal = container.querySelector('.angle-val') as HTMLElement;
  const curveVal = container.querySelector('.curve-val') as HTMLElement;
  const shootBtn = container.querySelector('.shoot-btn') as HTMLButtonElement;
  const goalsEl = container.querySelector('.messi-goals') as HTMLElement;
  const attemptsEl = container.querySelector('.messi-attempts') as HTMLElement;
  const outcomeEl = container.querySelector('.sim-outcome') as HTMLElement;

  const startX = 320;
  const startY = 285;
  const goalY = 38;
  const goalLeft = 210;
  const goalRight = 430;
  const wallY = 178;
  const wallLeft = 286;
  const wallRight = 358;
  const keeperX = 276;

  const computePoint = (t: number, angle: number, curve: number) => {
    const rad = (angle * Math.PI) / 180;
    const targetStraightX = startX + Math.tan(rad) * (startY - goalY);
    const x =
      startX +
      (targetStraightX - startX) * t -
      curve * 4.5 * Math.sin(Math.PI * t);
    const y = startY - (startY - goalY) * t;
    return { x, y };
  };

  const drawPitch = () => {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Pelouse nocturne rayée
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#064e3b' : '#065f46';
      ctx.fillRect(0, i * (h / 8), w, h / 8);
    }

    // Surface de réparation
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(120, goalY, 400, 210);

    // But
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(goalLeft, goalY + 26);
    ctx.lineTo(goalLeft, goalY);
    ctx.lineTo(goalRight, goalY);
    ctx.lineTo(goalRight, goalY + 26);
    ctx.stroke();

    // Mur holographique (3 joueurs)
    for (let i = 0; i < 3; i++) {
      const px = wallLeft + 12 + i * 24;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(px, wallY, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Gardien autonome
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.arc(keeperX, goalY + 18, 11, 0, Math.PI * 2);
    ctx.fill();

    // Prévisualisation pointillée
    ctx.save();
    ctx.setLineDash([5, 6]);
    ctx.strokeStyle = 'rgba(233, 185, 73, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 20; i++) {
      const p = computePoint(i / 20, angleDeg, curveForce);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
    ctx.restore();

    // Traînée
    if (trail.length > 1) {
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(trail[0].x, trail[0].y);
      for (let i = 1; i < trail.length; i++) {
        ctx.lineTo(trail[i].x, trail[i].y);
      }
      ctx.stroke();
    }

    // Ballon
    const bx = ballPos ? ballPos.x : startX;
    const by = ballPos ? ballPos.y : startY;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(bx, by, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.stroke();
  };

  drawPitch();

  const evaluateShot = (finalX: number, hitWall: boolean) => {
    attempts += 1;
    attemptsEl.textContent = String(attempts);

    if (hitWall) {
      outcomeText = 'Bloqué par le mur holographique ! Ajoutez plus d’effet.';
    } else if (finalX >= goalLeft + 8 && finalX <= goalRight - 8) {
      if (Math.abs(finalX - keeperX) < 26) {
        outcomeText = 'Arrêt réflexe du gardien autonome ! Visez plutôt la lucarne.';
      } else {
        goalsScored += 1;
        goalsEl.textContent = String(goalsScored);
        const corner =
          finalX < goalLeft + 52 || finalX > goalRight - 52
            ? 'Lucarne nettoyée façon Rosario 2046 !'
            : 'But imparable !';
        outcomeText = corner;
      }
    } else {
      outcomeText = 'Frappe hors cadre ! Ajustez votre courbe.';
    }
    outcomeEl.textContent = outcomeText;
  };

  shootBtn.addEventListener('click', () => {
    if (animId !== null) {
      cancelAnimationFrame(animId);
      animId = null;
    }

    trail = [];
    const shotAngle = angleDeg;
    const shotCurve = curveForce;

    if (reducedMotion) {
      let hitWall = false;
      for (let i = 0; i <= 40; i++) {
        const p = computePoint(i / 40, shotAngle, shotCurve);
        trail.push(p);
        if (Math.abs(p.y - wallY) < 10 && p.x >= wallLeft && p.x <= wallRight) {
          hitWall = true;
          ballPos = p;
          break;
        }
        ballPos = p;
      }
      drawPitch();
      evaluateShot(ballPos?.x ?? startX, hitWall);
      return;
    }

    const startTime = performance.now();
    const duration = 850;
    shootBtn.disabled = true;

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const p = computePoint(t, shotAngle, shotCurve);
      ballPos = p;
      trail.push(p);

      // Collision mur
      if (Math.abs(p.y - wallY) < 9 && p.x >= wallLeft && p.x <= wallRight) {
        drawPitch();
        shootBtn.disabled = false;
        evaluateShot(p.x, true);
        return;
      }

      drawPitch();

      if (t < 1) {
        animId = requestAnimationFrame(tick);
      } else {
        animId = null;
        shootBtn.disabled = false;
        evaluateShot(p.x, false);
      }
    };

    animId = requestAnimationFrame(tick);
  });

  angleInput.addEventListener('input', () => {
    angleDeg = Number(angleInput.value);
    angleVal.textContent = String(angleDeg);
    ballPos = null;
    trail = [];
    drawPitch();
  });

  curveInput.addEventListener('input', () => {
    curveForce = Number(curveInput.value);
    curveVal.textContent = String(curveForce);
    ballPos = null;
    trail = [];
    drawPitch();
  });

  return () => {
    if (animId !== null) cancelAnimationFrame(animId);
  };
}

/* ==========================================================================
   3. YAMAL : Radar du Prodige & Défi Passe 304
   ========================================================================== */
interface YamalEra {
  id: '2024' | '2034' | '2046';
  label: string;
  stats: [number, number, number, number, number];
  summary: string;
}

const YAMAL_ERAS: YamalEra[] = [
  {
    id: '2024',
    label: '2024 • Révélation (16 ans)',
    stats: [92, 86, 94, 82, 74],
    summary:
      'Éclair technique à l’Euro 2024 : vivacité fulgurante, audace pure et devoirs scolaires terminés entre deux demi-finales.',
  },
  {
    id: '2034',
    label: '2034 • Maestro 304 (27 ans)',
    stats: [95, 96, 97, 94, 91],
    summary:
      'Au sommet de son art, il co-crée l’algorithme de vision spatiale « 304 » utilisé aussi en robotique collaborative.',
  },
  {
    id: '2046',
    label: '2046 • Mentor du Futur (39 ans)',
    stats: [82, 99, 93, 98, 99],
    summary:
      'Vision de jeu quasi télépathique et parrain mondial des ateliers « Code & Crampons » pour la jeunesse.',
  },
];

const YAMAL_QUIZ = [
  {
    situation: '88e minute : deux défenseurs ferment l’aile droite, un coéquipier démarqué coupe dans l’axe.',
    choices: [
      { label: 'Extérieur du gauche en une touche (« Passe 304 »)', correct: true, feedback: 'Parfait ! Trajectoire imprévisible et créativité pure.' },
      { label: 'Dégager fort en touche pour gagner 4 secondes', correct: false, feedback: 'Trop prudent pour l’esprit Yamal !' },
    ],
  },
  {
    situation: '2038 : un jeune Nuitudiant doute de pouvoir présenter un prototype dès sa première année.',
    choices: [
      { label: 'Lui rappeler qu’on peut marquer l’histoire dès 16 ans', correct: true, feedback: 'Exactement : la fraîcheur et l’audace ouvrent toutes les portes.' },
      { label: 'Lui dire d’attendre dix ans d’expérience', correct: false, feedback: 'Le futur appartient à ceux qui osent tester dès ce soir.' },
    ],
  },
];

function mountYamalRadar(container: HTMLElement): () => void {
  let activeEra = YAMAL_ERAS[0];
  let quizIndex = 0;
  let quizScore = 0;

  const labels = ['Audace', 'Vision', 'Dribble', 'Précision', 'Transmission'];

  const buildPolygonPoints = (stats: number[]) => {
    const cx = 130;
    const cy = 125;
    const maxR = 86;
    return stats
      .map((val, idx) => {
        const angle = -Math.PI / 2 + (idx * Math.PI * 2) / stats.length;
        const r = (val / 100) * maxR;
        return `${(cx + Math.cos(angle) * r).toFixed(1)},${(
          cy +
          Math.sin(angle) * r
        ).toFixed(1)}`;
      })
      .join(' ');
  };

  const render = () => {
    const gridRings = [0.33, 0.66, 1]
      .map((ratio) => {
        const pts = labels
          .map((_, idx) => {
            const angle = -Math.PI / 2 + (idx * Math.PI * 2) / labels.length;
            const r = 86 * ratio;
            return `${(130 + Math.cos(angle) * r).toFixed(1)},${(
              125 +
              Math.sin(angle) * r
            ).toFixed(1)}`;
          })
          .join(' ');
        return `<polygon points="${pts}" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="1"/>`;
      })
      .join('');

    const axisLabels = labels
      .map((lbl, idx) => {
        const angle = -Math.PI / 2 + (idx * Math.PI * 2) / labels.length;
        const x = 130 + Math.cos(angle) * 106;
        const y = 125 + Math.sin(angle) * 106;
        return `<text x="${x.toFixed(1)}" y="${y.toFixed(
          1
        )}" fill="#d1fae5" font-size="11" font-weight="600" text-anchor="middle" dominant-baseline="middle">${lbl}</text>`;
      })
      .join('');

    const currentQuiz = YAMAL_QUIZ[quizIndex];

    container.innerHTML = `
      <div class="interactive-panel yamal-panel">
        <div class="yamal-grid">
          <div class="yamal-radar-box">
            <div class="era-tabs" role="tablist" aria-label="Époques de Lamine Yamal">
              ${YAMAL_ERAS.map(
                (era) => `
                <button
                  type="button"
                  role="tab"
                  aria-selected="${era.id === activeEra.id ? 'true' : 'false'}"
                  class="chip-btn ${era.id === activeEra.id ? 'is-active' : ''}"
                  data-era="${era.id}"
                >${escapeHtml(era.label)}</button>`
              ).join('')}
            </div>

            <svg viewBox="0 0 260 250" class="yamal-svg" role="img" aria-label="Graphique radar des attributs de Lamine Yamal pour l'époque ${activeEra.id}">
              ${gridRings}
              <polygon
                points="${buildPolygonPoints(activeEra.stats)}"
                fill="rgba(52, 211, 153, 0.28)"
                stroke="#34d399"
                stroke-width="2.5"
              />
              ${axisLabels}
            </svg>

            <p class="yamal-summary">${escapeHtml(activeEra.summary)}</p>
          </div>

          <div class="yamal-quiz-box">
            <div class="quiz-eyebrow">Défi Vision « 304 » • Score : <strong>${quizScore}/${YAMAL_QUIZ.length}</strong></div>
            ${
              currentQuiz
                ? `
              <p class="quiz-question">${escapeHtml(currentQuiz.situation)}</p>
              <div class="quiz-choices">
                ${currentQuiz.choices
                  .map(
                    (c, idx) => `
                  <button type="button" class="btn btn--ghost quiz-choice-btn" data-choice="${idx}">
                    ${escapeHtml(c.label)}
                  </button>`
                  )
                  .join('')}
              </div>
              <p class="quiz-feedback" aria-live="polite"></p>
            `
                : `
              <p class="quiz-question">Défi terminé ! Votre vision « 304 » est calibrée à ${quizScore}/${YAMAL_QUIZ.length}.</p>
              <button type="button" class="btn btn--accent quiz-restart-btn">Rejouer le défi</button>
            `
            }
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll<HTMLButtonElement>('[data-era]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = YAMAL_ERAS.find((e) => e.id === btn.dataset.era);
        if (found) {
          activeEra = found;
          render();
        }
      });
    });

    container
      .querySelectorAll<HTMLButtonElement>('.quiz-choice-btn')
      .forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.choice);
          const choice = currentQuiz?.choices[idx];
          if (!choice) return;
          if (choice.correct) quizScore += 1;
          const fb = container.querySelector('.quiz-feedback') as HTMLElement;
          fb.textContent = choice.feedback;
          setTimeout(() => {
            quizIndex += 1;
            render();
          }, 950);
        });
      });

    container
      .querySelector('.quiz-restart-btn')
      ?.addEventListener('click', () => {
        quizIndex = 0;
        quizScore = 0;
        render();
      });
  };

  render();
  return () => {};
}

/* ==========================================================================
   4. GTA6 : Terminal Radio Vice City 2046
   ========================================================================== */
interface RadioStation {
  freq: string;
  name: string;
  year: string;
  broadcast: string;
  postcard: string;
}

const RADIO_STATIONS: RadioStation[] = [
  {
    freq: '98.4 FM',
    name: 'Vice Nostalgia 2026',
    year: '2026',
    broadcast:
      '« Flash spécial : les serveurs mondiaux tiennent grâce à un patch écrit à 4h du matin par des étudiants. Oui, GTA VI est enfin jouable ! »',
    postcard: 'Coucher de soleil néon sur Ocean Drive, version sans temps de chargement.',
  },
  {
    freq: '102.8 FM',
    name: 'Leonida Verte',
    year: '2033',
    broadcast:
      '« Info climat : le simulateur de marées du jeu vient d’aider Miami et Montpellier à valider deux nouvelles barrières de mangroves protectrices. »',
    postcard: 'Bayfront Park transformé en forêt littorale résiliente.',
  },
  {
    freq: '105.5 FM',
    name: 'Fréquence Nuit-Info',
    year: '2040',
    broadcast:
      '« Hommage aux créateurs de mèmes “avant GTA 6” : la collection complète occupe désormais trois serveurs refroidis à l’air marin. »',
    postcard: 'Archives du patrimoine humoristique 2013–2026.',
  },
  {
    freq: '108.0 FM',
    name: 'Accessibilité Totale',
    year: '2046',
    broadcast:
      '« Grâce au mod universel open-source, GTA VI est certifié 100 % navigable à l’audio spatial et au clavier unique dans le monde entier. »',
    postcard: 'Port ouvert à toutes et tous sur la baie de Leonida.',
  },
];

function mountGtaTerminal(container: HTMLElement): () => void {
  let activeIndex = 0;

  const render = () => {
    const station = RADIO_STATIONS[activeIndex];
    container.innerHTML = `
      <div class="interactive-panel gta-terminal">
        <div class="crt-screen">
          <div class="crt-top">
            <span class="crt-badge">LEONIDA OS • 2046</span>
            <span class="crt-freq">${escapeHtml(station.freq)} — ${escapeHtml(station.name)}</span>
          </div>

          <div class="crt-waveform" aria-hidden="true">
            <span></span><span></span><span></span><span></span><span></span>
            <span></span><span></span><span></span><span></span><span></span>
          </div>

          <p class="crt-broadcast">${escapeHtml(station.broadcast)}</p>
          <p class="crt-postcard">Carte postale (${escapeHtml(station.year)}) : ${escapeHtml(station.postcard)}</p>
        </div>

        <div class="tuner-buttons" role="group" aria-label="Fréquences radio Vice City 2046">
          ${RADIO_STATIONS.map(
            (s, i) => `
            <button
              type="button"
              class="chip-btn ${i === activeIndex ? 'is-active' : ''}"
              data-station="${i}"
            >
              ${escapeHtml(s.freq)} • ${escapeHtml(s.year)}
            </button>`
          ).join('')}
        </div>
      </div>
    `;

    container
      .querySelectorAll<HTMLButtonElement>('[data-station]')
      .forEach((btn) => {
        btn.addEventListener('click', () => {
          activeIndex = Number(btn.dataset.station);
          render();
        });
      });
  };

  render();
  return () => {};
}

/* ==========================================================================
   5. PIRATES DU TRIADOU : Boussole, Lanternes & Registre de Reconnaissance
   ========================================================================== */
function mountTriadouSanctuary(ctx: RoomInteractionContext): () => void {
  const { container } = ctx;
  let compassHeading = 35; // Vers le Pic Saint-Loup / Le Triadou
  let tributes = [...ctx.pirateTributes];
  let lanterns = ctx.lanternsLit;

  const render = () => {
    container.innerHTML = `
      <div class="interactive-panel triadou-sanctuary">
        <div class="triadou-top-grid">
          <div class="compass-card">
            <h4>Boussole des Pirates du Triadou</h4>
            <p class="compass-coords">Cap : <strong>43°44′N 3°50′E • Le Triadou / Pic Saint-Loup</strong></p>
            <div class="compass-dial" aria-hidden="true">
              <div class="compass-needle" style="transform: rotate(${compassHeading}deg)"></div>
              <span class="compass-n">N</span>
            </div>
            <button type="button" class="btn btn--ghost btn--sm align-compass-btn">
              Recalibrer sur Le Triadou
            </button>
          </div>

          <div class="lantern-card">
            <h4>Lanterne de Reconnaissance</h4>
            <p>
              Chaque lanterne salue le courage, l’entraide et le café partagé des Pirates du Triadou entre 2006 et 2046.
            </p>
            <div class="lantern-count">
              <span class="lantern-flame" aria-hidden="true">✦</span>
              <strong>${lanterns}</strong> lanternes allumées
            </div>
            <button type="button" class="btn btn--accent light-lantern-btn">
              Allumer une lanterne d’hommage
            </button>
          </div>
        </div>

        <div class="tribute-register">
          <h4>Registre Officiel de Reconnaissance</h4>
          <form class="tribute-form">
            <div class="form-row">
              <label>
                Votre nom ou pseudo
                <input type="text" name="author" required maxlength="40" placeholder="Ex. Moussaillon Léa" />
              </label>
              <label>
                Équipe / Édition
                <input type="text" name="promo" required maxlength="40" placeholder="Ex. Nuit de l’Info 2026" />
              </label>
            </div>
            <label>
              Mot de reconnaissance pour les Pirates du Triadou
              <textarea name="message" required rows="2" maxlength="220" placeholder="Merci pour l’entraide nocturne…"></textarea>
            </label>
            <button type="submit" class="btn btn--primary">
              Graver dans le registre
            </button>
          </form>

          <ul class="tribute-list" aria-label="Messages de reconnaissance">
            ${tributes
              .map(
                (t) => `
              <li class="tribute-item">
                <div class="tribute-item__head">
                  <strong>${escapeHtml(t.author)}</strong>
                  <span>${escapeHtml(t.promo)} • ${escapeHtml(t.timestamp)}</span>
                </div>
                <p>${escapeHtml(t.message)}</p>
              </li>`
              )
              .join('')}
          </ul>
        </div>
      </div>
    `;

    container
      .querySelector('.align-compass-btn')
      ?.addEventListener('click', () => {
        compassHeading = (compassHeading + 360) % 720;
        const needle = container.querySelector('.compass-needle') as HTMLElement;
        if (needle) {
          needle.style.transform = `rotate(${compassHeading + 18}deg)`;
          setTimeout(() => {
            compassHeading = 14;
            needle.style.transform = `rotate(${compassHeading}deg)`;
          }, 260);
        }
      });

    container
      .querySelector('.light-lantern-btn')
      ?.addEventListener('click', () => {
        lanterns = ctx.onLightLantern();
        render();
      });

    const form = container.querySelector('.tribute-form') as HTMLFormElement;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const author = String(data.get('author') || '').trim();
      const promo = String(data.get('promo') || '').trim();
      const message = String(data.get('message') || '').trim();
      if (!author || !promo || !message) return;

      const created = ctx.onAddPirateTribute({ author, promo, message });
      tributes = [created, ...tributes];
      render();
    });
  };

  render();
  return () => {};
}
