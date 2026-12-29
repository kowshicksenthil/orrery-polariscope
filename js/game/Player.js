/**
 * 2D platformer player character with smooth acceleration, friction, and jumping.
 */
export class Player {
  /**
   * @param {number} x
   * @param {number} y
   */
  constructor(x, y) {
    this.spawnX = x;
    this.spawnY = y;
    this.width = 26;
    this.height = 38;
    this.reset(x, y);
  }

  reset(x = this.spawnX, y = this.spawnY) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.grounded = false;
    this.facing = 1;
    this.coyoteTimer = 0;
  }

  /**
   * @param {number} dt
   * @param {import("../engine/InputManager.js").InputManager} input
   * @param {{ x: number, y: number, w: number, h: number }[]} platforms
   * @param {number} worldWidth
   * @param {number} worldHeight
   */
  update(dt, input, platforms, worldWidth, worldHeight) {
    const moveLeft = input.isDown("KeyA") || input.isDown("ArrowLeft");
    const moveRight = input.isDown("KeyD") || input.isDown("ArrowRight");
    const jumpPressed =
      input.isDown("Space") || input.isDown("KeyW") || input.isDown("ArrowUp");

    const accel = 1800;
    const maxSpeed = 290;
    const friction = 1600;
    const gravity = 1450;
    const jumpForce = 560;

    if (moveLeft && !moveRight) {
      this.vx = Math.max(-maxSpeed, this.vx - accel * dt);
      this.facing = -1;
    } else if (moveRight && !moveLeft) {
      this.vx = Math.min(maxSpeed, this.vx + accel * dt);
      this.facing = 1;
    } else {
      if (this.vx > 0) this.vx = Math.max(0, this.vx - friction * dt);
      else if (this.vx < 0) this.vx = Math.min(0, this.vx + friction * dt);
    }

    if (this.grounded) {
      this.coyoteTimer = 0.1;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (jumpPressed && this.coyoteTimer > 0) {
      this.vy = -jumpForce;
      this.grounded = false;
      this.coyoteTimer = 0;
    }

    this.vy += gravity * dt;

    // Horizontal move
    this.x += this.vx * dt;
    this.x = Math.max(0, Math.min(worldWidth - this.width, this.x));

    // Vertical move & platform landing
    const prevBottom = this.y + this.height;
    this.y += this.vy * dt;
    this.grounded = false;

    for (const p of platforms) {
      const withinX = this.x + this.width > p.x && this.x < p.x + p.w;
      const crossedTop = prevBottom <= p.y + 4 && this.y + this.height >= p.y;
      if (withinX && crossedTop && this.vy >= 0) {
        this.y = p.y - this.height;
        this.vy = 0;
        this.grounded = true;
      }
    }

    // Floor safety net
    if (this.y + this.height > worldHeight) {
      this.y = worldHeight - this.height;
      this.vy = 0;
      this.grounded = true;
    }
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    ctx.save();
    const cx = this.x + this.width / 2;
    const cy = this.y + this.height / 2;

    // Brass automaton body
    ctx.fillStyle = "#d4a84f";
    ctx.strokeStyle = "#fff3c4";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(this.x, this.y, this.width, this.height, 6);
    ctx.fill();
    ctx.stroke();

    // Glowing polariscope visor
    const eyeX = cx + this.facing * 5;
    ctx.fillStyle = "#7ec8e3";
    ctx.beginPath();
    ctx.arc(eyeX, this.y + 12, 4, 0, Math.PI * 2);
    ctx.fill();

    // Subtle chest core
    ctx.fillStyle = "#fff3c4";
    ctx.beginPath();
    ctx.arc(cx, cy + 4, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
