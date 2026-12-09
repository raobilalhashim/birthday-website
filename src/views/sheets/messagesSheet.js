import { ENCOURAGEMENT_STRIP, FRIEND_CHAT_MESSAGES } from '../../data/content.js';
import { RECIPIENT_CONFIG } from '../../config/recipient.js';
import { soundEngine } from '../../utils/audio.js';
import { openSheet } from './sheetManager.js';

export function openMessagesSheet() {
  openSheet({
    title: `From ${RECIPIENT_CONFIG.senderName}`,
    renderBody(bodyEl) {
      let visibleCount = 1;
      let timerId = null;

      const render = () => {
        const shown = FRIEND_CHAT_MESSAGES.slice(0, visibleCount);
        const allShown = visibleCount >= FRIEND_CHAT_MESSAGES.length;

        bodyEl.innerHTML = `
          <div style="display:flex; flex-direction:column; gap:10px; padding-top:4px;">
            ${shown
              .map(
                (msg) => `
              <div style="align-self:flex-start; max-width:88%; background:#eef4ff; border:1px solid rgba(39,88,148,0.14); color:#1e2438; padding:12px 15px; border-radius:18px 18px 18px 6px; font-size:14.5px; line-height:1.48; box-shadow:0 4px 12px rgba(39,88,148,0.06);">
                ${msg.text}
              </div>`
              )
              .join('')}

            ${
              !allShown
                ? `<div style="display:flex; gap:8px; margin-top:4px;">
                     <button type="button" class="msg-next-btn" style="border:0; background:#275894; color:#fff; border-radius:999px; padding:9px 16px; font-size:13px; font-weight:600; cursor:pointer;">Next message →</button>
                     <button type="button" class="msg-all-btn" style="border:1px solid rgba(30,36,56,0.16); background:transparent; color:#1e2438; border-radius:999px; padding:9px 14px; font-size:13px; font-weight:500; cursor:pointer;">Show all</button>
                   </div>`
                : `<div style="margin-top:10px; padding-top:12px; border-top:1px dashed rgba(30,36,56,0.14);">
                     <p style="margin:0 0 8px; font-size:11.5px; font-weight:600; text-transform:uppercase; letter-spacing:0.06em; color:rgba(30,36,56,0.55);">
                       Quick reminders
                     </p>
                     <div style="display:flex; gap:8px; overflow-x:auto; padding-bottom:4px; scrollbar-width:none;">
                       ${ENCOURAGEMENT_STRIP.map(
                         (card) => `
                         <div style="flex:0 0 auto; background:#f7f09b; color:#272519; padding:10px 14px; border-radius:16px; font-size:13px; font-weight:600;">
                           ${card}
                         </div>`
                       ).join('')}
                     </div>
                   </div>`
            }
          </div>
        `;

        const nextBtn = bodyEl.querySelector('.msg-next-btn');
        const allBtn = bodyEl.querySelector('.msg-all-btn');

        if (nextBtn) {
          nextBtn.addEventListener('click', () => {
            soundEngine.playPop();
            visibleCount = Math.min(FRIEND_CHAT_MESSAGES.length, visibleCount + 1);
            render();
            bodyEl.scrollTop = bodyEl.scrollHeight;
          });
        }
        if (allBtn) {
          allBtn.addEventListener('click', () => {
            soundEngine.playPop();
            visibleCount = FRIEND_CHAT_MESSAGES.length;
            render();
            bodyEl.scrollTop = bodyEl.scrollHeight;
          });
        }
      };

      render();

      timerId = window.setTimeout(() => {
        if (visibleCount === 1) {
          visibleCount = 2;
          render();
        }
      }, 900);

      return () => {
        if (timerId) window.clearTimeout(timerId);
      };
    },
  });
}
