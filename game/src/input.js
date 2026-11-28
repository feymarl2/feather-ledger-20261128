// Keyboard and mouse input: held keys for running, one-shot presses for bursts and menus.

const held = new Set();
const pressed = new Set();
let clickAt = null;

const RUN_KEYS = {
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
};

export function installInput(canvas, onAnyGesture) {
  window.addEventListener('keydown', (event) => {
    const run = RUN_KEYS[event.code];
    if (run) {
      held.add(run);
      event.preventDefault();
    }
    if (!event.repeat) pressed.add(event.code);
    if (event.code === 'Space') event.preventDefault();
    onAnyGesture();
  });
  window.addEventListener('keyup', (event) => {
    const run = RUN_KEYS[event.code];
    if (run) held.delete(run);
  });
  window.addEventListener('blur', () => held.clear());
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    clickAt = {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
    onAnyGesture();
  });
}

export function runVector() {
  let x = 0;
  let y = 0;
  if (held.has('left')) x -= 1;
  if (held.has('right')) x += 1;
  if (held.has('up')) y -= 1;
  if (held.has('down')) y += 1;
  if (x !== 0 && y !== 0) {
    x *= Math.SQRT1_2;
    y *= Math.SQRT1_2;
  }
  return { x, y };
}

export function wasPressed(code) {
  return pressed.has(code);
}

export function takeClick() {
  const click = clickAt;
  clickAt = null;
  return click;
}

export function endInputFrame() {
  pressed.clear();
  clickAt = null;
}
