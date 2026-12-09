import gsap from 'gsap';
import { INTRO_STEPS } from '../data/content.js';
import { RECIPIENT_CONFIG } from '../config/recipient.js';
import { soundEngine } from '../utils/audio.js';
import { triggerCelebrationBurst } from '../utils/celebration.js';
import { markIntroSeen, prefersReducedMotion } from '../utils/device.js';

function buildCalendarMarkup(cal) {
  const weekdays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const cells = [];

  for (let i = 0; i < cal.startOffset; i += 1) {
    cells.push('<span class="calendar-day" aria-hidden="true"></span>');
  }

  for (let d = 1; d <= cal.daysInMonth; d += 1) {
    const isTarget = d === cal.targetDay;
    cells.push(
      `<span class="calendar-day${isTarget ? ' is-target' : ''}"${
        isTarget ? ' aria-label="December 9, Birthday"' : ''
      }>${d}${
        isTarget
          ? `<svg class="calendar-circle-svg" viewBox="0 0 40 40" aria-hidden="true">
               <path class="calendar-circle-path" d="M20 5 C31 4, 36 14, 34 23 C32 33, 21 37, 12 34 C4 31, 4 17, 11 10 C15 6, 23 5, 29 8" />
             </svg>`
          : ''
      }</span>`
    );
  }

  return `
    <div class="calendar-card" role="img" aria-label="${cal.monthLabel} calendar with December ${cal.targetDay} circled">
      <div class="calendar-header">${cal.monthLabel}</div>
      <div class="calendar-weekdays" aria-hidden="true">
        ${weekdays.map((w) => `<span>${w}</span>`).join('')}
      </div>
      <div class="calendar-days">
        ${cells.join('')}
      </div>
    </div>
  `;
}

function drawBotanicalCanvas(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth || 390;
  const h = canvas.clientHeight || 844;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);

  ctx.clearRect(0, 0, w, h);

  // Soft starry sparkles + botanical stems at bottom corners
  const stars = 26;
  for (let i = 0; i < stars; i += 1) {
    const x = Math.random() * w;
    const y = Math.random() * h * 0.72;
    const r = 0.8 + Math.random() * 1.6;
    ctx.fillStyle = `rgba(247, 240, 155, ${0.18 + Math.random() * 0.4})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const drawStem = (startX, startY, ctrlX, ctrlY, endX, endY, petalColor) => {
    ctx.strokeStyle = 'rgba(130, 175, 255, 0.25)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
    ctx.stroke();

    ctx.fillStyle = petalColor;
    ctx.beginPath();
    ctx.arc(endX, endY, 4.5, 0, Math.PI * 2);
    ctx.fill();
  };

  drawStem(0, h - 20, 48, h - 140, 84, h - 190, 'rgba(247, 240, 155, 0.55)');
  drawStem(20, h, 70, h - 110, 118, h - 140, 'rgba(255, 138, 168, 0.45)');
  drawStem(w, h - 30, w - 52, h - 150, w - 92, h - 205, 'rgba(154, 180, 223, 0.55)');
  drawStem(w - 18, h, w - 74, h - 105, w - 122, h - 132, 'rgba(247, 240, 155, 0.45)');
}

export function mountStoryIntro(root, { onComplete }) {
  const reduced = prefersReducedMotion();
  const screen = document.createElement('section');
  screen.className = 'act1-screen';
  screen.setAttribute('aria-label', 'Birthday story intro');

  screen.innerHTML = `
    <div class="act1-ambient-glow" aria-hidden="true"></div>
    <button type="button" class="skip-intro-top">Skip →</button>
    <div class="intro-stage">
      <canvas class="garden-canvas" aria-hidden="true"></canvas>
      <div class="intro-content" aria-live="polite"></div>
    </div>
    <div class="slide-unlock-wrap">
      <div class="slide-track">
        <div class="slide-label">Slide or tap to open scrapbook</div>
        <button
          type="button"
          class="slide-thumb"
          aria-label="Open birthday scrapbook"
          title="Slide right or press Enter to open"
        >→</button>
      </div>
    </div>
    <div class="radial-wipe-overlay" aria-hidden="true"></div>
  `;

  root.innerHTML = '';
  root.appendChild(screen);

  const contentEl = screen.querySelector('.intro-content');
  const canvasEl = screen.querySelector('.garden-canvas');
  const slideWrap = screen.querySelector('.slide-unlock-wrap');
  const slideTrack = screen.querySelector('.slide-track');
  const slideThumb = screen.querySelector('.slide-thumb');
  const skipTop = screen.querySelector('.skip-intro-top');
  const wipeEl = screen.querySelector('.radial-wipe-overlay');

  const timers = [];
  let finished = false;
  let dragging = false;
  let startX = 0;
  let currentX = 0;

  const schedule = (fn, ms) => {
    const id = window.setTimeout(fn, ms);
    timers.push(id);
    return id;
  };

  const finishIntro = () => {
    if (finished) return;
    finished = true;
    markIntroSeen();
    soundEngine.playPop();

    if (reduced) {
      onComplete();
      return;
    }

    gsap.to(wipeEl, {
      clipPath: 'circle(150% at 50% 86%)',
      duration: 0.7,
      ease: 'power3.inOut',
      onComplete,
    });
  };

  const showStep = (idx) => {
    if (finished) return;
    if (idx >= INTRO_STEPS.length) {
      showFinale();
      return;
    }

    const step = INTRO_STEPS[idx];
    contentEl.innerHTML = `
      <div class="intro-line-wrap">
        ${step.emoji ? `<div style="font-size: 40px;" aria-hidden="true">${step.emoji}</div>` : ''}
        <p class="intro-serif">${step.text}</p>
        ${step.sub ? `<p style="margin:0; font-size:14px; color:rgba(255,255,255,0.62); max-width:280px;">${step.sub}</p>` : ''}
        ${step.calendar ? buildCalendarMarkup(step.calendar) : ''}
      </div>
    `;

    const wrap = contentEl.querySelector('.intro-line-wrap');
    if (!reduced) {
      gsap.fromTo(
        wrap,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out' }
      );
    }

    if (step.calendar) {
      const circlePath = contentEl.querySelector('.calendar-circle-path');
      if (circlePath) {
        if (reduced) {
          circlePath.style.strokeDashoffset = '0';
        } else {
          gsap.to(circlePath, {
            strokeDashoffset: 0,
            duration: 0.9,
            delay: 0.35,
            ease: 'power2.out',
          });
        }
      }
    }

    const holdMs = step.calendar ? 2600 : 2100;
    schedule(() => {
      if (finished) return;
      if (reduced) {
        showStep(idx + 1);
      } else {
        gsap.to(wrap, {
          opacity: 0,
          y: -12,
          duration: 0.38,
          ease: 'power2.in',
          onComplete: () => showStep(idx + 1),
        });
      }
    }, holdMs);
  };

  const showFinale = () => {
    if (finished) return;
    drawBotanicalCanvas(canvasEl);

    const headlineText = `Happy Birthday, ${RECIPIENT_CONFIG.shortTitle}!`;
    const wordsHtml = headlineText
      .split(' ')
      .map(
        (word) =>
          `<span class="pop-word">${word
            .split('')
            .map((ch) => `<span class="pop-char">${ch}</span>`)
            .join('')}</span>`
      )
      .join(' ');

    contentEl.innerHTML = `
      <div class="intro-line-wrap">
        <div style="font-size: 46px; margin-bottom: 4px;" aria-hidden="true">🎉</div>
        <h1 class="pop-headline">${wordsHtml}</h1>
        <p class="pop-subnote">${RECIPIENT_CONFIG.birthdayDateLabel} · Made for you by ${RECIPIENT_CONFIG.senderName}</p>
      </div>
    `;

    soundEngine.playBirthdayChime();
    triggerCelebrationBurst({ confettiCount: 42, balloons: true });

    const chars = contentEl.querySelectorAll('.pop-char');
    const subnote = contentEl.querySelector('.pop-subnote');

    if (reduced) {
      chars.forEach((c) => {
        c.style.opacity = '1';
        c.style.transform = 'none';
      });
      subnote.style.opacity = '1';
      slideWrap.style.opacity = '1';
      slideWrap.style.transform = 'none';
    } else {
      gsap.to(chars, {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.45,
        stagger: 0.032,
        ease: 'back.out(1.7)',
      });
      gsap.to(subnote, {
        opacity: 1,
        duration: 0.6,
        delay: 0.55,
      });
      gsap.to(slideWrap, {
        opacity: 1,
        y: 0,
        duration: 0.55,
        delay: 0.75,
        ease: 'power2.out',
      });
    }
  };

  // Drag + click + keyboard support for slide-to-open
  const getMaxDrag = () => Math.max(80, slideTrack.clientWidth - slideThumb.offsetWidth - 10);

  const onPointerDown = (e) => {
    if (finished) return;
    dragging = true;
    startX = e.clientX - currentX;
    slideThumb.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e) => {
    if (!dragging || finished) return;
    const maxDrag = getMaxDrag();
    currentX = Math.min(maxDrag, Math.max(0, e.clientX - startX));
    slideThumb.style.transform = `translateX(${currentX}px)`;
    if (currentX >= maxDrag * 0.82) {
      dragging = false;
      finishIntro();
    }
  };

  const onPointerUp = () => {
    if (!dragging || finished) return;
    dragging = false;
    if (currentX < 12) {
      // Treat a quick tap as an accessible click to open
      finishIntro();
      return;
    }
    currentX = 0;
    gsap.to(slideThumb, { x: 0, duration: 0.25, ease: 'power2.out', clearProps: 'transform' });
  };

  const onThumbKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      finishIntro();
    }
  };

  slideThumb.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  slideThumb.addEventListener('keydown', onThumbKeyDown);
  skipTop.addEventListener('click', finishIntro);

  showStep(0);

  return () => {
    timers.forEach((id) => window.clearTimeout(id));
    slideThumb.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    slideThumb.removeEventListener('keydown', onThumbKeyDown);
    skipTop.removeEventListener('click', finishIntro);
  };
}
