class GameState {
    constructor() {
        this.currentState = 'menu'; // menu, playing, gameOver, levelComplete
        this.player = null;
        this.enemies = [];
        this.bullets = [];
        this.score = 0;
        this.level = 1;
        this.wave = 0;
        this.enemiesPerWave = 5;
        this.spawnTimer = 0;
        this.spawnInterval = 2000; // milliseconds between spawns
        this.lastSpawnTime = 0;
        this.gameOver = false;
        this.levelComplete = false;

        // Level progression settings
        this.levels = [
            { enemiesPerWave: 5, spawnInterval: 2000, enemySpeed: 1, enemyHealth: 20 },
            { enemiesPerWave: 8, spawnInterval: 1500, enemySpeed: 1.2, enemyHealth: 25 },
            { enemiesPerWave: 12, spawnInterval: 1000, enemySpeed: 1.5, enemyHealth: 30 },
            { enemiesPerWave: 15, spawnInterval: 800, enemySpeed: 1.8, enemyHealth: 35 },
            { enemiesPerWave: 20, spawnInterval: 600, enemySpeed: 2, enemyHealth: 40 }
        ];
    }

    startGame() {
        this.currentState = 'playing';
        this.resetGame();
        this.player = new Player(
            document.getElementById('gameCanvas').width / 2,
            document.getElementById('gameCanvas').height / 2,
            30, 30, 3
        );
        this.spawnEnemiesForWave();
    }

    resetGame() {
        this.enemies = [];
        this.bullets = [];
        this.score = 0;
        this.level = 1;
        this.wave = 0;
        this.spawnTimer = 0;
        this.lastSpawnTime = Date.now();
        this.gameOver = false;
        this.levelComplete = false;
    }

    spawnEnemiesForWave() {
        if (this.currentState !== 'playing') return;

        this.wave++;
        const levelConfig = this.getLevelConfig();

        // Spawn enemies in a wave
        for (let i = 0; i < levelConfig.enemiesPerWave; i++) {
            // Delay spawns slightly for better visual effect
            setTimeout(() => {
                if (this.currentState !== 'playing') return;
                this.spawnEnemy(levelConfig);
            }, i * 300); // Stagger spawns by 300ms
        }
    }

    spawnEnemy(levelConfig) {
        const canvas = document.getElementById('gameCanvas');
        const size = 25 + Math.random() * 10; // Random size between 25-35

        // Spawn from random edge of screen
        let x, y;
        const side = Math.floor(Math.random() * 4); // 0: top, 1: right, 2: bottom, 3: left

        switch(side) {
            case 0: // Top
                x = Math.random() * canvas.width;
                y = -size;
                break;
            case 1: // Right
                x = canvas.width + size;
                y = Math.random() * canvas.height;
                break;
            case 2: // Bottom
                x = Math.random() * canvas.width;
                y = canvas.height + size;
                break;
            case 3: // Left
                x = -size;
                y = Math.random() * canvas.height;
                break;
        }

        const enemy = new Enemy(
            x, y,
            levelConfig.enemySpeed,
            levelConfig.enemyHealth,
            size,
            this.level
        );
        this.enemies.push(enemy);
    }

    getLevelConfig() {
        const levelIndex = Math.min(this.level - 1, this.levels.length - 1);
        return this.levels[levelIndex];
    }

    update(deltaTime) {
        if (this.currentState !== 'playing') return;

        const now = Date.now();
        const canvas = document.getElementById('gameCanvas');

        // Update player
        this.player.update();

        // Update bullets
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            this.bullets[i].update();
            // Remove if out of bounds
            if (this.bullets[i].isOutOfBounds(canvas.width, canvas.height)) {
                this.bullets.splice(i, 1);
            }
        }

        // Update enemies
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            this.enemies[i].update(this.player);

            // Check if enemy reached player (game over)
            if (this.enemies[i].alive &&
                this.enemies[i].isHit(this.player.x, this.player.y, this.player.size/2)) {
                this.player.health -= 10; // Damage on contact
                this.enemies[i].alive = false; // Remove enemy on contact
                // Create hit effect or sound here

                // Check if player died
                if (this.player.health <= 0) {
                    this.gameOver = true;
                    this.currentState = 'gameOver';
                }
            }
        }

        // Check bullet-enemy collisions
        for (let b = this.bullets.length - 1; b >= 0; b--) {
            if (!this.bullets[b].alive) continue;

            for (let e = this.enemies.length - 1; e >= 0; e--) {
                if (!this.enemies[e].alive) continue;

                if (this.enemies[e].isHitByBullet(this.bullets[b])) {
                    // Apply damage
                    this.enemies[e].health -= this.bullets[b].damage;

                    // Remove bullet
                    this.bullets[b].alive = false;
                    this.bullets.splice(b, 1);

                    // Check if enemy died
                    if (this.enemies[e].health <= 0) {
                        this.enemies[e].alive = false;
                        this.score += 10 * this.level; // More points for higher levels
                    }

                    break; // Bullet can only hit one enemy
                }
            }
        }

        // Clean up dead enemies and bullets
        this.enemies = this.enemies.filter(e => e.alive);
        this.bullets = this.bullets.filter(b => b.alive);

        // Check if wave is complete
        if (this.enemies.length === 0 && this.wave > 0) {
            // Check if level is complete (after certain number of waves)
            if (this.wave >= 3) { // 3 waves per level
                this.levelComplete = true;
                this.currentState = 'levelComplete';
            } else {
                // Start next wave after a short delay
                if (now - this.lastSpawnTime > 2000) { // 2 second delay between waves
                    this.spawnEnemiesForWave();
                    this.lastSpawnTime = now;
                }
            }
        }

        // Handle shooting
        if (input.wasMouseClicked()) {
            this.shoot();
        }
    }

    shoot() {
        if (this.currentState !== 'playing' || !this.player) return;

        const gunPos = this.player.getGunPosition();
        const bullet = new Bullet(
            gunPos.x,
            gunPos.y,
            this.player.angle, // Use player's current aiming angle
            8, // bullet speed
            25, // damage
            4 // size
        );
        this.bullets.push(bullet);
    }

    drawUI(ctx) {
        // Draw HUD
        ctx.fillStyle = '#0f0';
        ctx.font = '16px Courier New';
        ctx.textAlign = 'left';
        ctx.fillText(`Health: ${this.player.health}`, 20, 30);
        ctx.fillText(`Score: ${this.score}`, 20, 50);
        ctx.fillText(`Level: ${this.level}`, 20, 70);
        ctx.fillText(`Wave: ${this.wave}`, 20, 90);

        // Draw player health bar
        const barWidth = 200;
        const barHeight = 20;
        const healthPercent = this.player.health / this.player.maxHealth;
        ctx.fillStyle = '#555';
        ctx.fillRect(20, 100, barWidth, barHeight);
        ctx.fillStyle = healthPercent > 0.6 ? '#0f0' : healthPercent > 0.3 ? '#ff0' : '#f00';
        ctx.fillRect(20, 100, barWidth * healthPercent, barHeight);
        ctx.strokeStyle = '#0f0';
        ctx.strokeRect(20, 100, barWidth, barHeight);
    }
}

// Global game state instance
const gameState = new GameState();