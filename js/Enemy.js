
// Класс врага
class Enemy {
    constructor(x, y, width, height, image, minX = 0, maxX = 800, minY = 50, maxY = 450) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.image = image;
        
        // Движение
        this.speedX = 80 + Math.random() * 70; // Случайная скорость по X
        this.speedY = 60 + Math.random() * 50; // Случайная скорость по Y
        this.directionX = Math.random() > 0.5 ? 1 : -1; // Случайное начальное направление
        this.directionY = Math.random() > 0.5 ? 1 : -1;
        this.minX = minX;
        this.maxX = maxX;
        this.minY = minY;
        this.maxY = maxY;
        
        // Для плавного изменения траектории
        this.directionChangeTimer = 0;
        this.directionChangeInterval = 1 + Math.random() * 2; // Случайный интервал смены направления
        
        // Состояние врага
        this.alive = true;
        this.deathAnimationTimer = 0;
        this.deathAnimationDuration = 0.3; // 0.3 секунды анимации смерти
    }
    
    // Обновление состояния врага
    update(deltaTime) {
        if (!this.alive) {
            this.deathAnimationTimer += deltaTime;
            return;
        }
        
        this.directionChangeTimer += deltaTime;
        
        // Периодически меняем направление для более естественного полета
        if (this.directionChangeTimer >= this.directionChangeInterval) {
            if (Math.random() > 0.7) this.directionX *= -1;
            if (Math.random() > 0.7) this.directionY *= -1;
            this.directionChangeTimer = 0;
            this.directionChangeInterval = 1 + Math.random() * 2;
        }
        
        // Движение по X
        this.x += this.speedX * this.directionX * deltaTime;
        if (this.x <= this.minX) {
            this.directionX = 1;
            this.x = this.minX;
        } else if (this.x + this.width >= this.maxX) {
            this.directionX = -1;
            this.x = this.maxX - this.width;
        }
        
        // Движение по Y
        this.y += this.speedY * this.directionY * deltaTime;
        if (this.y <= this.minY) {
            this.directionY = 1;
            this.y = this.minY;
        } else if (this.y + this.height >= this.maxY) {
            this.directionY = -1;
            this.y = this.maxY - this.height;
        }
    }
    
    // Уничтожение врага
    kill() {
        if (this.alive) {
            this.alive = false;
            this.deathAnimationTimer = 0;
        }
    }
    
    // Проверка, завершена ли анимация смерти
    isDeathAnimationComplete() {
        return this.deathAnimationTimer >= this.deathAnimationDuration;
    }
    
    // Отрисовка врага
    draw(ctx) {
        if (!this.alive) {
            // Анимация смерти - враг исчезает и уменьшается
            const progress = this.deathAnimationTimer / this.deathAnimationDuration;
            const scale = 1 - progress;
            const alpha = 1 - progress;
            
            if (progress >= 1) return; // Полностью исчез
            
            ctx.save();
            ctx.globalAlpha = alpha;
            
            if (!this.image || this.image.isPlaceholder) {
                // Анимация смерти для placeholder
                ctx.fillStyle = '#FF4444';
                ctx.beginPath();
                ctx.ellipse(
                    this.x + this.width / 2,
                    this.y + this.height / 2,
                    (this.width / 2) * scale,
                    (this.height / 3) * scale,
                    0, 0, Math.PI * 2
                );
                ctx.fill();
                
                // Искры при смерти
                ctx.fillStyle = '#FFFF00';
                for (let i = 0; i < 5; i++) {
                    const angle = (i / 5) * Math.PI * 2 + progress * 10;
                    const distance = progress * 30;
                    ctx.fillRect(
                        this.x + this.width / 2 + Math.cos(angle) * distance - 2,
                        this.y + this.height / 2 + Math.sin(angle) * distance - 2,
                        4, 4
                    );
                }
            } else {
                // Анимация смерти для спрайта
                ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
                ctx.scale(scale, scale);
                ctx.drawImage(this.image, -this.width / 2, -this.height / 2, this.width, this.height);
            }
            
            ctx.restore();
            return;
        }
        
        // Отрисовка живого врага
        if (!this.image || this.image.isPlaceholder) {
            // Рисуем летающего врага как НЛО
            ctx.fillStyle = '#FF4444';
            ctx.beginPath();
            ctx.ellipse(
                this.x + this.width / 2,
                this.y + this.height / 2,
                this.width / 2,
                this.height / 3,
                0, 0, Math.PI * 2
            );
            ctx.fill();
            
            // Купол
            ctx.fillStyle = '#FF8888';
            ctx.beginPath();
            ctx.arc(
                this.x + this.width / 2,
                this.y + this.height / 3,
                this.width / 3,
                0, Math.PI
            );
            ctx.fill();
            
            // Огни для обозначения направления
            ctx.fillStyle = this.directionX === 1 ? '#FFFF00' : '#00FFFF';
            ctx.fillRect(this.x, this.y + this.height / 2 - 5, 8, 10);
            
        } else {
            // Отражаем изображение если движется влево
            if (this.directionX === -1) {
                ctx.save();
                ctx.scale(-1, 1);
                ctx.drawImage(this.image, -this.x - this.width, this.y, this.width, this.height);
                ctx.restore();
            } else {
                ctx.drawImage(this.image, this.x, this.y, this.width, this.height);
            }
        }
    }
}