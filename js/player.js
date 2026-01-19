
// Класс игрока
class Player {
    constructor(x, y, width, height, images) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.images = images;
        
        // Физика
        this.velocityX = 0;
        this.velocityY = 0;
        this.speed = 300;
        this.jumpForce = -500;
        this.gravity = 1200;
        this.isOnGround = false;
        
        // Анимация
        this.state = 'idle'; // idle, running, jumping, attacking
        this.lastDirection = 'right'; // left, right
        this.animationTimer = 0;
        this.currentFrame = 0;
        this.attackAnimationTimer = 0;
        
        // Стрельба
        this.attackCooldown = 0;
        this.attackCooldownTime = 0.3; // 0.3 секунды между выстрелами
        this.projectiles = [];
    }
    
    // Обновление состояния игрока
    update(deltaTime, keys, platforms) {
        // Обновляем кулдаун атаки
        if (this.attackCooldown > 0) {
            this.attackCooldown -= deltaTime;
        }
        
        // Обновляем таймер анимации атаки
        if (this.state === 'attacking') {
            this.attackAnimationTimer += deltaTime;
            // Анимация атаки длится 0.2 секунды
            if (this.attackAnimationTimer > 0.2) {
                this.state = this.isOnGround ? 'idle' : 'jumping';
                this.attackAnimationTimer = 0;
            }
        }
        
        // Движение влево/вправо
        this.velocityX = 0;
        
        if (keys['ArrowLeft'] || keys['KeyA']) {
            this.velocityX = -this.speed;
            this.lastDirection = 'left';
            if (this.state !== 'attacking') {
                this.state = this.isOnGround ? 'running' : 'jumping';
            }
        }
        
        if (keys['ArrowRight'] || keys['KeyD']) {
            this.velocityX = this.speed;
            this.lastDirection = 'right';
            if (this.state !== 'attacking') {
                this.state = this.isOnGround ? 'running' : 'jumping';
            }
        }
        
        // Прыжок
        if ((keys['ArrowUp'] || keys['KeyW']) && this.isOnGround && this.state !== 'attacking') {
            this.velocityY = this.jumpForce;
            this.isOnGround = false;
            this.state = 'jumping';
        }
        
        // Атака (стрельба) - пробел или X
        if ((keys['Space'] || keys['KeyX']) && this.attackCooldown <= 0 && this.state !== 'attacking') {
            this.attack();
            this.attackCooldown = this.attackCooldownTime;
            this.state = 'attacking';
            this.attackAnimationTimer = 0;
        }
        
        // Применяем гравитацию
        this.velocityY += this.gravity * deltaTime;
        
        // Обновляем позицию
        this.x += this.velocityX * deltaTime;
        this.y += this.velocityY * deltaTime;
        
        // Обновляем снаряды
        this.updateProjectiles(deltaTime);
        
        // Проверяем коллизии с платформами
        this.isOnGround = false;
        platforms.forEach(platform => {
            if (Collision.check(this, platform)) {
                // Коллизия сверху
                if (this.velocityY > 0 && this.y + this.height > platform.y && this.y < platform.y) {
                    this.y = platform.y - this.height;
                    this.velocityY = 0;
                    this.isOnGround = true;
                    if (this.state === 'jumping' || this.state === 'attacking') {
                        this.state = this.state === 'attacking' ? 'attacking' : 'idle';
                    }
                }
                // Коллизия снизу
                else if (this.velocityY < 0 && this.y < platform.y + platform.height && this.y + this.height > platform.y + platform.height) {
                    this.y = platform.y + platform.height;
                    this.velocityY = 0;
                }
                // Коллизия слева
                else if (this.velocityX > 0 && this.x + this.width > platform.x && this.x < platform.x) {
                    this.x = platform.x - this.width;
                }
                // Коллизия справа
                else if (this.velocityX < 0 && this.x < platform.x + platform.width && this.x + this.width > platform.x + platform.width) {
                    this.x = platform.x + platform.width;
                }
            }
        });
        
        // Ограничение по границам экрана
        if (this.x < 0) this.x = 0;
        if (this.x + this.width > 800) this.x = 800 - this.width;
        
        // Обновление анимации
        this.updateAnimation(deltaTime);
    }
    
    // Атака (создание снаряда)
    attack() {
        const projectile = {
            x: this.lastDirection === 'right' ? this.x + this.width : this.x - 20,
            y: this.y + this.height / 2 - 10,
            width: 20,
            height: 20,
            speed: 500,
            direction: this.lastDirection,
            active: true
        };
        this.projectiles.push(projectile);
    }
    
    // Обновление снарядов
    updateProjectiles(deltaTime) {
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const projectile = this.projectiles[i];
            
            // Движение снаряда
            if (projectile.direction === 'right') {
                projectile.x += projectile.speed * deltaTime;
            } else {
                projectile.x -= projectile.speed * deltaTime;
            }
            
            // Удаление снарядов за пределами экрана
            if (projectile.x > 800 || projectile.x + projectile.width < 0) {
                this.projectiles.splice(i, 1);
            }
        }
    }
    
    // Обновление анимации
    updateAnimation(deltaTime) {
        this.animationTimer += deltaTime;
        
        // Если игрок стоит на месте и не атакует
        if (this.velocityX === 0 && this.isOnGround && this.state !== 'attacking' && this.state !== 'jumping') {
            this.state = 'idle';
        }
        
        // Анимация бега
        if (this.state === 'running' && this.animationTimer > 0.1) {
            this.currentFrame = this.currentFrame === 0 ? 1 : 0;
            this.animationTimer = 0;
        }
    }
    
    // Отрисовка игрока
    draw(ctx) {
        let image;
        
        switch (this.state) {
            case 'idle':
                image = this.images.playerIdle;
                break;
            case 'running':
                image = this.currentFrame === 0 ? this.images.playerRun1 : this.images.playerRun2;
                break;
            case 'jumping':
                image = this.images.playerJump;
                break;
            case 'attacking':
                image = this.images.playerAttack || this.images.playerIdle;
                break;
            default:
                image = this.images.playerIdle;
        }
        
        // Если изображение не загружено, рисуем цветной прямоугольник
        if (!image || image.isPlaceholder) {
            ctx.fillStyle = this.state === 'jumping' ? '#FF5555' : 
                           this.state === 'attacking' ? '#FFAA00' : '#5555FF';
            ctx.fillRect(this.x, this.y, this.width, this.height);
            
            // Глаза для обозначения направления
            ctx.fillStyle = 'white';
            if (this.lastDirection === 'right') {
                ctx.fillRect(this.x + this.width - 15, this.y + 15, 5, 5);
            } else {
                ctx.fillRect(this.x + 10, this.y + 15, 5, 5);
            }
            
            // Эффект атаки
            if (this.state === 'attacking') {
                ctx.fillStyle = 'rgba(255, 255, 0, 0.5)';
                if (this.lastDirection === 'right') {
                    ctx.fillRect(this.x + this.width, this.y, 30, this.height);
                } else {
                    ctx.fillRect(this.x - 30, this.y, 30, this.height);
                }
            }
        } else {
            // Отражаем изображение если смотрим влево
            if (this.lastDirection === 'left') {
                ctx.save();
                ctx.scale(-1, 1);
                ctx.drawImage(image, -this.x - this.width, this.y, this.width, this.height);
                ctx.restore();
            } else {
                ctx.drawImage(image, this.x, this.y, this.width, this.height);
            }
        }
        
        // Отрисовка снарядов
        this.drawProjectiles(ctx);
    }
    
    // Отрисовка снарядов
    drawProjectiles(ctx) {
        this.projectiles.forEach(projectile => {
            if (this.images.projectile && !this.images.projectile.isPlaceholder) {
                // Используем реальное изображение снаряда
                ctx.drawImage(this.images.projectile, projectile.x, projectile.y, projectile.width, projectile.height);
            } else {
                // Заглушка для снаряда - огненный шар
                ctx.fillStyle = '#FFFF00';
                ctx.beginPath();
                ctx.arc(projectile.x + projectile.width / 2, projectile.y + projectile.height / 2, projectile.width / 2, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.fillStyle = '#FF6600';
                ctx.beginPath();
                ctx.arc(projectile.x + projectile.width / 2, projectile.y + projectile.height / 2, projectile.width / 3, 0, Math.PI * 2);
                ctx.fill();
                
                // Эффект огненного хвоста
                ctx.fillStyle = '#FF3300';
                if (projectile.direction === 'right') {
                    ctx.beginPath();
                    ctx.moveTo(projectile.x, projectile.y + projectile.height / 2);
                    ctx.lineTo(projectile.x - 10, projectile.y + projectile.height / 4);
                    ctx.lineTo(projectile.x - 10, projectile.y + projectile.height * 3/4);
                    ctx.closePath();
                    ctx.fill();
                } else {
                    ctx.beginPath();
                    ctx.moveTo(projectile.x + projectile.width, projectile.y + projectile.height / 2);
                    ctx.lineTo(projectile.x + projectile.width + 10, projectile.y + projectile.height / 4);
                    ctx.lineTo(projectile.x + projectile.width + 10, projectile.y + projectile.height * 3/4);
                    ctx.closePath();
                    ctx.fill();
                }
            }
        });
    }
}