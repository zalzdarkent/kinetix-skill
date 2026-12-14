// site/src/animations/physicsLab.js
// Physics createDraggable() + spring() release and scrambleText() CLI decoder
import { animate, createDraggable, spring, scrambleText } from 'animejs';

export function initPhysicsLab() {
  const puck = document.getElementById('dragPuck');
  const coords = document.getElementById('dragCoords');

  let draggable = null;
  if (puck) {
    draggable = createDraggable(puck, {
      container: '#dragArena',
      x: { snap: 24 },
      y: { snap: 24 },
      releaseEase: spring({ bounce: 0.35, duration: 580 }),
      onUpdate: (self) => {
        if (coords) {
          coords.textContent = `X: ${Math.round(self.x)}  Y: ${Math.round(self.y)}`;
        }
      },
    });
  }

  const resetBtn = document.getElementById('resetPuckBtn');
  if (resetBtn && draggable) {
    resetBtn.addEventListener('click', () => {
      draggable.animateInView(360);
      animate(puck, {
        id: 'Draggable puck reset',
        x: 0,
        y: 0,
        ease: spring({ bounce: 0.35, duration: 560 }),
        onUpdate: () => {
          if (coords) coords.textContent = 'X: 0  Y: 0';
        },
      });
    });
  }

  const runScramble = () => {
    animate('#scrambleCmd', {
      id: 'CLI command decode',
      innerHTML: scrambleText({
        text: 'npx skills add zalzdarkent/kinetix-skill',
        chars: '0123456789abcdef_/-',
        duration: 900,
        ease: 'out(3)',
      }),
    });
    animate('#scrambleStatus', {
      id: 'CLI status decode',
      innerHTML: scrambleText({
        text: 'Installed kinetix-motion & kinetix-editor — READY',
        chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',
        duration: 1100,
        ease: 'out(3)',
      }),
      delay: 180,
    });
  };

  const scrambleBtn = document.getElementById('scrambleReplayBtn');
  if (scrambleBtn) {
    scrambleBtn.addEventListener('click', runScramble);
  }

  return { draggable, runScramble };
}
