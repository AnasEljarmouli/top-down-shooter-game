class Enemy {
    constructor(x, y, speed, health, size, level) {
        this.x = x;
        this.y = y;
        this.speed = speed;
        this.health = health;
        this.maxHealth = health;
        this.size = size;
        this.level = level; // For scaling with level
        this.angle = 0; // Angle towards player
        this.alive = true;
    }

    update(player) {
        if (!this.alive) return;

        // Calculate angle towards player
        const dx = player.x - this.x;
        const dy = player.y - this.y;
        this.angle = Math.atan2(dy, dx);

        // Move towards player
        this.x += Math.cos(this.angle) * this.speed;
        this.y += Math.sin(this.angle) * this.speed;
    }

    draw(ctx) {
        if (!this.alive) return;

        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        // Draw a simple rectangle for enemy, pointing downwards (we'll adjust)
        ctx.beginPath();
        ctx.rect(-this.size/2, -this.size/2, this.size, this.size);
        // Color based on health percentage
        const healthPercent = this.health / this.maxHealth;
        ctx.fillStyle = `rgb(${Math.floor(255 * (1 - healthPercent))}, ${Math.floor(255 * healthPercent)}, 0)`;
        ctx.fill();
        ctx.strokeStyle = '#000';
        ctx.stroke();
        ctx.restore();
    }

    // Check if enemy is hit by a bullet (simple circular collision)
    isHitByBullet(bullet) {
        if (!this.alive) return false;
        const dx = this.x - bullet.x;
        const dy = this.y - bullet.y;
        const distance = Math.sqrt(dx*dx + dy*dy);
        return distance < (this.size/2 + bullet.size/2);
    }
}