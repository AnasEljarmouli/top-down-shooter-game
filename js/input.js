class Input {
    constructor() {
        this.keys = {};
        this.mouseX = 0;
        this.mouseY = 0;
        this.mouseDown = false;
        this.mouseClicked = false; // Track if mouse was clicked this frame

        // Keyboard event listeners
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
        });
        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });

        // Mouse event listeners
        window.addEventListener('mousemove', (e) => {
            const canvas = document.getElementById('gameCanvas');
            const rect = canvas.getBoundingClientRect();
            this.mouseX = e.clientX - rect.left;
            this.mouseY = e.clientY - rect.top;
        });

        window.addEventListener('mousedown', (e) => {
            if (e.button === 0) { // Left mouse button
                this.mouseDown = true;
                this.mouseClicked = true; // Set clicked to true on mousedown
            }
        });

        window.addEventListener('mouseup', (e) => {
            if (e.button === 0) { // Left mouse button
                this.mouseDown = false;
            }
        });
    }

    // Call this at the end of each frame to reset the clicked state
    endFrame() {
        this.mouseClicked = false;
    }

    isKeyPressed(code) {
        return this.keys[code] || false;
    }

    isMouseDown() {
        return this.mouseDown;
    }

    wasMouseClicked() {
        return this.mouseClicked;
    }

    getMousePosition() {
        return { x: this.mouseX, y: this.mouseY };
    }
}

// Create a global input instance
const input = new Input();