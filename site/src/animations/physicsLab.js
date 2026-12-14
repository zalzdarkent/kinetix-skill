// site/src/animations/physicsLab.js
// Elastic Tether Spring Draggable + scrambleText() CLI decoder
import { animate, createDraggable, spring, scrambleText } from 'animejs';

export function initPhysicsLab() {
  const puck = document.getElementById('dragPuck');
  const tether = document.getElementById('tetherLine');
  const coords = document.getElementById('dragCoords');

  const syncTether = (x, y) => {
    if (tether) {
      tether.setAttribute('x2', String(Math.round(x)));
      tether.setAttribute('y2', String(Math.round(y)));
    }
    if (coords) {
      const rx = String(Math.round(x)).padStart(3, ' ');
      const ry = String(Math.round(y)).padStart(3, ' ');
      coords.textContent = `X: ${rx} · Y: ${ry}`;
    }
  };

  let draggable = null;
  if (puck) {
    draggable = createDraggable(puck, {
      container: '#dragArena',
      releaseEase: spring({ bounce: 0.42, duration: 640 }),
      onUpdate: (self) => {
        syncTether(self.x, self.y);
      },
      onRelease: () => {
        animate(puck, {
          id: 'Puck spring snapback',
          x: 0,
          y: 0,
          ease: spring({ bounce: 0.46, duration: 720 }),
          onUpdate: (anim) => {
            const tx = Number(puck.style.transform?.match(/translateX\((-?[\d.]+)/)?.[1] || 0);
            const ty = Number(puck.style.transform?.match(/translateY\((-?[\d.]+)/)?.[1] || 0);
            syncTether(tx, ty);
          },
          onComplete: () => syncTether(0, 0),
        });
      },
    });
  }

  const resetBtn = document.getElementById('resetPuckBtn');
  if (resetBtn && puck) {
    resetBtn.addEventListener('click', () => {
      animate(puck, {
        id: 'Draggable puck center',
        x: 0,
        y: 0,
        ease: spring({ bounce: 0.4, duration: 600 }),
        onComplete: () => syncTether(0, 0),
      });
    });
  }

  const runScramble = () => {
    animate('#scrambleCmd', {
      id: 'CLI command decode',
      innerHTML: scrambleText({
        text: 'npx skills add zalzdarkent/kinetix-skill',
        chars: '0123456789abcdef_/-',
        duration: 850,
        ease: 'out(3)',
      }),
    });
    animate('#scrambleStatus', {
      id: 'CLI status decode',
      innerHTML: scrambleText({
        text: 'kinetix-motion + kinetix-editor — READY',
        chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',
        duration: 1000,
        ease: 'out(3)',
      }),
      delay: 140,
    });
  };

  const scrambleBtn = document.getElementById('scrambleReplayBtn');
  if (scrambleBtn) {
    scrambleBtn.addEventListener('click', runScramble);
  }

  return { draggable, runScramble };
}
