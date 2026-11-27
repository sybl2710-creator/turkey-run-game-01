// GOBBLE DASH — Input Handler (Keyboard, Mouse, Touch)

export class InputHandler {
  constructor() {
    this.keys = {};
    this.pressed = {};
    this.clicked = false;

    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyS', 'KeyA', 'KeyD'].includes(code)) {
        e.preventDefault();
      }
      if (!this.keys[code]) {
        this.pressed[code] = true;
      }
      this.keys[code] = true;
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    window.addEventListener('pointerdown', () => {
      this.clicked = true;
    });
  }

  isDown(code) {
    return !!this.keys[code];
  }

  isPressed(code) {
    const val = !!this.pressed[code];
    this.pressed[code] = false;
    return val;
  }

  isAnyPressed() {
    for (const k in this.pressed) {
      if (this.pressed[k]) {
        this.pressed[k] = false;
        return true;
      }
    }
    if (this.clicked) {
      this.clicked = false;
      return true;
    }
    return false;
  }

  consumeClick() {
    const c = this.clicked;
    this.clicked = false;
    return c;
  }
}
