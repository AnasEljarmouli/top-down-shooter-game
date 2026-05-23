class Player {
    constructor(x, y, width, height, speed) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.speed = speed;
        this.health = 100;
        this.maxHealth = 100;
        this.size = 30; // For collision and drawing
        this.angle = 0; // Aiming angle in radians
    }

    update() {
        // Movement
        if (input.isKeyPressed('ArrowUp') || input.isKeyPressed('KeyW')) {
            this.y -= this.speed;
        }
        if (input.isKeyPressed('ArrowDown') || input.isKeyPressed('KeyS')) {
            this.y += this.speed;
        }
        if (input.isKeyPressed('ArrowLeft') || input.isKeyPressed('KeyA')) {
            this.x -= this.speed;
        }
        if (input.isKeyPressed('ArrowRight') || input.isKeyPressed('KeyD')) {
            this.x += this.speed;
        }

        // Keep player within canvas bounds
        const canvas = document.getElementById('gameCanvas');
        this.x = Math.max(this.size/2, Math.min(canvas.width - this.size/2, this.x));
        this.y = Math.max(this.size/2, Math.min(canvas.height - this.size/2, this.y));

        // Update aiming angle based on mouse position
        const mousePos = input.getMousePosition();
        this.angle = Math.atan2(mousePos.y - (this.y), mousePos.x - (this.x));
    }

    draw(ctx) {
        // Draw player as a triangle pointing in the aiming direction
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        ctx.beginPath();
        // Triangle pointing to the right (0 radians) then rotated by angle
        ctx.moveTo(this.size/2, 0);
        ctx.lineTo(-this.size/2, -this.size/3);
        ctx.lineTo(-this.size/2, this.size/3);
        ctx.closePath();
        ctx.fillStyle = '#0f0'; // Green color for player
        ctx.fill();
        ctx.strokeStyle = '#000';
        ctx.stroke();
        ctx.restore();
    }

    // Returns the position from which bullets should be fired (tip of the triangle)
    getGunPosition() {
        return {
            x: this.x + (this.size/2) * Math.cos(this.angle),
            y: this.y + (this.size/2) * Math.sin(this.angle)
        };
    }

    // Check if player is hit by an enemy or bullet (simple circular collision)
    isHit(x, y, radius) {
        const dx = this.x - x;
        const dy = this.y - y;
        const distance = Math.sqrt(dx*dx + dy*dy);
        return distance < (this.size/2 + radius);
    }
}