// site/src/animations/svgLab.js
// Dual Multi-Layer Elastic SVG Morph + Twin-Shuttle Infinity Accelerator
import { animate, createTimeline, onScroll, svg, stagger } from 'animejs';

export function initSvgLab() {
  const benchTrace = svg.createDrawable('.bench-trace');
  const railDraw = svg.createDrawable('.orbit-rail-draw');

  const traceTl = createTimeline({
    id: 'Bench blueprint reveal',
    autoplay: onScroll({
      id: 'Bench reveal observer',
      target: '#morph-bench',
      enter: '85% start',
      leave: 'start end',
      sync: 'play none',
      repeat: false,
    }),
  });

  traceTl
    .add(benchTrace, {
      id: 'Bench frame draw',
      draw: ['0 0', '0 1'],
      duration: 720,
      delay: stagger(90),
      ease: 'out(3)',
    }, 0)
    .add(railDraw, {
      id: 'Infinity rail draw',
      draw: ['0 0', '0 1'],
      duration: 920,
      ease: 'out(3)',
    }, 120);

  traceTl.init();

  // Spread createMotionPath FIRST before id so Anime.js Editor can edit fields after it
  const shuttleA = animate('.orbit-shuttle-a', {
    ...svg.createMotionPath('#orbitRoute'),
    id: 'Primary infinity shuttle',
    duration: 3800,
    ease: 'linear',
    loop: true,
  });

  const shuttleB = animate('.orbit-shuttle-b', {
    ...svg.createMotionPath('#orbitRoute'),
    id: 'Secondary infinity shuttle',
    duration: 3800,
    ease: 'linear',
    loop: true,
  });
  shuttleB.seek(1900);

  // Dual-layer interactive emblem morph (HEX / NOVA / BLOOM / CORE)
  const labels = ['01 / HEX', '02 / NOVA', '03 / BLOOM', '04 / CORE'];
  const stateLabel = document.getElementById('emblemStateLabel');
  const emblemBtns = document.querySelectorAll('[data-emblem]');
  const emblemStage = document.getElementById('emblemStage');
  let emblemIdx = 0;

  const morphEmblem = (idx) => {
    emblemIdx = idx;
    if (stateLabel) stateLabel.textContent = labels[idx];
    emblemBtns.forEach((b) => b.classList.toggle('is-active', Number(b.dataset.emblem) === idx));

    animate('#emblemOuter', {
      id: 'Emblem outer morph',
      d: svg.morphTo(`#eOut${idx}`),
      rotate: idx * 45,
      duration: 840,
      ease: 'outElastic(1.15, 0.65)',
    });
    animate('#emblemInner', {
      id: 'Emblem inner morph',
      d: svg.morphTo(`#eIn${idx}`),
      rotate: -idx * 90,
      duration: 880,
      delay: 65,
      ease: 'outElastic(1.15, 0.65)',
    });
  };

  emblemBtns.forEach((btn) => {
    btn.addEventListener('click', () => morphEmblem(Number(btn.dataset.emblem || 0)));
  });

  if (emblemStage) {
    emblemStage.addEventListener('click', () => morphEmblem((emblemIdx + 1) % 4));
  }

  // Speed selector & reverse controls for twin shuttles
  const speedBtns = document.querySelectorAll('[data-orbit-speed]');
  speedBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const rate = Number(btn.dataset.orbitSpeed || 1);
      speedBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      shuttleA.playbackRate = rate;
      shuttleB.playbackRate = rate;
    });
  });

  const reverseBtn = document.getElementById('orbitReverseBtn');
  if (reverseBtn) {
    reverseBtn.addEventListener('click', () => {
      shuttleA.reverse();
      shuttleB.reverse();
    });
  }

  return { traceTl, shuttleA, shuttleB };
}
