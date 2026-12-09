import { mountTapToOpen } from './views/tapToOpen.js';
import { mountStoryIntro } from './views/storyIntro.js';
import { mountHome } from './views/home.js';
import { closeActiveSheet } from './views/sheets/sheetManager.js';
import { soundEngine } from './utils/audio.js';

const screenRoot = document.getElementById('screen-root');
const appShell = document.getElementById('app-shell');

let cleanupCurrent = null;

function mountScreen(factory) {
  closeActiveSheet();
  if (typeof cleanupCurrent === 'function') {
    cleanupCurrent();
    cleanupCurrent = null;
  }
  cleanupCurrent = factory();
}

function goToHome() {
  appShell?.classList.add('act2-active');
  mountScreen(() => mountHome(screenRoot));
}

function goToStoryIntro() {
  appShell?.classList.remove('act2-active');
  mountScreen(() =>
    mountStoryIntro(screenRoot, {
      onComplete: goToHome,
    })
  );
}

function startApp() {
  appShell?.classList.remove('act2-active');
  mountScreen(() =>
    mountTapToOpen(screenRoot, {
      onOpen: goToStoryIntro,
      onSkip: goToHome,
    })
  );
}

window.addEventListener('beforeunload', () => {
  soundEngine.stopAmbient();
});

startApp();
