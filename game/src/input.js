// Keyboard and mouse state. Movement keys are polled every frame so the
// prism answers in the same frame; one-shot keys (pause, restart, dash)
// are queued as presses the game loop consumes once.

export function createInput(canvas, scaleX, scaleY) {
  const keys = new Set();
  const pressed = new Set();
  const input = {
    keys,
    mouseX: 480,
    mouseY: 200,
    mouseDown: false,
    rightDown: false,
    clicked: false,
    takePress(code) {
      if (!pressed.has(code)) return false;
      pressed.delete(code);
      return true;
    },
    takeClick() {
      if (!input.clicked) return false;
      input.clicked = false;
      return true;
    },
    axis() {
      let x = 0;
      let y = 0;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) x -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1;
      if (keys.has('KeyW') || keys.has('ArrowUp')) y -= 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) y += 1;
      if (x !== 0 && y !== 0) {
        x *= Math.SQRT1_2;
        y *= Math.SQRT1_2;
      }
      return { x, y };
    },
    firing() {
      return input.mouseDown || keys.has('Space');
    },
    dashing() {
      return keys.has('ShiftLeft') || keys.has('ShiftRight') || input.rightDown;
    },
  };

  window.addEventListener('keydown', (event) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
      event.preventDefault();
    }
    if (!keys.has(event.code)) pressed.add(event.code);
    keys.add(event.code);
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(event.code);
  });
  window.addEventListener('blur', () => {
    keys.clear();
    input.mouseDown = false;
    input.rightDown = false;
  });
  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = (event.clientX - rect.left) * scaleX(rect);
    input.mouseY = (event.clientY - rect.top) * scaleY(rect);
  });
  canvas.addEventListener('mousedown', (event) => {
    if (event.button === 0) {
      input.mouseDown = true;
      input.clicked = true;
    }
    if (event.button === 2) input.rightDown = true;
  });
  window.addEventListener('mouseup', (event) => {
    if (event.button === 0) input.mouseDown = false;
    if (event.button === 2) input.rightDown = false;
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  return input;
}
