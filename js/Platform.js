// Класс платформы
class Platform {
    constructor(x, y, width, height, image) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.image = image;
    }
    
    // Отрисовка платформы
    draw(ctx) {
        if (!this.image || this.image.isPlaceholder) {
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(this.x, this.y, this.width, this.height);
            
            // Текстура для платформы
            ctx.fillStyle = '#A0522D';
            for (let i = 0; i < this.width; i += 20) {
                ctx.fillRect(this.x + i, this.y, 10, this.height);
            }
        } else {
            // Если изображение маленькое, рисуем его повторно
            if (this.image.width < this.width) {
                const pattern = ctx.createPattern(this.image, 'repeat');
                ctx.fillStyle = pattern;
                ctx.fillRect(this.x, this.y, this.width, this.height);
            } else {
                ctx.drawImage(this.image, this.x, this.y, this.width, this.height);
            }
        }
    }
}