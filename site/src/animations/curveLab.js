// site/src/animations/curveLab.js
// Live Easing & Spring Mathematical Curve Plotter + Runner
import { animate, eases, spring, cubicBezier, steps, irregular } from 'animejs';

export function initCurveLab() {
  const pathEl = document.getElementById('curvePath');
  const dotEl = document.getElementById('curveRunnerDot');
  const labelEl = document.getElementById('curveActiveLabel');
  const btns = document.querySelectorAll('[data-curve-preset]');
  if (!pathEl || !dotEl) return null;

  const springObj = spring({ bounce: 0.42, duration: 900 });

  const presets = {
    spring: { label: 'spring({ bounce: 0.42 })', ease: springObj, sample: springObj.ease },
    bezier: { label: 'cubicBezier(0.16, 1, 0.3, 1)', ease: cubicBezier(0.16, 1, 0.3, 1), sample: cubicBezier(0.16, 1, 0.3, 1) },
    elastic: { label: 'outElastic(1.3, 0.52)', ease: eases.outElastic(1.3, 0.52), sample: eases.outElastic(1.3, 0.52) },
    steps: { label: 'steps(6)', ease: steps(6), sample: steps(6) },
    irregular: { label: 'irregular(10, 0.65, 7)', ease: irregular(10, 0.65, 7), sample: irregular(10, 0.65, 7) },
  };

  let runnerAnim = null;

  const plotAndPlay = (key) => {
    const preset = presets[key] || presets.spring;
    if (labelEl) labelEl.textContent = preset.label;
    btns.forEach((b) => b.classList.toggle('is-active', b.dataset.curvePreset === key));

    const samples = 80;
    let d = '';
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const v = preset.sample(t);
      const px = 24 + t * 352;
      const py = 190 - v * 145;
      d += `${i === 0 ? 'M' : 'L'}${px.toFixed(1)} ${py.toFixed(1)} `;
    }
    pathEl.setAttribute('d', d.trim());

    if (runnerAnim) runnerAnim.revert();
    runnerAnim = animate('#curveRunnerDot', {
      id: 'Curve runner puck',
      translateX: { from: 0, to: 352 },
      duration: 960,
      ease: preset.ease,
    });
  };

  btns.forEach((btn) => {
    btn.addEventListener('click', () => plotAndPlay(btn.dataset.curvePreset || 'spring'));
  });

  plotAndPlay('spring');
  return { plotAndPlay };
}
