import { RECIPIENT_CONFIG } from '../config/recipient.js';
import { getMediaById, MEDIA_ITEMS } from '../data/mediaManifest.js';
import { soundEngine } from '../utils/audio.js';
import { triggerCelebrationBurst } from '../utils/celebration.js';
import {
  openClosingSheet,
  openCouponsSheet,
  openDreamsSheet,
  openOpenWhenSheet,
  openReasonsSheet,
  openWishCakeSheet,
  openWorryReleaseSheet,
} from './sheets/interactiveSheets.js';
import { openMediaLightbox, openMemoriesSheet } from './sheets/memoriesSheet.js';
import { openMessagesSheet } from './sheets/messagesSheet.js';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'memories', label: 'Photos & Videos' },
  { id: 'messages', label: 'Messages' },
  { id: 'wishes', label: 'Wishes' },
  { id: 'play', label: 'Play' },
];

export function mountHome(root) {
  let activeFilter = 'all';

  const screen = document.createElement('section');
  screen.className = 'notes-screen';
  screen.setAttribute('aria-label', 'Birthday scrapbook home');

  const heroPhoto = getMediaById('mem-14');
  const portraitPhoto = getMediaById('mem-13');
  const peekPhotos = [getMediaById('mem-01'), getMediaById('mem-06'), getMediaById('mem-15')];
  const highlightVideo = getMediaById('vid-01');

  const tiles = [
    {
      id: 'hero',
      categories: ['all', 'memories'],
      className: 'bento-tile span-2 tile-hero',
      html: `
        <div class="tile-hero-copy">
          <span class="tile-hero-badge">${RECIPIENT_CONFIG.heroBadge}</span>
          <h2 class="tile-hero-title">${RECIPIENT_CONFIG.heroTitle}</h2>
          <p class="tile-hero-sub">${RECIPIENT_CONFIG.heroSubtitle}</p>
        </div>
        <div class="tile-hero-img-wrap" style="width:94px; height:112px; border-radius:20px; overflow:hidden; flex-shrink:0; border:2px solid rgba(255,255,255,0.85); box-shadow:0 8px 18px rgba(30,36,56,0.14);">
          <img src="${heroPhoto.src}" alt="${heroPhoto.caption}" style="width:100%; height:100%; object-fit:cover; display:block;" />
        </div>
      `,
      onClick: () => openMemoriesSheet('all'),
    },
    {
      id: 'memories',
      categories: ['all', 'memories'],
      className: 'bento-tile span-2 tile-memories',
      html: `
        <div class="tile-memories-inner" style="display:flex; align-items:center; justify-content:space-between; gap:12px; padding:18px 18px 18px 20px;">
          <div>
            <div class="tile-memories-title" style="font-size:18px; font-weight:700; color:#1e2438;">Memories & Reels</div>
            <div class="tile-memories-sub" style="font-size:12.5px; color:rgba(30,36,56,0.7); margin:3px 0 8px;">
              All ${MEDIA_ITEMS.length} moments in one gallery
            </div>
            <div class="tile-memories-pills" style="display:flex; gap:6px; flex-wrap:wrap;">
              <span class="mini-glass-tag" style="background:rgba(255,255,255,0.9); color:#1e2438; border:none; padding:4px 9px; border-radius:999px; font-size:11px; font-weight:600;">16 Photos</span>
              <span class="mini-glass-tag" style="background:#f7f09b; color:#1e2438; border:none; padding:4px 9px; border-radius:999px; font-size:11px; font-weight:600;">2 Videos</span>
            </div>
          </div>
          <div style="display:flex; align-items:center;">
            ${peekPhotos
              .map(
                (p, i) => `
              <div style="width:46px; height:58px; border-radius:12px; overflow:hidden; border:2px solid #fff; margin-left:${
                i === 0 ? 0 : -14
              }px; transform:rotate(${i === 0 ? -6 : i === 2 ? 6 : 0}deg); box-shadow:0 4px 10px rgba(0,0,0,0.12);">
                <img src="${p.src}" alt="" aria-hidden="true" style="width:100%; height:100%; object-fit:cover; display:block;" />
              </div>`
              )
              .join('')}
          </div>
        </div>
      `,
      onClick: () => openMemoriesSheet('all'),
    },
    {
      id: 'messages',
      categories: ['all', 'messages'],
      className: 'bento-tile tile-messages',
      html: `
        <div class="tile-blue-heading" style="font-size:16px; font-weight:700; color:#275894; margin-bottom:8px;">
          Friend Note 💬
        </div>
        <div class="tile-mini-bubble" style="background:rgba(255,255,255,0.82); border-radius:14px 14px 14px 4px; padding:9px 11px; font-size:12px; line-height:1.35; color:#1e2438;">
          “Assalamualaikum Fahad 🤍 Happy Birthday, bro!…”
        </div>
        <div class="tile-date-foot" style="margin-top:8px; font-size:11px; font-weight:600; color:rgba(30,36,56,0.58);">
          Tap to read · Dec 9
        </div>
      `,
      onClick: () => openMessagesSheet(),
    },
    {
      id: 'portrait',
      categories: ['all', 'memories'],
      className: 'bento-tile tall tile-portrait-feature',
      style: 'padding:0; min-height:200px;',
      html: `
        <img src="${portraitPhoto.src}" alt="${portraitPhoto.caption}" style="width:100%; height:100%; object-fit:cover; display:block;" />
        <div class="tile-portrait-feature-overlay" style="position:absolute; inset:0; background:linear-gradient(180deg, transparent 48%, rgba(16,22,42,0.78) 100%); display:flex; align-items:flex-end; padding:12px;">
          <span class="tile-portrait-feature-label" style="color:#fff; font-size:12.5px; font-weight:600; line-height:1.3;">
            Dressed like royalty ✦
          </span>
        </div>
      `,
      onClick: () => openMediaLightbox(portraitPhoto.id),
    },
    {
      id: 'dreams',
      categories: ['all', 'wishes'],
      className: 'bento-tile tile-dreams',
      html: `
        <div class="tile-pixel-title" style="font-family:var(--font-pixel); font-size:13px; color:#272519; margin-bottom:6px;">
          WISHES ✦
        </div>
        <p style="margin:0; font-size:12px; line-height:1.35; color:rgba(30,36,56,0.76);">
          Tap glowing stars & add your Dec 9 wish
        </p>
      `,
      onClick: () => openDreamsSheet(),
    },
    {
      id: 'video-reel',
      categories: ['all', 'memories'],
      className: 'bento-tile',
      style: 'padding:0; min-height:142px; background:#14192b;',
      html: `
        <video class="tile-preview-video" src="${highlightVideo.src}" poster="${highlightVideo.poster}" muted loop playsinline preload="metadata" style="width:100%; height:100%; object-fit:cover; display:block;"></video>
        <div style="position:absolute; inset:0; background:linear-gradient(180deg, rgba(10,14,26,0.1) 35%, rgba(10,14,26,0.78) 100%); display:flex; flex-direction:column; justify-content:space-between; padding:10px 12px;">
          <span style="align-self:flex-end; background:rgba(247,240,155,0.95); color:#252519; font-size:10px; font-weight:700; padding:3px 8px; border-radius:999px;">▶ Sound On</span>
          <span style="color:#fff; font-size:12.5px; font-weight:600;">Watch Reel 🕺</span>
        </div>
      `,
      onClick: () => openMediaLightbox(highlightVideo.id),
    },
    {
      id: 'openwhen',
      categories: ['all', 'messages'],
      className: 'bento-tile tile-openwhen',
      html: `
        <div class="tile-serif-display" style="font-family:var(--font-serif); font-size:21px; font-weight:600; line-height:1.15; color:#1e2438; margin-bottom:6px;">
          Open When…
        </div>
        <span style="font-size:12px; color:rgba(30,36,56,0.7);">4 sealed notes</span>
      `,
      onClick: () => openOpenWhenSheet(),
    },
    {
      id: 'cake',
      categories: ['all', 'wishes', 'play'],
      className: 'bento-tile tile-play-soft',
      html: `
        <div style="font-size:26px; margin-bottom:4px;" aria-hidden="true">🎂</div>
        <div class="tile-play-title" style="font-size:15px; font-weight:700; color:#1e2438;">Birthday Cake</div>
        <div class="tile-play-sub" style="font-size:12px; color:rgba(30,36,56,0.68);">Blow out candles</div>
      `,
      onClick: () => openWishCakeSheet(),
    },
    {
      id: 'reasons',
      categories: ['all', 'messages'],
      className: 'bento-tile tile-reasons',
      html: `
        <div style="font-size:15px; font-weight:700; color:#1e2438; margin-bottom:4px;">Real One Deck</div>
        <div style="font-size:12px; color:rgba(30,36,56,0.7);">5 appreciation cards</div>
      `,
      onClick: () => openReasonsSheet(),
    },
    {
      id: 'coupons',
      categories: ['all', 'play', 'wishes'],
      className: 'bento-tile tile-coupons',
      html: `
        <div style="font-size:15px; font-weight:700; color:#1e2438; margin-bottom:4px;">Coupons 🎟️</div>
        <div style="font-size:12px; color:rgba(30,36,56,0.7);">4 friend promises</div>
      `,
      onClick: () => openCouponsSheet(),
    },
    {
      id: 'plane',
      categories: ['all', 'play'],
      className: 'bento-tile span-2 tile-play-soft',
      style: 'display:flex; align-items:center; justify-content:space-between; gap:12px;',
      html: `
        <div>
          <div class="tile-play-title" style="font-size:15.5px; font-weight:700; color:#1e2438;">Paper Plane · Let It Go</div>
          <div class="tile-play-sub" style="font-size:12.5px; color:rgba(30,36,56,0.7);">Clear any stress before your new year</div>
        </div>
        <span style="font-size:26px;" aria-hidden="true">✈️</span>
      `,
      onClick: () => openWorryReleaseSheet(),
    },
  ];

  const render = () => {
    const visibleTiles = tiles.filter((t) => t.categories.includes(activeFilter));

    screen.innerHTML = `
      <div class="light-streaks" aria-hidden="true">
        <div class="light-streak s1"></div>
        <div class="light-streak s2"></div>
        <div class="light-streak s3"></div>
      </div>

      <div class="notes-scroll">
        <div class="notes-topbar">
          <button type="button" class="brand-burst-btn" aria-label="Trigger birthday confetti">
            <span style="font-size:22px;">✦</span>
          </button>
          <button type="button" class="top-glass-btn${soundEngine.isPlaying ? ' is-playing' : ''}" aria-label="${
      soundEngine.isPlaying ? 'Pause background music' : 'Play background music'
    }" aria-pressed="${soundEngine.isPlaying}">
            ${soundEngine.isPlaying ? '♫' : '♪'}
          </button>
        </div>

        <p class="notes-greeting">${RECIPIENT_CONFIG.greetingLine}</p>
        <div class="notes-title-row">
          <h1 class="notes-title">${RECIPIENT_CONFIG.recipientName}</h1>
          <span class="notes-title-serif">${RECIPIENT_CONFIG.birthdayDateLabel}</span>
        </div>

        <div class="filter-pills" role="tablist" aria-label="Filter scrapbook tiles">
          ${FILTERS.map(
            (f) => `
            <button
              type="button"
              role="tab"
              aria-selected="${activeFilter === f.id}"
              class="filter-pill${activeFilter === f.id ? ' is-active' : ''}"
              data-filter="${f.id}"
            >${f.label}</button>`
          ).join('')}
        </div>

        <div class="bento-grid">
          ${visibleTiles
            .map(
              (t) => `
            <button
              type="button"
              class="${t.className}"
              data-tile-id="${t.id}"
              ${t.style ? `style="${t.style}"` : ''}
            >${t.html}</button>`
            )
            .join('')}
        </div>
      </div>

      <div style="position:absolute; left:0; right:0; bottom:calc(18px + var(--safe-bottom)); display:flex; justify-content:center; pointer-events:none; z-index:8;">
        <button type="button" class="final-note-pill" style="pointer-events:auto; border:1px solid rgba(255,255,255,0.28); background:rgba(24,30,52,0.88); color:#fff; border-radius:999px; padding:11px 20px; font-size:13.5px; font-weight:600; box-shadow:0 12px 28px rgba(15,20,38,0.28); cursor:pointer;">
          Read Final Note ✦
        </button>
      </div>
    `;

    screen.querySelector('.brand-burst-btn').addEventListener('click', () => {
      soundEngine.playBirthdayChime();
      triggerCelebrationBurst({ confettiCount: 32, balloons: true });
    });

    screen.querySelector('.top-glass-btn').addEventListener('click', () => {
      soundEngine.toggleAmbient();
      render();
    });

    screen.querySelectorAll('.filter-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        activeFilter = pill.getAttribute('data-filter');
        soundEngine.playPop();
        render();
      });
    });

    screen.querySelectorAll('[data-tile-id]').forEach((btn) => {
      const id = btn.getAttribute('data-tile-id');
      const tile = tiles.find((t) => t.id === id);
      if (tile) {
        btn.addEventListener('click', tile.onClick);
      }
    });

    screen.querySelector('.final-note-pill').addEventListener('click', () => {
      openClosingSheet();
    });

    const previewVideo = screen.querySelector('.tile-preview-video');
    if (previewVideo) {
      previewVideo.play().catch(() => {});
    }
  };

  root.innerHTML = '';
  root.appendChild(screen);
  render();

  const unsubscribe = soundEngine.subscribe(() => {
    const btn = screen.querySelector('.top-glass-btn');
    if (btn) {
      btn.classList.toggle('is-playing', soundEngine.isPlaying);
      btn.setAttribute('aria-pressed', String(soundEngine.isPlaying));
      btn.textContent = soundEngine.isPlaying ? '♫' : '♪';
    }
  });

  return () => {
    unsubscribe();
    screen.querySelectorAll('video').forEach((v) => v.pause());
  };
}
