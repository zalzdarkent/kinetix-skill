// site/src/animations/svgLab.js
// SVG createDrawable(), morphTo(), and createMotionPath() showcase
import { animate, createTimeline, svg, stagger } from 'animejs';

export function initSvgLab() {
  const traceLines = svg.createDrawable('.lab-trace-line');

  const traceTl = createTimeline({
    id: 'SVG lab trace',
    autoplay: true,
  });

  traceTl.add(traceLines, {
    id: 'SVG grid lines',
    draw: ['0 0', '0 1'],
    duration: 720,
    delay: stagger(85),
    ease: 'out(3)',
  }, 0);

  traceTl.init();

  // Spread createMotionPath FIRST before id so Anime.js Editor can save fields after it
  const orbitAnim = animate('.lab-orbit-shuttle', {
    ...svg.createMotionPath('#orbitRoute'),
    id: 'Orbital shuttle route',
    duration: 4200,
    ease: 'linear',
    loop: true,
  });

  const shapeIds = ['#morphShape0', '#morphShape1', '#morphShape2', '#morphShape3'];
  const shapeNames = ['HEXAGON', 'SHARD', 'DIAMOND', 'OCTAGON'];
  let shapeIdx = 0;

  const morphBtn = document.getElementById('morphNextBtn');
  const morphLabel = document.getElementById('morphShapeLabel');
  if (morphBtn) {
    morphBtn.addEventListener('click', () => {
      shapeIdx = (shapeIdx + 1) % shapeIds.length;
      if (morphLabel) morphLabel.textContent = shapeNames[shapeIdx];
      animate('#morphActive', {
        id: 'SVG polygon morph',
        points: svg.morphTo(shapeIds[shapeIdx]),
        duration: 560,
        ease: 'inOut(3)',
      });
    });
  }

  const retraceBtn = document.getElementById('traceReplayBtn');
  if (retraceBtn) {
    retraceBtn.addEventListener('click', () => traceTl.restart());
  }

  const toggleBtn = document.getElementById('orbitToggleBtn');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      if (orbitAnim.paused) {
        orbitAnim.play();
        toggleBtn.textContent = 'Pause';
        toggleBtn.classList.add('is-active');
      } else {
        orbitAnim.pause();
        toggleBtn.textContent = 'Play';
        toggleBtn.classList.remove('is-active');
      }
    });
  }

  const reverseBtn = document.getElementById('orbitReverseBtn');
  if (reverseBtn) {
    reverseBtn.addEventListener('click', () => {
      orbitAnim.reverse();
    });
  }

  return { traceTl, orbitAnim };
}
