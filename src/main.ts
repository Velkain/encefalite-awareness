import './styles.css';
import { BrainExperience } from './modules/BrainExperience';
import { initScrollStory } from './modules/scrollStory';
import { initUI } from './modules/ui';

const canvas = document.querySelector<HTMLCanvasElement>('#brain-canvas');
const webglRoot = document.querySelector<HTMLElement>('#webgl-root');
const loading = document.querySelector<HTMLElement>('#loading3d');

if (!canvas || !webglRoot) {
  throw new Error('Canvas 3D não encontrado.');
}

const brain = new BrainExperience(canvas, webglRoot);
const reducedAtStart = matchMedia('(prefers-reduced-motion: reduce)').matches;
const story = initScrollStory(brain, reducedAtStart ? 'reduced' : 'full');
const ui = initUI(brain, mode => story.setMotionMode(mode));

const loadingLabel = document.querySelector<HTMLElement>('#loading-label');
const loadingProgress = document.querySelector<HTMLElement>('#model-load-progress');
const loadingPercent = document.querySelector<HTMLElement>('#model-load-percent');

brain.loadOptionalModel(({ ratio, loaded }) => {
  const percent = ratio > 0 ? Math.round(ratio * 100) : Math.min(95, Math.round((loaded / 3_851_744) * 100));
  if (loadingProgress) loadingProgress.style.transform = `scaleX(${percent / 100})`;
  if (loadingPercent) loadingPercent.textContent = `${percent}%`;
}).then(mode => {
  const modelCredit = document.querySelector<HTMLElement>('#model-credit');
  if (modelCredit) modelCredit.hidden = mode !== 'sketchfab';
  document.body.dataset.brainModel = mode;

  if (loadingLabel) {
    loadingLabel.textContent = mode === 'sketchfab'
      ? 'Human Brain · 3DRT STUDIOS pronto'
      : mode === 'external'
        ? 'Modelo anatômico local pronto'
        : 'Cérebro 3D interativo pronto';
  }
  if (loadingProgress) loadingProgress.style.transform = 'scaleX(1)';
  if (loadingPercent) loadingPercent.textContent = '100%';

  if (loading) setTimeout(() => loading.classList.add('is-hidden'), 700);
  story.refresh();
});

window.addEventListener('beforeunload', () => {
  ui.destroy();
  story.destroy();
  brain.dispose();
});
