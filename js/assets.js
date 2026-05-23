class Assets {
    constructor() {
        this.images = {};
        this.loadingPromises = {};
    }

    loadImage(key, url) {
        if (this.images[key]) {
            return Promise.resolve(this.images[key]);
        }

        if (this.loadingPromises[key]) {
            return this.loadingPromises[key];
        }

        const promise = new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                this.images[key] = img;
                resolve(img);
            };
            img.onerror = (err) => {
                reject(err);
            };
            img.src = url;
        });

        this.loadingPromises[key] = promise;
        return promise;
    }

    getImage(key) {
        return this.images[key];
    }

    // For now, we can also create a simple placeholder shape if image not loaded
    getOrPlaceholder(key, width, height, color) {
        const img = this.getImage(key);
        if (img) {
            return img;
        }

        // Create a canvas placeholder
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, width, height);
        return canvas;
    }
}

// Global assets instance
const assets = new Assets();