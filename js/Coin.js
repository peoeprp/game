// Класс монеты
class Coin {
    constructor(x, y, width, height, image) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.image = image;
        
        // Анимация
        this.animationTimer = 0;
        this.scale = 1;
        this.collected = false;
    }
    
    // Обновление анимации
    update(deltaTime) {
        this.animationTimer += deltaTime;
        this.scale = 1 + Math.sin(this.animationTimer * 5) * 0.2;
    }
    
    // Отрисовка монеты
    draw(ctx) {
        if (this.collected) return;
        
        this.update(0.016); // Примерное значение для deltaTime при отрисовке
        
        if (!this.image || this.image.isPlaceholder) {
            ctx.fillStyle = '#FFD700';
            ctx.beginPath();
            ctx.ellipse(
                this.x + this.width / 2, 
                this.y + this.height / 2, 
                this.width / 2 * this.scale, 
                this.height / 2 * this.scale, 
                0, 0, Math.PI * 2
            );
            ctx.fill();
            
            // Блики на монете
            ctx.fillStyle = '#FFF8DC';
            ctx.beginPath();
            ctx.ellipse(
                this.x + this.width / 3, 
                this.y + this.height / 3, 
                this.width / 6, 
                this.height / 6, 
                0, 0, Math.PI * 2
            );
            ctx.fill();
        } else {
            ctx.save();
            ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
            ctx.scale(this.scale, this.scale);
            ctx.drawImage(this.image, -this.width / 2, -this.height / 2, this.width, this.height);
            ctx.restore();
        }
    }
}