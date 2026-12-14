// Small motion touches (DECISIONS #84): a check that draws itself on a set just done, plate-coloured confetti on a
// new record and digits that pop in on the workout summary. Short (under half a second, confetti about one second)
// and switched off when the phone asks for reduced motion.
export const reduced = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

let pending = null; // { entryId, sets: [index…], pr } – played after the log is drawn again

export function flagDone(entryId, sets, pr = false) {
  pending = { entryId, sets: [].concat(sets), pr };
}

const CHECK = '<svg class="ico draw-check" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5" pathLength="1"/></svg>';

// Called at the end of renderLog
export function playPending(root) {
  const p = pending;
  pending = null;
  if (!p || reduced()) return;
  const card = root.querySelector(`[data-entry="${p.entryId}"]`);
  if (!card) return;
  let first = null;
  p.sets.forEach((i, n) => {
    const el = card.querySelector(`.set-col[data-set="${i}"]`);
    if (!el) return;
    first ||= el;
    el.style.setProperty('--delay', `${n * 50}ms`);
    el.classList.add('just-done');
    const ico = el.querySelector('.set-ok .ico, .set-tick .ico');
    if (ico) ico.outerHTML = CHECK;
  });
  if (p.pr && first) confetti(first);
}

// Plate colours: 20 blue, 15 yellow, 10 green, 5 white, plus record gold
const COLORS = ['#2f6fd6', '#f2c230', '#2fa35a', '#f4f4f4', '#e8b931'];

export function confetti(from) {
  if (reduced()) return;
  const r = from?.getBoundingClientRect?.() || { left: innerWidth / 2, top: innerHeight / 3, width: 0, height: 0 };
  const ox = r.left + r.width / 2;
  const oy = r.top + r.height / 2;
  const dpr = Math.min(2, devicePixelRatio || 1);
  const c = document.createElement('canvas');
  c.className = 'confetti';
  c.width = innerWidth * dpr;
  c.height = innerHeight * dpr;
  document.body.appendChild(c);
  const ctx = c.getContext('2d');
  ctx.scale(dpr, dpr);
  const parts = Array.from({ length: 46 }, () => {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1;
    const v = 5 + Math.random() * 6;
    return {
      x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
      w: 5 + Math.random() * 5, h: 3 + Math.random() * 4, color: COLORS[(Math.random() * COLORS.length) | 0],
    };
  });
  const t0 = performance.now();
  const LIFE = 1100;
  (function frame(now) {
    const t = now - t0;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.globalAlpha = Math.max(0, 1 - Math.max(0, t - LIFE * 0.6) / (LIFE * 0.4));
    for (const p of parts) {
      p.vy += 0.32;
      p.vx *= 0.985;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.rot * 2)) + 1);
      ctx.restore();
    }
    if (t < LIFE) requestAnimationFrame(frame); else c.remove();
  })(t0);
}

// Each character of the numbers in el's <b> tags rises into place, tile after tile
export function popDigits(el) {
  if (!el || reduced()) return;
  let n = 0;
  el.querySelectorAll('b').forEach((b, tile) => {
    const text = b.textContent;
    b.innerHTML = [...text].map((ch) => `<i class="pop-d" style="--i:${n++ + tile * 2}">${ch === ' ' ? '&nbsp;' : ch.replace(/[<&]/g, '')}</i>`).join('');
  });
}
