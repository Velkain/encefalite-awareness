import type { BrainExperience } from './BrainExperience';
import type { MotionMode, MeningeMode, ScanAxis } from '../types';
import { brainRegions } from '../data/regions';
import { encephalitisQuiz, type QuizQuestion } from '../data/quiz';

function shuffled<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function initUI(brain: BrainExperience, onMotionChange: (mode: MotionMode) => void) {
  const body = document.body;
  const menu = document.querySelector<HTMLElement>('#site-menu');
  const menuToggle = document.querySelector<HTMLButtonElement>('#menu-toggle');
  const menuClose = document.querySelector<HTMLButtonElement>('#menu-close');
  const topbar = document.querySelector<HTMLElement>('.topbar');
  const progress = document.querySelector<HTMLElement>('#page-progress-fill');
  const chapterNumber = document.querySelector<HTMLElement>('#chapter-number');
  const chapterTitle = document.querySelector<HTMLElement>('#chapter-title');
  const motionToggle = document.querySelector<HTMLButtonElement>('#motion-toggle');
  const enterExplore = document.querySelector<HTMLButtonElement>('#enter-explore');
  const finalExploreButton = document.querySelector<HTMLButtonElement>('#final-explore-button');
  const resetCamera = document.querySelector<HTMLButtonElement>('#reset-camera');
  const regionButtons = document.querySelector<HTMLElement>('#region-buttons');
  const regionName = document.querySelector<HTMLElement>('#region-name');
  const regionDescription = document.querySelector<HTMLElement>('#region-description');
  const regionFunctions = document.querySelector<HTMLElement>('#region-functions');
  const dragHint = document.querySelector<HTMLElement>('#drag-hint');
  const exploreSection = document.querySelector<HTMLElement>('#explore');
  const finalExploreSection = document.querySelector<HTMLElement>('#final-explore');
  const chapters = [...document.querySelectorAll<HTMLElement>('.chapter[data-chapter]')];
  const reducedBySystem = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let motionMode: MotionMode = reducedBySystem ? 'reduced' : 'full';
  let exploreOwner: HTMLElement | null = null;
  let ticking = false;

  function setMenu(open: boolean): void {
    if (!menu || !menuToggle) return;
    menu.hidden = !open;
    menuToggle.setAttribute('aria-expanded', String(open));
    body.classList.toggle('menu-open', open);
    if (open) menuClose?.focus();
  }

  menuToggle?.addEventListener('click', () => setMenu(Boolean(menu?.hidden ?? true)));
  menuClose?.addEventListener('click', () => setMenu(false));
  menu?.addEventListener('click', event => {
    if (event.target === menu) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      setMenu(false);
      setExploreMode(false);
    }
  });

  function setMotion(mode: MotionMode): void {
    motionMode = mode;
    body.classList.toggle('motion-reduced', mode === 'reduced');
    motionToggle?.setAttribute('aria-pressed', String(mode === 'reduced'));
    if (motionToggle) motionToggle.textContent = mode === 'reduced' ? 'Movimento completo' : 'Movimento reduzido';
    onMotionChange(mode);
    if (mode === 'reduced') setExploreMode(false);
  }
  motionToggle?.addEventListener('click', () => setMotion(motionMode === 'full' ? 'reduced' : 'full'));
  setMotion(motionMode);

  function setExploreMode(enabled: boolean, owner = exploreSection): void {
    if (motionMode === 'reduced' && enabled) return;
    const previousOwner = exploreOwner;
    exploreOwner?.classList.remove('explore-active');
    body.classList.toggle('explore-mode', enabled);
    if (enabled && owner) {
      exploreOwner = owner;
      owner.classList.add('explore-active');
      brain.setExplore(true);
      dragHint?.classList.add('is-visible');
      if (enterExplore && owner === exploreSection) enterExplore.textContent = 'Encerrar exploração';
      if (finalExploreButton && owner === finalExploreSection) finalExploreButton.textContent = 'Encerrar exploração';
    } else {
      brain.setExplore(false);
      if (previousOwner) brain.resetInteractionCamera(true, previousOwner === exploreSection ? 6.0 : 6.2);
      dragHint?.classList.remove('is-visible');
      if (enterExplore) enterExplore.textContent = 'Ativar exploração 3D';
      if (finalExploreButton) finalExploreButton.textContent = 'Explorar novamente';
      exploreOwner = null;
    }
  }

  enterExplore?.addEventListener('click', () => setExploreMode(exploreOwner !== exploreSection, exploreSection));
  finalExploreButton?.addEventListener('click', () => setExploreMode(exploreOwner !== finalExploreSection, finalExploreSection));
  resetCamera?.addEventListener('click', () => brain.resetView());

  function renderRegion(regionId: string): void {
    const region = brainRegions.find(item => item.id === regionId);
    if (!region) return;
    if (regionName) regionName.textContent = region.name;
    if (regionDescription) regionDescription.textContent = region.description;
    if (regionFunctions) regionFunctions.innerHTML = region.functions.map(item => `<span>${item}</span>`).join('');
    regionButtons?.querySelectorAll('button').forEach(button => {
      button.setAttribute('aria-pressed', String((button as HTMLButtonElement).dataset.region === regionId));
    });
  }

  brain.setRegionCallback(region => renderRegion(region.id));
  if (regionButtons) {
    brainRegions.forEach(region => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = region.name.replace('Lobo ', '');
      button.dataset.region = region.id;
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => {
        if (!exploreOwner) setExploreMode(true, exploreSection);
        brain.selectRegion(region.id);
        renderRegion(region.id);
      });
      regionButtons.append(button);
    });
  }

  document.querySelectorAll<HTMLButtonElement>('[data-meninge-mode]').forEach(button => {
    button.addEventListener('click', () => {
      const mode = button.dataset.meningeMode as MeningeMode;
      document.querySelectorAll<HTMLButtonElement>('[data-meninge-mode]').forEach(candidate => candidate.setAttribute('aria-pressed', String(candidate === button)));
      brain.setMeningeMode(mode);
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-scan-axis]').forEach(button => {
    button.addEventListener('click', () => {
      const axis = button.dataset.scanAxis as ScanAxis;
      document.querySelectorAll<HTMLButtonElement>('[data-scan-axis]').forEach(candidate => candidate.setAttribute('aria-pressed', String(candidate === button)));
      brain.setScanAxis(axis);
      brain.setScanVisible(true);
      brain.setScanProgress(0.5);
    });
  });

  document.querySelectorAll<HTMLElement>('[data-quiz]').forEach(quiz => {
    const stage = quiz.querySelector<HTMLElement>('#quiz-stage');
    const questionNode = quiz.querySelector<HTMLElement>('#quiz-question');
    const optionsNode = quiz.querySelector<HTMLElement>('#quiz-options');
    const feedback = quiz.querySelector<HTMLElement>('#quiz-feedback');
    const currentNode = quiz.querySelector<HTMLElement>('#quiz-current');
    const totalNode = quiz.querySelector<HTMLElement>('#quiz-total');
    const scoreNode = quiz.querySelector<HTMLElement>('#quiz-score');
    const nextButton = quiz.querySelector<HTMLButtonElement>('#quiz-next');
    const result = quiz.querySelector<HTMLElement>('#quiz-result');
    const resultScore = quiz.querySelector<HTMLElement>('#quiz-result-score');
    const resultTitle = quiz.querySelector<HTMLElement>('#quiz-result-title');
    const resultText = quiz.querySelector<HTMLElement>('#quiz-result-text');
    const restartButton = quiz.querySelector<HTMLButtonElement>('#quiz-restart');

    if (!stage || !questionNode || !optionsNode || !feedback || !nextButton || !result) return;

    let questions: QuizQuestion[] = [];
    let previousIds = new Set<string>();
    let currentIndex = 0;
    let score = 0;
    let answered = false;

    const chooseSet = (): QuizQuestion[] => {
      let pool = encephalitisQuiz.filter(question => !previousIds.has(question.id));
      if (pool.length < 5) pool = [...encephalitisQuiz];
      const selected = shuffled(pool).slice(0, 5);
      previousIds = new Set(selected.map(question => question.id));
      return selected;
    };

    const renderFeedback = (question: QuizQuestion, correct: boolean): void => {
      feedback.className = `quiz-feedback ${correct ? 'correct' : 'caution'}`;
      feedback.replaceChildren();
      const message = document.createElement('p');
      message.textContent = `${correct ? 'Correto. ' : 'Não é a melhor resposta. '}${question.explanation}`;
      const source = document.createElement('a');
      source.href = question.sourceUrl;
      source.target = '_blank';
      source.rel = 'noreferrer';
      source.textContent = `${question.sourceLabel} ↗`;
      feedback.append(message, source);
    };

    const finish = (): void => {
      stage.hidden = true;
      result.hidden = false;
      if (resultScore) resultScore.textContent = `${score} / ${questions.length}`;
      if (resultTitle) {
        resultTitle.textContent = score === 5
          ? 'Você acertou todas.'
          : score >= 4
            ? 'Ótimo resultado.'
            : score >= 3
              ? 'Boa base.'
              : 'Vale revisar alguns pontos.';
      }
      if (resultText) {
        resultText.textContent = 'O próximo conjunto usa outras perguntas do banco sempre que possível, mantendo respostas e explicações vinculadas a cada questão.';
      }
      restartButton?.focus();
    };

    const renderQuestion = (): void => {
      const question = questions[currentIndex];
      if (!question) {
        finish();
        return;
      }
      answered = false;
      stage.hidden = false;
      result.hidden = true;
      questionNode.textContent = question.question;
      feedback.className = 'quiz-feedback';
      feedback.replaceChildren();
      optionsNode.replaceChildren();
      nextButton.disabled = true;
      nextButton.textContent = currentIndex === questions.length - 1 ? 'Ver resultado' : 'Próxima questão';
      if (currentNode) currentNode.textContent = String(currentIndex + 1);
      if (totalNode) totalNode.textContent = String(questions.length);
      if (scoreNode) scoreNode.textContent = `${score} ${score === 1 ? 'acerto' : 'acertos'}`;

      shuffled(question.options).forEach(option => {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.optionId = option.id;
        button.setAttribute('aria-pressed', 'false');
        button.textContent = option.text;
        button.addEventListener('click', () => {
          if (answered) return;
          answered = true;
          const correct = option.id === question.correctId;
          if (correct) score += 1;

          [...optionsNode.querySelectorAll<HTMLButtonElement>('button')].forEach(candidate => {
            const isCorrect = candidate.dataset.optionId === question.correctId;
            const isSelected = candidate === button;
            candidate.disabled = true;
            candidate.setAttribute('aria-pressed', String(isSelected));
            candidate.classList.toggle('is-correct', isCorrect);
            candidate.classList.toggle('is-wrong', isSelected && !isCorrect);
          });

          if (scoreNode) scoreNode.textContent = `${score} ${score === 1 ? 'acerto' : 'acertos'}`;
          renderFeedback(question, correct);
          nextButton.disabled = false;
          nextButton.focus();
        });
        optionsNode.append(button);
      });
    };

    const startNewSet = (): void => {
      questions = chooseSet();
      currentIndex = 0;
      score = 0;
      renderQuestion();
    };

    nextButton.addEventListener('click', () => {
      if (!answered) return;
      if (currentIndex >= questions.length - 1) {
        finish();
        return;
      }
      currentIndex += 1;
      renderQuestion();
      questionNode.focus();
    });

    restartButton?.addEventListener('click', startNewSet);
    startNewSet();
  });

  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach(link => {
    link.addEventListener('click', event => {
      const selector = link.getAttribute('href');
      if (!selector || selector === '#') return;
      const target = document.querySelector<HTMLElement>(selector);
      if (!target) return;
      event.preventDefault();
      setMenu(false);
      target.scrollIntoView({ behavior: motionMode === 'reduced' ? 'auto' : 'smooth', block: 'start' });
      history.replaceState(null, '', selector);
    });
  });

  function updatePageUI(): void {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const pageProgress = Math.min(1, Math.max(0, scrollY / maxScroll));
    if (progress) progress.style.width = `${pageProgress * 100}%`;
    topbar?.classList.toggle('is-scrolled', scrollY > 30);

    const marker = innerHeight * 0.38;
    let current = chapters[0];
    chapters.forEach(chapter => {
      if (chapter.getBoundingClientRect().top <= marker) current = chapter;
    });
    if (current) {
      if (chapterNumber) chapterNumber.textContent = current.dataset.chapter ?? '';
      if (chapterTitle) chapterTitle.textContent = current.dataset.title ?? '';
    }

    if (exploreOwner) {
      const rect = exploreOwner.getBoundingClientRect();
      const outsideViewport = rect.bottom < 0 || rect.top > innerHeight;
      const leftPrimaryExploreWindow = exploreOwner === exploreSection
        && (rect.bottom < innerHeight * 0.55 || rect.top > innerHeight * 0.45);
      if (outsideViewport || leftPrimaryExploreWindow) setExploreMode(false);
    }
    ticking = false;
  }

  function requestUpdate(): void {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(updatePageUI);
  }
  addEventListener('scroll', requestUpdate, { passive: true });
  addEventListener('resize', requestUpdate);
  updatePageUI();

  return {
    motionMode,
    setExploreMode,
    destroy() {
      removeEventListener('scroll', requestUpdate);
      removeEventListener('resize', requestUpdate);
    }
  };
}
