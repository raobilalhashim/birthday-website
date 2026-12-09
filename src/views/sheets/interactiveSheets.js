import {
  BIRTHDAY_COUPONS,
  CLOSING_NOTE,
  OPEN_WHEN_NOTES,
  REASONS_DECK,
  STAR_WISHES,
} from '../../data/content.js';
import { CLOSING_COLLAGE_IDS, getMediaById } from '../../data/mediaManifest.js';
import { soundEngine } from '../../utils/audio.js';
import { triggerCelebrationBurst } from '../../utils/celebration.js';
import {
  addCustomWish,
  getCustomWishes,
  getRedeemedCoupons,
  saveRedeemedCoupon,
} from '../../utils/device.js';
import { openMediaLightbox } from './memoriesSheet.js';
import { openSheet } from './sheetManager.js';

export function openDreamsSheet() {
  openSheet({
    title: 'Birthday Wishes & Stars',
    dark: true,
    renderBody(bodyEl) {
      let selectedId = STAR_WISHES[0].id;

      const render = () => {
        const allWishes = [...STAR_WISHES, ...getCustomWishes()];
        const active = allWishes.find((w) => w.id === selectedId) || allWishes[0];

        bodyEl.innerHTML = `
          <p style="margin:0 0 12px; font-size:13px; color:rgba(255,255,255,0.72);">
            Tap a glowing star to reveal a birthday wish for your next chapter.
          </p>
          <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:14px;">
            ${allWishes
              .map(
                (w) => `
              <button type="button" data-wish-id="${w.id}" style="border:1px solid ${
                  w.id === active.id ? '#f7f09b' : 'rgba(255,255,255,0.2)'
                }; background:${
                  w.id === active.id ? 'rgba(247,240,155,0.2)' : 'rgba(255,255,255,0.07)'
                }; color:#fff; border-radius:999px; padding:8px 13px; font-size:12.5px; font-weight:600; cursor:pointer;">
                ✦ ${w.label}
              </button>`
              )
              .join('')}
          </div>
          <div style="background:rgba(255,255,255,0.08); border:1px solid rgba(255,255,255,0.16); border-radius:20px; padding:16px; margin-bottom:16px;">
            <div style="font-size:11px; text-transform:uppercase; letter-spacing:0.08em; color:#f7f09b; margin-bottom:6px;">
              ${active.label}
            </div>
            <p style="margin:0; font-size:15px; line-height:1.5; color:#fff;">${active.wish}</p>
          </div>
          <form class="add-wish-form" style="display:flex; gap:8px;">
            <input type="text" maxlength="140" placeholder="Add your own Dec 9 wish (saved locally)..." aria-label="Add your own birthday wish" style="flex:1; min-width:0; border-radius:999px; border:1px solid rgba(255,255,255,0.22); background:rgba(255,255,255,0.08); color:#fff; padding:10px 14px; font-size:13px; outline:none;" />
            <button type="submit" style="border:0; background:#f7f09b; color:#252519; border-radius:999px; padding:0 16px; font-size:13px; font-weight:700; cursor:pointer;">Add</button>
          </form>
        `;

        bodyEl.querySelectorAll('[data-wish-id]').forEach((btn) => {
          btn.addEventListener('click', () => {
            soundEngine.playPop();
            selectedId = btn.getAttribute('data-wish-id');
            render();
          });
        });

        const form = bodyEl.querySelector('.add-wish-form');
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const input = form.querySelector('input');
          const val = input.value.trim();
          if (!val) return;
          const updated = addCustomWish(val);
          if (updated.length) {
            selectedId = updated[updated.length - 1].id;
          }
          soundEngine.playBirthdayChime();
          render();
        });
      };

      render();
    },
  });
}

export function openOpenWhenSheet() {
  openSheet({
    title: 'Open When…',
    renderBody(bodyEl) {
      const openedIds = new Set();

      const render = () => {
        bodyEl.innerHTML = `
          <div style="display:flex; flex-direction:column; gap:10px;">
            ${OPEN_WHEN_NOTES.map((item) => {
              const isOpen = openedIds.has(item.id);
              return `
                <button type="button" data-ow-id="${item.id}" style="text-align:left; border:1px solid rgba(30,36,56,0.1); background:${item.color}; border-radius:20px; padding:14px 16px; cursor:pointer; color:#1e2438;">
                  <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
                    <span style="font-weight:700; font-size:14.5px;">${item.prompt}</span>
                    <span style="font-size:12px; opacity:0.65;">${isOpen ? 'Opened ✦' : 'Tap to open'}</span>
                  </div>
                  ${
                    isOpen
                      ? `<p style="margin:10px 0 0; font-size:14px; line-height:1.5; color:rgba(30,36,56,0.86);">${item.note}</p>`
                      : ''
                  }
                </button>
              `;
            }).join('')}
          </div>
        `;

        bodyEl.querySelectorAll('[data-ow-id]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-ow-id');
            if (openedIds.has(id)) {
              openedIds.delete(id);
            } else {
              openedIds.add(id);
              soundEngine.playPop();
            }
            render();
          });
        });
      };

      render();
    },
  });
}

export function openReasonsSheet() {
  openSheet({
    title: 'Reasons You’re a Real One',
    renderBody(bodyEl) {
      let idx = 0;

      const render = () => {
        bodyEl.innerHTML = `
          <div style="background:linear-gradient(155deg, #f3eeff 0%, #e5eeff 100%); border:1px solid rgba(39,88,148,0.16); border-radius:24px; padding:24px 20px; text-align:center; min-height:170px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:12px; margin-bottom:14px;">
            <span style="font-size:11px; font-weight:700; letter-spacing:0.08em; text-transform:uppercase; color:#275894;">
              Card ${idx + 1} of ${REASONS_DECK.length}
            </span>
            <p style="margin:0; font-family:var(--font-serif); font-size:24px; line-height:1.3; color:#1e2438;">
              “${REASONS_DECK[idx]}”
            </p>
          </div>
          <div style="display:flex; gap:10px;">
            <button type="button" class="reason-next" style="flex:1; border:0; background:#275894; color:#fff; border-radius:999px; padding:12px 16px; font-size:14px; font-weight:600; cursor:pointer;">Next card →</button>
            <button type="button" class="reason-shuffle" style="border:1px solid rgba(30,36,56,0.18); background:#fff; color:#1e2438; border-radius:999px; padding:12px 16px; font-size:14px; font-weight:600; cursor:pointer;">Shuffle</button>
          </div>
        `;

        bodyEl.querySelector('.reason-next').addEventListener('click', () => {
          soundEngine.playPop();
          idx = (idx + 1) % REASONS_DECK.length;
          render();
        });
        bodyEl.querySelector('.reason-shuffle').addEventListener('click', () => {
          soundEngine.playPop();
          idx = Math.floor(Math.random() * REASONS_DECK.length);
          render();
        });
      };

      render();
    },
  });
}

export function openWishCakeSheet() {
  openSheet({
    title: 'Make a Dec 9 Wish',
    dark: true,
    renderBody(bodyEl) {
      let blown = false;

      const render = () => {
        bodyEl.innerHTML = `
          <div style="text-align:center; padding:14px 8px 10px;">
            <div style="position:relative; display:inline-flex; flex-direction:column; align-items:center; margin:14px 0 18px;">
              <div style="display:flex; gap:14px; margin-bottom:-4px; z-index:2;">
                ${[0, 1, 2]
                  .map(
                    () => `
                  <div style="display:flex; flex-direction:column; align-items:center;">
                    <span style="width:12px; height:18px; border-radius:50% 50% 40% 40%; background:${
                      blown ? 'transparent' : 'radial-gradient(circle at 50% 65%, #fff5a8, #ff8f2b)'
                    }; box-shadow:${
                      blown ? 'none' : '0 0 14px rgba(255, 175, 60, 0.85)'
                    }; transition:all 0.3s ease;"></span>
                    <span style="width:8px; height:26px; border-radius:4px; background:linear-gradient(#f7f09b, #f0b8c8);"></span>
                  </div>`
                  )
                  .join('')}
              </div>
              <div style="width:150px; height:32px; border-radius:18px 18px 8px 8px; background:linear-gradient(180deg, #fff6e6, #f5d8b8); border-bottom:4px solid #e6b29a;"></div>
              <div style="width:172px; height:42px; border-radius:10px 10px 20px 20px; background:linear-gradient(180deg, #8aaef2, #5f86d6); box-shadow:0 10px 26px rgba(0,0,0,0.35);"></div>
            </div>

            <h3 style="margin:0 0 6px; font-family:var(--font-serif); font-size:26px; color:#fff;">
              ${blown ? 'Wish locked in! 🎉' : 'Close your eyes & blow out the candles'}
            </h3>
            <p style="margin:0 0 18px; font-size:13.5px; color:rgba(255,255,255,0.72);">
              ${
                blown
                  ? 'Happy December 9! May this next year bring you everything you’re working toward.'
                  : 'Tap the button below to blow out the candles.'
              }
            </p>

            <button type="button" class="cake-action-btn" style="border:0; background:${
              blown ? 'rgba(255,255,255,0.16)' : '#f7f09b'
            }; color:${
              blown ? '#fff' : '#252519'
            }; border-radius:999px; padding:12px 24px; font-size:14px; font-weight:700; cursor:pointer;">
              ${blown ? 'Relight candles 🕯️' : 'Blow out candles 🌬️'}
            </button>
          </div>
        `;

        bodyEl.querySelector('.cake-action-btn').addEventListener('click', () => {
          blown = !blown;
          if (blown) {
            soundEngine.playBirthdayChime();
            triggerCelebrationBurst({ confettiCount: 44, balloons: true });
          } else {
            soundEngine.playPop();
          }
          render();
        });
      };

      render();
    },
  });
}

export function openCouponsSheet() {
  openSheet({
    title: 'Birthday Coupons',
    renderBody(bodyEl) {
      let redeemed = getRedeemedCoupons();

      const render = () => {
        bodyEl.innerHTML = `
          <p style="margin:0 0 12px; font-size:13px; color:rgba(30,36,56,0.68);">
            Screenshot or show a claimed coupon whenever you’re ready to redeem it. Claimed state saves on this device.
          </p>
          <div style="display:flex; flex-direction:column; gap:10px;">
            ${BIRTHDAY_COUPONS.map((cp) => {
              const isClaimed = redeemed.includes(cp.id);
              return `
                <div style="border:1.5px dashed ${
                  isClaimed ? 'rgba(30,36,56,0.2)' : '#275894'
                }; background:${
                  isClaimed ? '#f3f5fa' : '#fffdf0'
                }; border-radius:20px; padding:14px 16px; display:flex; align-items:center; justify-content:space-between; gap:12px;">
                  <div>
                    <span style="display:inline-block; font-size:10.5px; font-weight:700; text-transform:uppercase; letter-spacing:0.06em; color:#275894; margin-bottom:4px;">
                      ${cp.tag}
                    </span>
                    <div style="font-weight:700; font-size:15px; color:#1e2438;">${cp.title}</div>
                    <div style="font-size:12.5px; color:rgba(30,36,56,0.72); margin-top:2px;">${cp.desc}</div>
                  </div>
                  <button type="button" data-cp-id="${cp.id}" ${
                    isClaimed ? 'disabled' : ''
                  } style="flex:0 0 auto; border:0; background:${
                    isClaimed ? 'rgba(30,36,56,0.1)' : '#275894'
                  }; color:${
                    isClaimed ? 'rgba(30,36,56,0.55)' : '#fff'
                  }; border-radius:999px; padding:8px 14px; font-size:12.5px; font-weight:700; cursor:${
                    isClaimed ? 'default' : 'pointer'
                  };">
                    ${isClaimed ? 'Claimed ✓' : 'Claim'}
                  </button>
                </div>
              `;
            }).join('')}
          </div>
        `;

        bodyEl.querySelectorAll('[data-cp-id]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-cp-id');
            redeemed = saveRedeemedCoupon(id);
            soundEngine.playBirthdayChime();
            triggerCelebrationBurst({ confettiCount: 24 });
            render();
          });
        });
      };

      render();
    },
  });
}

export function openWorryReleaseSheet() {
  openSheet({
    title: 'Let It Go · Paper Plane',
    renderBody(bodyEl) {
      let launched = false;

      const render = () => {
        bodyEl.innerHTML = `
          <p style="margin:0 0 12px; font-size:13.5px; color:rgba(30,36,56,0.72);">
            Leave any stress from the past year behind. Nothing you type here is saved or sent anywhere.
          </p>
          ${
            launched
              ? `<div style="text-align:center; padding:26px 14px; background:#eef4ff; border-radius:22px;">
                   <div style="font-size:38px; margin-bottom:8px;">✈️</div>
                   <div style="font-weight:700; font-size:16px; color:#1e2438;">Cleared & sent into the sky.</div>
                   <p style="margin:6px 0 16px; font-size:13px; color:rgba(30,36,56,0.7);">Fresh slate for your new year.</p>
                   <button type="button" class="plane-reset" style="border:0; background:#275894; color:#fff; border-radius:999px; padding:9px 18px; font-size:13px; font-weight:600; cursor:pointer;">Fold another</button>
                 </div>`
              : `<form class="plane-form" style="display:flex; flex-direction:column; gap:10px;">
                   <textarea rows="3" maxlength="220" placeholder="Type something you're ready to let go of..." aria-label="Type something to let go of" style="width:100%; border-radius:18px; border:1px solid rgba(30,36,56,0.18); padding:12px 14px; font-family:inherit; font-size:14px; resize:none; outline:none;"></textarea>
                   <button type="submit" style="border:0; background:#275894; color:#fff; border-radius:999px; padding:12px 18px; font-size:14px; font-weight:600; cursor:pointer;">Fold & launch ✈️</button>
                 </form>`
          }
        `;

        const form = bodyEl.querySelector('.plane-form');
        if (form) {
          form.addEventListener('submit', (e) => {
            e.preventDefault();
            launched = true;
            soundEngine.playPop();
            render();
          });
        }
        const resetBtn = bodyEl.querySelector('.plane-reset');
        if (resetBtn) {
          resetBtn.addEventListener('click', () => {
            launched = false;
            render();
          });
        }
      };

      render();
    },
  });
}

export function openClosingSheet() {
  openSheet({
    title: 'Final Note · Dec 9',
    renderBody(bodyEl) {
      const collage = CLOSING_COLLAGE_IDS.map((id) => getMediaById(id));

      bodyEl.innerHTML = `
        <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:6px; margin-bottom:16px;">
          ${collage
            .map(
              (item) => `
            <button type="button" data-lb-id="${item.id}" style="border:0; padding:0; border-radius:12px; overflow:hidden; aspect-ratio:1/1; cursor:pointer; background:#e5ecf8;">
              <img src="${item.src}" alt="${item.caption}" style="width:100%; height:100%; object-fit:cover; display:block;" />
            </button>`
            )
            .join('')}
        </div>
        <h3 style="margin:0 0 10px; font-family:var(--font-serif); font-size:27px; color:#1e2438;">
          ${CLOSING_NOTE.heading}
        </h3>
        ${CLOSING_NOTE.paragraphs
          .map(
            (p) =>
              `<p style="margin:0 0 12px; font-size:14.5px; line-height:1.6; color:rgba(30,36,56,0.85);">${p}</p>`
          )
          .join('')}
        <p style="margin:14px 0 16px; font-family:var(--font-hand); font-size:22px; color:#275894;">
          ${CLOSING_NOTE.signOff}
        </p>
        <button type="button" class="closing-burst-btn" style="width:100%; border:0; background:#f7f09b; color:#272519; border-radius:999px; padding:12px 16px; font-size:14px; font-weight:700; cursor:pointer;">
          Celebrate Dec 9 🎉
        </button>
      `;

      bodyEl.querySelectorAll('[data-lb-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          openMediaLightbox(btn.getAttribute('data-lb-id'));
        });
      });

      bodyEl.querySelector('.closing-burst-btn').addEventListener('click', () => {
        soundEngine.playBirthdayChime();
        triggerCelebrationBurst({ confettiCount: 48, balloons: true });
      });
    },
  });
}
