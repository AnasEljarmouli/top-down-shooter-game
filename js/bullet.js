class Bullet {
    constructor(x, y, angle, speed, damage, size) {
        this.x = x;
        this.y = y;
        this.angle = angle; // in radians
        this.speed = speed;
        this.damage = damage;
        this.size = size;
        this.alive = true;
    }

    update() {
        this.x += Math.cos(this.angle) * this.speed;
        this.y += Math.sin(this.angle) * this.speed;
    }

    draw(ctx) {
        if (!this.alive) return;
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        ctx.beginPath();
        ctx.rect(-this.size/2, -this.size/2, this.size, this.size);
        ctx.fillStyle = '#ff0'; // Yellow for bullets
        ctx.fill();
        ctx.strokeStyle = '#000';
        ctx.stroke();
        ctx.restore();
    }

    // Check if bullet is out of bounds
    isOutOfBounds(canvasWidth, canvasHeight) {
        return this.x < -this.size ||
               this.x > canvasWidth + this.size ||
               this.y < -this.size ||
               this.y > canvasHeight + this.size;
    }
}