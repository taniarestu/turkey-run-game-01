// input.js — keyboard + mouse, with jump buffering and edge detection.
// The game loop asks: is a key held (held), was it just pressed (pressed),
// and was the mouse just clicked (clickedAt). Nothing else touches events.
export class Input {
  constructor() {
    this.keys = new Set(); // currently held, by e.code
    this.pressedQueue = []; // codes pressed since last poll, in order
    this.clickQueue = []; // {x, y} clicks since last poll, canvas coords
    this.jumpBufferUntil = 0; // seconds (game time) a buffered jump stays live
    this.onKeyDown = this.onKeyDown.bind(this);
    this.onKeyUp = this.onKeyUp.bind(this);
    this.onMouseDown = this.onMouseDown.bind(this);
  }

  attach(canvas) {
    this.canvas = canvas;
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    canvas.addEventListener('mousedown', this.onMouseDown);
  }

  detach() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    if (this.canvas) this.canvas.removeEventListener('mousedown', this.onMouseDown);
  }

  onKeyDown(e) {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault();
    }
    if (!e.repeat) {
      this.keys.add(e.code);
      this.pressedQueue.push(e.code);
    }
  }

  onKeyUp(e) {
    this.keys.delete(e.code);
  }

  onMouseDown(e) {
    const rect = this.canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * this.canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * this.canvas.height;
    this.clickQueue.push({ x, y });
  }

  held(code) {
    return this.keys.has(code);
  }

  /**
   * Move this frame's presses/clicks into the per-update snapshot and clear
   * the queues. Call once at the top of each update() so a press is seen by
   * exactly one update — a toggle key (P, M) can never fire twice when a
   * slow frame runs two updates. Counts are kept, so two real presses in
   * one frame still toggle twice.
   */
  snapshot() {
    this.pressedCounts = new Map();
    for (const code of this.pressedQueue) {
      this.pressedCounts.set(code, (this.pressedCounts.get(code) || 0) + 1);
    }
    this.pressedQueue = [];
    this.clicks = this.clickQueue;
    this.clickQueue = [];
  }

  /** True once per physical press; each read consumes one occurrence. */
  pressed(code) {
    if (this.pressedCounts) {
      const n = this.pressedCounts.get(code) || 0;
      if (n > 0) {
        this.pressedCounts.set(code, n - 1);
        return true;
      }
      return false;
    }
    return this.pressedQueue.includes(code);
  }

  /** Clicks in this update's snapshot (empty array when none). */
  get clicksNow() {
    return this.clicks || [];
  }

  /** Drain the queues after the game loop has read them. */
  poll() {
    this.pressedQueue = [];
    this.clickQueue = [];
  }

  /** A jump press (Space / ArrowUp / click) buffers for JUMP_BUFFER seconds. */
  bufferJump(now, windowS) {
    if (this.pressed('Space') || this.pressed('ArrowUp') || this.clicksNow.length > 0) {
      this.jumpBufferUntil = now + windowS;
    }
    return now <= this.jumpBufferUntil;
  }
}
