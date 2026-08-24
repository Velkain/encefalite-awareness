import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { BrainExperience } from './BrainExperience';
import type { MotionMode } from '../types';

gsap.registerPlugin(ScrollTrigger);

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));
const smoothStep = (from: number, to: number, value: number) => {
  const distance = to - from;
  if (Math.abs(distance) < 0.0001) return value >= to ? 1 : 0;
  const t = clamp01((value - from) / distance);
  return t * t * (3 - 2 * t);
};

/**
 * Revelação das falas das cenas longas.
 *
 * A ideia é que o texto:
 * - não comece a aparecer ainda no rodapé;
 * - chegue a 100% ANTES de alcançar o centro;
 * - permaneça legível enquanto cruza a região principal da tela;
 * - desapareça de verdade depois de passar, sem ficar como um "fantasma" cinza.
 */
function updateBeatVisibility(section: HTMLElement): number {
  const beats = [...section.querySelectorAll<HTMLElement>('.beat')];
  if (!beats.length) return 0;

  const viewport = Math.max(window.innerHeight, 1);
  const exitStart = viewport * 0.22;
  const exitEnd = viewport * 0.07;

  let strongestIndex = 0;
  let strongestValue = -1;

  beats.forEach((beat, index) => {
    const rect = beat.getBoundingClientRect();
    // A primeira fala de cada cena precisa acolher a chegada do usuário, não esperar
    // a seção já estar totalmente presa no topo. Ela começa um pouco antes e fica
    // plenamente legível ainda no terço inferior da tela. As demais mantêm um ritmo
    // mais contido para não dispararem cedo demais.
    const enterStart = viewport * (index === 0 ? 0.88 : 0.78);
    const fullyVisibleAt = viewport * (index === 0 ? 0.68 : 0.61);
    let visibility = 0;
    let phase: 'before' | 'active' | 'after' = 'before';

    if (rect.top > enterStart) {
      visibility = 0;
      phase = 'before';
    } else if (rect.top > fullyVisibleAt) {
      visibility = smoothStep(enterStart, fullyVisibleAt, rect.top);
      phase = 'before';
    } else if (rect.bottom >= exitStart) {
      visibility = 1;
      phase = 'active';
    } else if (rect.bottom > exitEnd) {
      visibility = smoothStep(exitEnd, exitStart, rect.bottom);
      phase = 'after';
    } else {
      visibility = 0;
      phase = 'after';
    }

    // Evita o aspecto de texto "cinza carregando". Quando ainda não chegou a hora,
    // ele some de verdade; quando entra, a faixa 0.18 -> 1 acontece rapidamente.
    const visualOpacity = visibility < 0.05 ? 0 : Math.min(1, 0.12 + visibility * 0.88);
    const y = phase === 'after'
      ? -(1 - visibility) * 18
      : (1 - visibility) * 24;

    beat.style.opacity = visualOpacity.toFixed(3);
    beat.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
    beat.classList.toggle('is-active', visibility >= 0.58);

    if (visibility > strongestValue) {
      strongestValue = visibility;
      strongestIndex = index;
    }
  });

  return strongestIndex;
}

/**
 * Mantém a revelação dos textos ativa antes de a timeline principal da cena
 * alcançar `top top`. Sem este observador, a primeira fala podia já estar visível
 * na viewport e continuar com opacity 0 até o ScrollTrigger narrativo iniciar.
 */
function observeScrollyBeats(section: HTMLElement): ScrollTrigger {
  return ScrollTrigger.create({
    trigger: section,
    start: 'top bottom',
    end: 'bottom top',
    onEnter: () => updateBeatVisibility(section),
    onEnterBack: () => updateBeatVisibility(section),
    onUpdate: () => updateBeatVisibility(section),
    onRefresh: () => updateBeatVisibility(section)
  });
}

export function initScrollStory(brain: BrainExperience, initialMotion: MotionMode) {
  let motionMode = initialMotion;
  const compact = () => window.innerWidth < 900;

  // Suavização curta da câmera/cérebro. Ela absorve saltos de roda do mouse e trackpad
  // sem deixar a animação "atrasada" em relação ao scroll.
  const quick = {
    px: gsap.quickTo(brain.storyRoot.position, 'x', { duration: 0.30, ease: 'power2.out' }),
    py: gsap.quickTo(brain.storyRoot.position, 'y', { duration: 0.30, ease: 'power2.out' }),
    rx: gsap.quickTo(brain.storyRoot.rotation, 'x', { duration: 0.30, ease: 'power2.out' }),
    ry: gsap.quickTo(brain.storyRoot.rotation, 'y', { duration: 0.30, ease: 'power2.out' }),
    sx: gsap.quickTo(brain.storyRoot.scale, 'x', { duration: 0.34, ease: 'power2.out' }),
    sy: gsap.quickTo(brain.storyRoot.scale, 'y', { duration: 0.34, ease: 'power2.out' }),
    sz: gsap.quickTo(brain.storyRoot.scale, 'z', { duration: 0.34, ease: 'power2.out' }),
    cz: gsap.quickTo(brain.camera.position, 'z', { duration: 0.32, ease: 'power2.out' })
  };

  const pose = (values: {
    x?: number;
    y?: number;
    rx?: number;
    ry?: number;
    scale?: number;
    cameraZ?: number;
  }, immediate = false) => {
    const direct = immediate || motionMode === 'reduced';

    if (typeof values.x === 'number') direct ? (brain.storyRoot.position.x = values.x) : quick.px(values.x);
    if (typeof values.y === 'number') direct ? (brain.storyRoot.position.y = values.y) : quick.py(values.y);
    if (typeof values.rx === 'number') direct ? (brain.storyRoot.rotation.x = values.rx) : quick.rx(values.rx);
    if (typeof values.ry === 'number') direct ? (brain.storyRoot.rotation.y = values.ry) : quick.ry(values.ry);
    if (typeof values.scale === 'number') {
      if (direct) brain.storyRoot.scale.setScalar(values.scale);
      else {
        quick.sx(values.scale);
        quick.sy(values.scale);
        quick.sz(values.scale);
      }
    }
    if (typeof values.cameraZ === 'number') direct ? (brain.camera.position.z = values.cameraZ) : quick.cz(values.cameraZ);
  };

  const hero = document.querySelector<HTMLElement>('#inicio');
  if (hero) {
    gsap.timeline({
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.75 }
    })
      .fromTo('.hero-copy', { opacity: 1, y: 0 }, { opacity: 0.08, y: -90, ease: 'none' }, 0)
      .fromTo('.hero-word', { opacity: 0.25, y: 30 }, { opacity: 1, y: -60, ease: 'none' }, 0.25);

    ScrollTrigger.create({
      trigger: hero,
      start: 'top top',
      end: 'bottom top',
      onUpdate: self => {
        const p = self.progress;
        pose({
          x: compact() ? 0 : 1.35 * p,
          y: -0.15 + p * 0.1,
          ry: -0.18 + p * 0.45,
          rx: 0.02 - p * 0.06,
          scale: 0.82 + p * 0.16,
          cameraZ: 6.9 - p * 0.75
        });
        brain.setInflammation(0);
      }
    });
  }

  const equilibrium = document.querySelector<HTMLElement>('#equilibrio');
  if (equilibrium) {
    observeScrollyBeats(equilibrium);
    const label = document.querySelector<HTMLElement>('#brain-state');
    const labels = ['Equilíbrio', 'Comunicação neural', 'Resposta de defesa', 'Inflamação cerebral'];
    ScrollTrigger.create({
      trigger: equilibrium,
      start: 'top top',
      end: 'bottom bottom',
      onEnter: () => brain.setExplore(false),
      onUpdate: self => {
        const p = self.progress;
        const index = updateBeatVisibility(equilibrium);
        if (label) label.textContent = labels[index];
        pose({
          x: compact() ? 0 : 1.45,
          y: 0,
          ry: 0.18 + p * 0.65,
          rx: -0.02 + Math.sin(p * Math.PI) * 0.08,
          scale: 1 + p * 0.12,
          cameraZ: 6.2 - p * 0.45
        });
        brain.setInflammation(Math.max(0, (p - 0.58) / 0.42) * 0.42);
      }
    });
  }

  const definition = document.querySelector<HTMLElement>('#definicao');
  if (definition) {
    const wordBuild = definition.querySelector<HTMLElement>('.word-build');
    const facts = definition.querySelector<HTMLElement>('.three-facts');
    const bridge = definition.querySelector<HTMLElement>('.definition-bridge');
    const bridgeLines = [...definition.querySelectorAll<HTMLElement>('.bridge-line')];
    const bridgeRoutes = [...definition.querySelectorAll<HTMLElement>('.bridge-route')];
    const bridgeCore = definition.querySelector<HTMLElement>('.bridge-core');

    ScrollTrigger.create({
      trigger: definition,
      start: 'top 72%',
      end: 'bottom top',
      onEnter: () => brain.setExplore(false),
      onEnterBack: () => brain.setExplore(false),
      onUpdate: self => {
        const p = self.progress;
        const exitP = smoothStep(0.72, 1, p);

        brain.setInflammation(0.12 + smoothStep(0.42, 0.9, p) * 0.12);
        pose({
          x: compact() ? 0 : 1.45 * (1 - p),
          y: -0.02 * p,
          ry: 0.83 - p * 0.72,
          rx: 0.05 - p * 0.03,
          scale: 1.12 - p * 0.12,
          cameraZ: 5.75 + p * 0.22
        });

        if (wordBuild) {
          wordBuild.style.opacity = String(1 - exitP * 0.68);
          wordBuild.style.transform = `translate3d(0, ${-16 * exitP}px, 0) scale(${1 - exitP * 0.03})`;
        }
        if (facts) {
          facts.style.opacity = String(1 - exitP * 0.42);
          facts.style.transform = `translate3d(0, ${-20 * exitP}px, 0)`;
        }
      }
    });

    // O bridge agora obedece à posição DELE na viewport, não ao progresso total da seção.
    // Isso evita o caso em que chega no meio da tela ainda com 20–40% de opacidade.
    if (bridge) {
      gsap.set(bridge, { opacity: 0, y: 16 });
      gsap.set(bridgeLines, { scaleX: 0.04 });
      gsap.set(bridgeRoutes, { opacity: 0 });
      if (bridgeCore) gsap.set(bridgeCore, { opacity: 0, scale: 0.9 });

      const bridgeTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: bridge,
          start: 'top 84%',
          end: 'top 55%',
          scrub: 0.42
        }
      });
      bridgeTimeline
        .to(bridge, { opacity: 1, y: 0, ease: 'none' }, 0)
        .to(bridgeLines, { scaleX: 1, ease: 'power1.out', stagger: 0.03 }, 0.04)
        .to(bridgeRoutes, { opacity: 1, x: 0, ease: 'none', stagger: 0.04 }, 0.04);
      if (bridgeCore) bridgeTimeline.to(bridgeCore, { opacity: 1, scale: 1, ease: 'power2.out' }, 0.08);
    }
  }

  const explore = document.querySelector<HTMLElement>('#explore');
  if (explore) {
    ScrollTrigger.create({
      trigger: explore,
      start: 'top 45%',
      end: 'bottom 55%',
      onEnter: () => {
        brain.setInflammation(0);
        brain.storyRoot.position.set(0, 0, 0);
        brain.storyRoot.scale.setScalar(compact() ? 0.88 : 1.02);
        brain.storyRoot.rotation.set(0.03, -0.1, 0);
        brain.resetInteractionCamera(false, compact() ? 6.7 : 6.0);
      },
      onEnterBack: () => {
        brain.setInflammation(0);
        brain.resetInteractionCamera(false, compact() ? 6.7 : 6.0);
      },
      onLeave: () => {
        brain.setExplore(false);
        brain.resetInteractionCamera(true, 6.0);
      },
      onLeaveBack: () => {
        brain.setExplore(false);
        brain.resetInteractionCamera(true, 5.9);
      }
    });
  }

  const causes = document.querySelector<HTMLElement>('#causas');
  if (causes) {
    const cards = [...causes.querySelectorAll<HTMLElement>('.cause-card')];
    const intro = causes.querySelector<HTMLElement>('.section-intro');
    const convergence = causes.querySelector<HTMLElement>('.cause-convergence');
    const routeLines = [...causes.querySelectorAll<HTMLElement>('.convergence-route i')];
    const convergenceCore = causes.querySelector<HTMLElement>('.convergence-core');

    // Revelação visual independente e previsível da convergência.
    if (convergence) {
      gsap.set(convergence, { opacity: 0, y: 18 });
      gsap.set(routeLines, { scaleX: 0.04 });
      if (convergenceCore) gsap.set(convergenceCore, { scale: 0.94, filter: 'brightness(0.92)' });

      const convergenceTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: convergence,
          start: 'top 85%',
          end: 'top 54%',
          scrub: 0.48,
          onEnter: () => causes.classList.add('is-converging'),
          onEnterBack: () => causes.classList.add('is-converging'),
          onLeaveBack: () => causes.classList.remove('is-converging')
        }
      });

      convergenceTimeline
        .to(convergence, { opacity: 1, y: 0, ease: 'none' }, 0)
        .to(routeLines, { scaleX: 1, ease: 'power1.out', stagger: 0.03 }, 0.03)
        .to(cards, { opacity: 0.78, y: -10, ease: 'none', stagger: 0.025 }, 0.02);
      if (intro) convergenceTimeline.to(intro, { opacity: 0.86, y: -8, ease: 'none' }, 0.02);
      if (convergenceCore) convergenceTimeline.to(convergenceCore, { scale: 1, filter: 'brightness(1.08)', ease: 'power1.out' }, 0.05);
    }

    ScrollTrigger.create({
      trigger: causes,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: self => {
        const p = self.progress;
        const handoff = smoothStep(0.56, 0.96, p);
        brain.setExplore(false);
        brain.setInflammation(0.06 + p * 0.46);
        pose({
          x: compact() ? 0 : Math.sin(p * Math.PI) * 1.55,
          y: -0.03 + Math.sin(p * Math.PI) * 0.08,
          ry: -0.1 + p * 0.95,
          rx: 0.02 + Math.sin(p * Math.PI) * 0.06,
          scale: 1.0 + Math.sin(p * Math.PI) * 0.08 + handoff * 0.2,
          cameraZ: 5.98 - handoff * 0.04
        });
      }
    });
  }

  const inflammation = document.querySelector<HTMLElement>('#inflamacao');
  if (inflammation) {
    observeScrollyBeats(inflammation);
    ScrollTrigger.create({
      trigger: inflammation,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: self => {
        const p = self.progress;
        updateBeatVisibility(inflammation);
        brain.setExplore(false);

        // Primeiros ~10% funcionam como uma zona de handoff. O cérebro mantém a
        // pose final da seção de causas antes de começar o grande zoom microscópico.
        const zoomP = smoothStep(0.10, 0.94, p);
        const driftP = smoothStep(0.14, 0.92, p);
        brain.setInflammation(0.50 + smoothStep(0.04, 1, p) * 0.50);
        pose({
          x: compact() ? 0 : 1.18 * driftP,
          y: -0.03 + zoomP * 0.11,
          ry: 0.85 + zoomP * 1.0,
          rx: 0.02 + zoomP * 0.14,
          scale: 1.20 + zoomP * 0.68,
          cameraZ: 5.94 - zoomP * 0.94
        });
      }
    });
  }

  const symptoms = document.querySelector<HTMLElement>('#sintomas');
  if (symptoms) {
    ScrollTrigger.create({
      trigger: symptoms,
      start: 'top 65%',
      end: 'bottom 35%',
      onEnter: () => {
        brain.setExplore(false);
        brain.setInflammation(0.83);
        pose({ x: compact() ? 0 : 2.15, scale: compact() ? 0.9 : 1.0 });
      },
      onEnterBack: () => brain.setInflammation(0.83)
    });
  }

  const meninges = document.querySelector<HTMLElement>('#meninges');
  if (meninges) {
    ScrollTrigger.create({
      trigger: meninges,
      start: 'top 60%',
      end: 'bottom 40%',
      onEnter: () => {
        brain.setMeningeMode('brain');
        pose({ x: compact() ? 0 : 2.25, scale: 0.96, cameraZ: 6.15 });
      },
      onEnterBack: () => brain.setMeningeMode('brain'),
      onLeave: () => brain.setMeningeMode('brain'),
      onLeaveBack: () => brain.setMeningeMode('brain')
    });
  }

  const diagnosis = document.querySelector<HTMLElement>('#diagnostico');
  if (diagnosis) {
    ScrollTrigger.create({
      trigger: diagnosis,
      start: 'top 70%',
      end: 'bottom 20%',
      onEnter: () => {
        brain.setMeningeMode('brain');
        brain.setInflammation(0.36);
        brain.setScanVisible(true);
        pose({ x: compact() ? 0 : 2.05, ry: 0.08, scale: 0.92 });
      },
      onEnterBack: () => brain.setScanVisible(true),
      onUpdate: self => brain.setScanProgress(self.progress),
      onLeave: () => brain.setScanVisible(false),
      onLeaveBack: () => brain.setScanVisible(false)
    });
  }

  const treatment = document.querySelector<HTMLElement>('#tratamento');
  if (treatment) {
    ScrollTrigger.create({
      trigger: treatment,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: self => {
        brain.setScanVisible(false);
        brain.setInflammation(0.74 - self.progress * 0.34);
        pose({ x: compact() ? 0 : 2.15, ry: 0.38 + self.progress * 0.38 });
      }
    });
  }

  const recovery = document.querySelector<HTMLElement>('#recuperacao');
  if (recovery) {
    ScrollTrigger.create({
      trigger: recovery,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: self => {
        const p = self.progress;
        brain.setInflammation(Math.max(0.07, 0.52 - p * 0.48));
        pose({
          x: compact() ? 0 : 2.25,
          ry: 0.65 + p * 0.55,
          scale: 0.9 + Math.sin(p * Math.PI) * 0.08
        });
      }
    });
  }

  const prevention = document.querySelector<HTMLElement>('#prevencao');
  if (prevention) {
    ScrollTrigger.create({
      trigger: prevention,
      start: 'top 70%',
      end: 'bottom top',
      onEnter: () => {
        brain.setInflammation(0.04);
        pose({ x: compact() ? 0 : 2.0, ry: 0.12, scale: 0.92 });
      },
      onEnterBack: () => brain.setInflammation(0.04)
    });
  }

  const finalExplore = document.querySelector<HTMLElement>('#final-explore');
  if (finalExplore) {
    ScrollTrigger.create({
      trigger: finalExplore,
      start: 'top 60%',
      end: 'bottom 45%',
      onEnter: () => {
        brain.setInflammation(0);
        brain.storyRoot.position.set(0, 0, 0);
        brain.storyRoot.scale.setScalar(1.02);
        brain.storyRoot.rotation.set(0.03, -0.12, 0);
        brain.camera.position.set(0, 0.05, 6.2);
      },
      onLeave: () => {
        brain.setExplore(false);
        brain.resetInteractionCamera(true, 6.2);
      },
      onLeaveBack: () => {
        brain.setExplore(false);
        brain.resetInteractionCamera(true, 6.2);
      }
    });
  }

  ScrollTrigger.addEventListener('refreshInit', () => brain.setExplore(false));
  ScrollTrigger.refresh();

  return {
    setMotionMode(mode: MotionMode) {
      motionMode = mode;
      brain.setMotionMode(mode);
      ScrollTrigger.getAll().forEach(trigger => trigger.update());
    },
    refresh() {
      ScrollTrigger.refresh();
    },
    destroy() {
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    }
  };
}
