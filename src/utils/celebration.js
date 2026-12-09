import { prefersReducedMotion } from './device.js';

const COLORS = ['#f7f09b', '#ff8aa8', '#89b9ff', '#b99aff', '#7ee8c4', '#ffffff'];

export function triggerCelebrationBurst(options = {}) {
  const { confettiCount = 34, balloons = false } = options;
  const overlay = document.getElementById('fx-overlay');
  if (!overlay) return;

  if (prefersReducedMotion()) {
    return;
  }

  const layer = document.createElement('div');
  layer.className = 'celebration-burst-layer';
  overlay.appendChild(layer);

  for (let i = 0; i < confettiCount; i += 1) {
    const piece = document.createElement('span');
    piece.className = 'burst-confetti';
    const size = 6 + Math.random() * 6;
    const left = 10 + Math.random() * 80;
    const color = COLORS[i % COLORS.length];
    const duration = 1400 + Math.random() * 1100;
    const delay = Math.random() * 240;
    const driftX = (Math.random() - 0.5) * 140;
    const rot = (Math.random() - 0.5) * 520;

    piece.style.width = `${size}px`;
    piece.style.height = `${size * (Math.random() > 0.5 ? 1.5 : 0.9)}px`;
    piece.style.left = `${left}%`;
    piece.style.top = `${15 + Math.random() * 20}%`;
    piece.style.background = color;
    piece.style.borderRadius = Math.random() > 0.4 ? '2px' : '999px';
    piece.style.opacity = '0.95';

    piece.animate(
      [
        { transform: 'translate(0, 0) rotate(0deg)', opacity: 1 },
        {
          transform: `translate(${driftX}px, ${340 + Math.random() * 220}px) rotate(${rot}deg)`,
          opacity: 0,
        },
      ],
      {
        duration,
        delay,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      }
    );

    layer.appendChild(piece);
  }

  if (balloons) {
    const balloonColors = ['#ff85a1', '#88b4ff', '#f7e479', '#b898ff', '#7ce6c1'];
    balloonColors.forEach((col, idx) => {
      const b = document.createElement('div');
      b.className = 'floating-balloon';
      b.style.setProperty('--balloon-color', col);
      b.style.left = `${12 + idx * 18}%`;
      b.innerHTML = `<div class="balloon-body"></div><div class="balloon-string"></div>`;
      b.animate(
        [
          { transform: 'translateY(120px) scale(0.9)', opacity: 0 },
          { transform: 'translateY(-120px) scale(1)', opacity: 0.95, offset: 0.25 },
          { transform: `translateY(-860px) translateX(${(idx % 2 === 0 ? 1 : -1) * 28}px)`, opacity: 0 },
        ],
        {
          duration: 4200 + idx * 250,
          delay: idx * 180,
          easing: 'ease-out',
          fill: 'forwards',
        }
      );
      layer.appendChild(b);
    });
  }

  window.setTimeout(() => {
    layer.remove();
  }, balloons ? 5400 : 2800);
}
