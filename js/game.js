// Main game loop and initialization
class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.lastTime = 0;
        this.isRunning = false;

        // Set canvas size to fit window but maintain aspect ratio
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());

        // UI event listeners
        document.getElementById('startBtn').addEventListener('click', () => {
            gameState.startGame();
            document.getElementById('menu-screen').style.display = 'none';
        });

        document.getElementById('restartBtn').addEventListener('click', () => {
            gameState.startGame();
            document.getElementById('game-over-screen').style.display = 'none';
        });

        document.getElementById('nextLevelBtn').addEventListener('click', () => {
            gameState.level++;
            gameState.wave = 0;
            gameState.currentState = 'playing';
            gameState.levelComplete = false;
            document.getElementById('level-complete-screen').style.display = 'none';
            gameState.spawnEnemiesForWave();
        });
    }

    resizeCanvas() {
        // Make canvas fill the window but keep it reasonable for pixel art
        this.canvas.width = Math.min(window.innerWidth, 800);
        this.canvas.height = Math.min(window.innerHeight, 600);

        // If we have a player, keep them in bounds after resize
        if (gameState.player) {
            gameState.player.x = Math.min(Math.max(gameState.player.x, 0), this.canvas.width);
            gameState.player.y = Math.min(Math.max(gameState.player.y, 0), this.canvas.height);
        }
    }

    update(deltaTime) {
        gameState.update(deltaTime);
    }

    render() {
        // Clear screen
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw game objects based on state
        if (gameState.currentState === 'playing' && gameState.player) {
            // Draw player
            gameState.player.draw(this.ctx);

            // Draw bullets
            for (const bullet of gameState.bullets) {
                bullet.draw(this.ctx);
            }

            // Draw enemies
            for (const enemy of gameState.enemies) {
                enemy.draw(this.ctx);
            }

            // Draw UI/HUD
            gameState.drawUI(this.ctx);
        }

        // UI screens are handled by CSS visibility
    }

    loop(timestamp) {
        if (!this.isRunning) return;

        const deltaTime = timestamp - this.lastTime;
        this.lastTime = timestamp;

        this.update(deltaTime);
        this.render();

        // Clear input states for next frame
        input.endFrame();

        requestAnimationFrame((ts) => this.loop(ts));
    }

    start() {
        if (!this.isRunning) {
            this.isRunning = true;
            this.lastTime = performance.now();
            requestAnimationFrame((ts) => this.loop(ts));
        }
    }

    stop() {
        this.isRunning = false;
    }
}

// Create and start the game when the page loads
window.addEventListener('load', () => {
    const game = new Game();
    game.start();
});