import { MEDIA_ITEMS } from '../../data/mediaManifest.js';
import { prefersReducedMotion } from '../../utils/device.js';
import { openSheet } from './sheetManager.js';

export function openMediaLightbox(startId) {
  let index = Math.max(
    0,
    MEDIA_ITEMS.findIndex((m) => m.id === startId)
  );

  const overlay = document.createElement('div');
  overlay.className = 'lightbox-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Media viewer');
  overlay.style.cssText = `
    position: absolute;
    inset: 0;
    z-index: 60;
    background: rgba(8, 10, 18, 0.94);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: calc(16px + var(--safe-top)) 16px calc(22px + var(--safe-bottom));
    color: #fff;
  `;

  const renderSlide = () => {
    const item = MEDIA_ITEMS[index];
    const mediaHtml =
      item.type === 'video'
        ? `<video src="${item.src}" poster="${item.poster || ''}" controls autoplay playsinline style="max-width:100%; max-height:64vh; border-radius:18px; background:#000; outline:none;"></video>`
        : `<img src="${item.src}" alt="${item.caption}" style="max-width:100%; max-height:64vh; object-fit:contain; border-radius:18px; box-shadow:0 16px 40px rgba(0,0,0,0.45);" />`;

    overlay.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between; gap:10px;">
        <span style="font-size:12px; color:rgba(255,255,255,0.7); background:rgba(255,255,255,0.1); padding:5px 11px; border-radius:999px;">
          ${index + 1} / ${MEDIA_ITEMS.length} · ${item.tag}
        </span>
        <button type="button" class="lb-close" aria-label="Close media viewer" style="width:36px; height:36px; border-radius:50%; border:0; background:rgba(255,255,255,0.14); color:#fff; font-size:16px; cursor:pointer;">✕</button>
      </div>
      <div style="flex:1; display:flex; align-items:center; justify-content:center; padding:12px 0; overflow:hidden;">
        ${mediaHtml}
      </div>
      <div style="display:flex; flex-direction:column; gap:12px; align-items:center;">
        <p style="margin:0; text-align:center; font-size:14px; color:rgba(255,255,255,0.9); max-width:320px;">
          ${item.caption}
        </p>
        <div style="display:flex; gap:12px;">
          <button type="button" class="lb-prev" aria-label="Previous item" style="padding:9px 18px; border-radius:999px; border:1px solid rgba(255,255,255,0.22); background:rgba(255,255,255,0.08); color:#fff; cursor:pointer; font-size:13px;">← Prev</button>
          <button type="button" class="lb-next" aria-label="Next item" style="padding:9px 18px; border-radius:999px; border:1px solid rgba(255,255,255,0.22); background:rgba(255,255,255,0.08); color:#fff; cursor:pointer; font-size:13px;">Next →</button>
        </div>
      </div>
    `;

    overlay.querySelector('.lb-close').addEventListener('click', close);
    overlay.querySelector('.lb-prev').addEventListener('click', () => {
      index = (index - 1 + MEDIA_ITEMS.length) % MEDIA_ITEMS.length;
      renderSlide();
    });
    overlay.querySelector('.lb-next').addEventListener('click', () => {
      index = (index + 1) % MEDIA_ITEMS.length;
      renderSlide();
    });
  };

  const onKey = (e) => {
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') {
      index = (index - 1 + MEDIA_ITEMS.length) % MEDIA_ITEMS.length;
      renderSlide();
    }
    if (e.key === 'ArrowRight') {
      index = (index + 1) % MEDIA_ITEMS.length;
      renderSlide();
    }
  };

  const close = () => {
    const vid = overlay.querySelector('video');
    if (vid) {
      vid.pause();
      vid.src = '';
    }
    window.removeEventListener('keydown', onKey);
    overlay.remove();
  };

  const shell = document.getElementById('app-shell') || document.body;
  shell.appendChild(overlay);
  window.addEventListener('keydown', onKey);
  renderSlide();
}

export function openMemoriesSheet(initialFilter = 'all') {
  let activeFilter = initialFilter;
  let driftMode = false;

  openSheet({
    title: 'Memories · Dec 9',
    renderBody(bodyEl) {
      const reduced = prefersReducedMotion();

      const getFiltered = () => {
        if (activeFilter === 'all') return MEDIA_ITEMS;
        if (activeFilter === 'photos') return MEDIA_ITEMS.filter((m) => m.type === 'image');
        return MEDIA_ITEMS.filter((m) => m.category === activeFilter);
      };

      const render = () => {
        const items = getFiltered();
        const filters = [
          { id: 'all', label: `All (${MEDIA_ITEMS.length})` },
          { id: 'photos', label: 'Photos (16)' },
          { id: 'videos', label: 'Videos (2)' },
          { id: 'festival', label: 'Lahore ’26' },
          { id: 'tradition', label: 'Tradition' },
        ];

        bodyEl.innerHTML = `
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:10px; flex-wrap:wrap;">
            <div style="display:flex; gap:6px; overflow-x:auto; padding-bottom:4px; scrollbar-width:none;">
              ${filters
                .map(
                  (f) => `
                <button type="button" data-filter="${f.id}" style="flex:0 0 auto; border:1px solid ${
                    activeFilter === f.id ? '#275894' : 'rgba(30,36,56,0.14)'
                  }; background:${
                    activeFilter === f.id ? '#275894' : 'rgba(30,36,56,0.05)'
                  }; color:${
                    activeFilter === f.id ? '#fff' : '#1e2438'
                  }; border-radius:999px; padding:6px 12px; font-size:12px; font-weight:600; cursor:pointer;">
                  ${f.label}
                </button>`
                )
                .join('')}
            </div>
            ${
              !reduced
                ? `<button type="button" class="drift-toggle-btn" style="border:1px solid rgba(39,88,148,0.28); background:${
                    driftMode ? '#f7f09b' : '#eef4ff'
                  }; color:#1e2438; border-radius:999px; padding:6px 11px; font-size:11.5px; font-weight:600; cursor:pointer;">
                    ${driftMode ? '✦ Drift On' : '✦ Drift'}
                  </button>`
                : ''
            }
          </div>

          <div class="memories-grid" style="display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:10px;">
            ${items
              .map((item, idx) => {
                const tilt = driftMode ? (idx % 2 === 0 ? -1.8 : 1.8) : 0;
                return `
                  <button
                    type="button"
                    class="memory-card-btn"
                    data-id="${item.id}"
                    style="position:relative; border:1px solid rgba(30,36,56,0.1); border-radius:18px; overflow:hidden; background:#f4f6fc; padding:0; cursor:pointer; text-align:left; transform:rotate(${tilt}deg); transition:transform 0.25s ease;"
                  >
                    <div style="position:relative; aspect-ratio:4/5; width:100%; overflow:hidden; background:#dfe6f6;">
                      ${
                        item.type === 'video'
                          ? `<video src="${item.src}" poster="${item.poster || ''}" muted loop playsinline preload="metadata" style="width:100%; height:100%; object-fit:cover; display:block;"></video>
                             <span style="position:absolute; top:8px; right:8px; background:rgba(15,20,38,0.75); color:#fff; font-size:10.5px; font-weight:600; padding:4px 8px; border-radius:999px;">▶ Video</span>`
                          : `<img src="${item.src}" alt="${item.caption}" loading="lazy" style="width:100%; height:100%; object-fit:cover; display:block;" />`
                      }
                      <span style="position:absolute; left:8px; bottom:8px; background:rgba(255,255,255,0.88); color:#1e2438; font-size:10px; font-weight:600; padding:3px 8px; border-radius:999px;">
                        ${item.tag}
                      </span>
                    </div>
                  </button>
                `;
              })
              .join('')}
          </div>
        `;

        bodyEl.querySelectorAll('[data-filter]').forEach((btn) => {
          btn.addEventListener('click', () => {
            activeFilter = btn.getAttribute('data-filter');
            render();
          });
        });

        const driftBtn = bodyEl.querySelector('.drift-toggle-btn');
        if (driftBtn) {
          driftBtn.addEventListener('click', () => {
            driftMode = !driftMode;
            render();
          });
        }

        bodyEl.querySelectorAll('.memory-card-btn').forEach((card) => {
          card.addEventListener('click', () => {
            openMediaLightbox(card.getAttribute('data-id'));
          });
        });

        // Auto-play muted video previews only when visible
        bodyEl.querySelectorAll('video').forEach((v) => {
          v.play().catch(() => {});
        });
      };

      render();

      return () => {
        bodyEl.querySelectorAll('video').forEach((v) => {
          v.pause();
        });
      };
    },
  });
}
