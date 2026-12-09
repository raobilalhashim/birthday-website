import { RECIPIENT_CONFIG } from '../config/recipient.js';
import { soundEngine } from '../utils/audio.js';
import { hasSeenIntro } from '../utils/device.js';

export function mountTapToOpen(root, { onOpen, onSkip }) {
  const screen = document.createElement('section');
  screen.className = 'act1-screen';
  screen.setAttribute('aria-label', 'Birthday gift reveal');

  const showSkip = hasSeenIntro();

  screen.innerHTML = `
    <div class="act1-ambient-glow" aria-hidden="true"></div>
    <button type="button" class="tap-open-btn" aria-label="Tap to open your December 9 birthday gift">
      <div class="tap-pulse-ring" aria-hidden="true">
        <span style="font-size: 28px;">🎁</span>
      </div>
      <span class="tap-open-text">Tap to open your ${RECIPIENT_CONFIG.birthdayDateLabel} gift</span>
      <span style="font-size: 12px; color: rgba(255,255,255,0.52); letter-spacing: 0.04em;">
        For ${RECIPIENT_CONFIG.recipientName} · ${RECIPIENT_CONFIG.senderName}
      </span>
    </button>
    ${
      showSkip
        ? `<button type="button" class="skip-intro-link">Skip intro →</button>`
        : ''
    }
  `;

  root.innerHTML = '';
  root.appendChild(screen);

  const openBtn = screen.querySelector('.tap-open-btn');
  const skipBtn = screen.querySelector('.skip-intro-link');

  const handleOpen = () => {
    soundEngine.playPop();
    onOpen();
  };

  const handleSkip = (e) => {
    e.stopPropagation();
    soundEngine.playPop();
    onSkip();
  };

  openBtn.addEventListener('click', handleOpen);
  if (skipBtn) {
    skipBtn.addEventListener('click', handleSkip);
  }

  return () => {
    openBtn.removeEventListener('click', handleOpen);
    if (skipBtn) {
      skipBtn.removeEventListener('click', handleSkip);
    }
  };
}
