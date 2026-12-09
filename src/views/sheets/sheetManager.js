import gsap from 'gsap';
import { prefersReducedMotion } from '../../utils/device.js';

let activeCleanup = null;

export function closeActiveSheet() {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }
}

export function openSheet({ title, dark = false, renderBody }) {
  closeActiveSheet();

  const sheetRoot = document.getElementById('sheet-root');
  if (!sheetRoot) return () => {};

  const reduced = prefersReducedMotion();
  const backdrop = document.createElement('div');
  backdrop.className = 'sheet-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-label', title);

  backdrop.innerHTML = `
    <div class="sheet-stack-shell">
      <div class="sheet-peek-card sheet-peek-2" aria-hidden="true"></div>
      <div class="sheet-peek-card sheet-peek-1" aria-hidden="true"></div>
      <div class="sheet-card${dark ? ' is-dark-sheet' : ''}">
        <div class="sheet-drag-zone">
          <div class="sheet-handle" aria-hidden="true"></div>
          <div class="sheet-head-row">
            <h2 class="sheet-title">${title}</h2>
            <button type="button" class="sheet-close-btn" aria-label="Close ${title}">✕</button>
          </div>
        </div>
        <div class="sheet-body"></div>
      </div>
    </div>
  `;

  sheetRoot.innerHTML = '';
  sheetRoot.appendChild(backdrop);

  const shell = backdrop.querySelector('.sheet-stack-shell');
  const dragZone = backdrop.querySelector('.sheet-drag-zone');
  const closeBtn = backdrop.querySelector('.sheet-close-btn');
  const bodyEl = backdrop.querySelector('.sheet-body');

  const bodyCleanup = typeof renderBody === 'function' ? renderBody(bodyEl, () => close()) : null;

  if (!reduced) {
    gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.22, ease: 'power1.out' });
    gsap.fromTo(shell, { y: 80 }, { y: 0, duration: 0.34, ease: 'power3.out' });
  }

  let closed = false;
  let dragging = false;
  let startY = 0;
  let deltaY = 0;

  const finalizeClose = () => {
    if (typeof bodyCleanup === 'function') {
      bodyCleanup();
    }
    backdrop.remove();
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    if (activeCleanup === close) {
      activeCleanup = null;
    }
  };

  const close = () => {
    if (closed) return;
    closed = true;
    if (reduced) {
      finalizeClose();
      return;
    }
    gsap.to(backdrop, { opacity: 0, duration: 0.2, ease: 'power1.in' });
    gsap.to(shell, {
      y: 120,
      duration: 0.22,
      ease: 'power2.in',
      onComplete: finalizeClose,
    });
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      close();
    }
  };

  const onBackdropClick = (e) => {
    if (e.target === backdrop) {
      close();
    }
  };

  const onPointerDown = (e) => {
    if (e.target.closest('.sheet-close-btn')) return;
    dragging = true;
    startY = e.clientY;
    deltaY = 0;
  };

  const onPointerMove = (e) => {
    if (!dragging || closed) return;
    deltaY = Math.max(0, e.clientY - startY);
    shell.style.transform = `translateY(${deltaY}px)`;
  };

  const onPointerUp = () => {
    if (!dragging || closed) return;
    dragging = false;
    if (deltaY > 95) {
      close();
    } else {
      gsap.to(shell, { y: 0, duration: 0.2, ease: 'power2.out', clearProps: 'transform' });
    }
  };

  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', onBackdropClick);
  dragZone.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('keydown', onKeyDown);

  closeBtn.focus();
  activeCleanup = close;
  return close;
}
