
// Основной класс игры
class Game {
    constructor(canvas, ctx) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.width = canvas.width;
        this.height = canvas.height;
        
        // Игровые объекты
        this.player = null;
        this.platforms = [];
        this.enemies = [];
        this.coins = [];
        
        // Игровые параметры
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.gameOver = false;
        this.paused = false;
        
        // Время и анимация
        this.lastTime = 0;
        this.deltaTime = 0;
        
        // Обработчик ввода
        this.inputHandler = new InputHandler();
        
        // Загрузка изображений
        this.images = {};
        this.loadImages();
    }
    
    // Загрузка изображений
    loadImages() {
        const imageSources = {
            playerIdle: 'assets/images/player/idle.png',
            playerRun1: 'assets/images/player/run1.png',
            playerRun2: 'assets/images/player/run2.png',
            playerJump: 'assets/images/player/jump.png',
            playerAttack: 'assets/images/player/attack.png',
            projectile: 'assets/images/hit.png',
            enemy: 'assets/images/enemy.png',
            coin: 'assets/images/coin.png',
            platform: 'assets/images/platform.png',
            background: 'assets/images/background.png'
        };
        
        let loadedImages = 0;
        const totalImages = Object.keys(imageSources).length;
        
        for (const key in imageSources) {
            this.images[key] = new Image();
            this.images[key].onload = () => {
                loadedImages++;
                if (loadedImages === totalImages) {
                    this.init();
                }
            };
            this.images[key].src = imageSources[key];
            // Заглушки на случай ошибок загрузки
            this.images[key].onerror = () => {
                console.warn(`Не удалось загрузить изображение: ${imageSources[key]}`);
                // Создаем цветной прямоугольник вместо изображения
                this.images[key].isPlaceholder = true;
                loadedImages++;
                if (loadedImages === totalImages) {
                    this.init();
                }
            };
        }
    }
    
    // Инициализация игры
    init() {
        this.createPlayer();
        this.createLevel();
        this.updateUI();
    }
    
    // Создание игрока
    createPlayer() {
        this.player = new Player(
            this.width / 4,
            this.height / 2,
            40,
            60,
            this.images
        );
    }
    
    // Создание уровня
    createLevel() {
        // Очищаем предыдущие объекты
        this.platforms = [];
        this.enemies = [];
        this.coins = [];
        
        // Создаем платформы
        this.platforms.push(new Platform(0, this.height - 40, this.width, 40, this.images.platform));
        
        // Платформы для первого уровня
        if (this.level === 1) {
            this.platforms.push(new Platform(100, 400, 150, 20, this.images.platform));
            this.platforms.push(new Platform(300, 350, 150, 20, this.images.platform));
            this.platforms.push(new Platform(500, 300, 150, 20, this.images.platform));
            this.platforms.push(new Platform(200, 250, 150, 20, this.images.platform));
            this.platforms.push(new Platform(400, 200, 150, 20, this.images.platform));
            this.platforms.push(new Platform(600, 150, 150, 20, this.images.platform));
            
            // Добавляем летающих врагов
            this.enemies.push(new Enemy(100, 100, 40, 30, this.images.enemy, 50, 750, 50, 400));
            this.enemies.push(new Enemy(400, 200, 40, 30, this.images.enemy, 50, 750, 80, 350));
            this.enemies.push(new Enemy(600, 150, 40, 30, this.images.enemy, 100, 700, 60, 300));
            
            // Добавляем монеты
            this.coins.push(new Coin(150, 360, 25, 25, this.images.coin));
            this.coins.push(new Coin(350, 310, 25, 25, this.images.coin));
            this.coins.push(new Coin(550, 260, 25, 25, this.images.coin));
            this.coins.push(new Coin(250, 210, 25, 25, this.images.coin));
            this.coins.push(new Coin(450, 160, 25, 25, this.images.coin));
        }
        // Второй уровень
        else if (this.level === 2) {
            // Увеличиваем расстояния между платформами для лучшей проходимости
            this.platforms.push(new Platform(100, 450, 100, 20, this.images.platform));
            this.platforms.push(new Platform(250, 400, 100, 20, this.images.platform));
            this.platforms.push(new Platform(400, 350, 100, 20, this.images.platform));
            this.platforms.push(new Platform(550, 300, 100, 20, this.images.platform));
            this.platforms.push(new Platform(200, 250, 100, 20, this.images.platform));
            this.platforms.push(new Platform(350, 200, 100, 20, this.images.platform));
            this.platforms.push(new Platform(500, 150, 100, 20, this.images.platform));
            
            // Больше летающих врагов с разными траекториями
            this.enemies.push(new Enemy(150, 100, 35, 25, this.images.enemy, 40, 760, 40, 420));
            this.enemies.push(new Enemy(400, 180, 35, 25, this.images.enemy, 60, 740, 50, 400));
            this.enemies.push(new Enemy(600, 120, 35, 25, this.images.enemy, 80, 720, 60, 380));
            this.enemies.push(new Enemy(300, 250, 35, 25, this.images.enemy, 100, 700, 70, 360));
            this.enemies.push(new Enemy(500, 200, 35, 25, this.images.enemy, 120, 680, 80, 340));
            
            // Больше монет
            for (let i = 0; i < 8; i++) {
                this.coins.push(new Coin(150 + i * 80, 410 - i * 30, 25, 25, this.images.coin));
            }
        }
    }
    
    // Запуск игры
    start() {
        if (!this.gameOver) {
            this.gameLoop();
        }
    }
    
    // Переключение паузы
    togglePause() {
        this.paused = !this.paused;
        if (!this.paused) {
            this.gameLoop();
        }
    }
    
    // Перезапуск игры
    restart() {
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.gameOver = false;
        this.paused = false;
        this.init();
        this.updateUI();
    }
    
    // Игровой цикл
    gameLoop(timestamp = 0) {
        if (this.paused || this.gameOver) return;
        
        this.deltaTime = (timestamp - this.lastTime) / 1000;
        this.lastTime = timestamp;
        
        // Обновление состояния игры
        this.update();
        
        // Отрисовка
        this.render();
        
        // Продолжаем цикл
        requestAnimationFrame((time) => this.gameLoop(time));
    }
    
    // Обновление состояния игры
    update() {
        // Обновление игрока
        this.player.update(this.deltaTime, this.inputHandler.keys, this.platforms);
        
        // Обновление врагов
        this.enemies.forEach(enemy => {
            enemy.update(this.deltaTime);
        });
        
        // Проверка коллизий снарядов с врагами
        for (let i = this.player.projectiles.length - 1; i >= 0; i--) {
            const projectile = this.player.projectiles[i];
            
            for (let j = this.enemies.length - 1; j >= 0; j--) {
                const enemy = this.enemies[j];
                
                if (enemy.alive && Collision.check(projectile, enemy)) {
                    // Убиваем врага снарядом
                    enemy.kill();
                    this.score += 50;
                    this.updateUI();
                    
                    // Удаляем снаряд
                    this.player.projectiles.splice(i, 1);
                    break;
                }
            }
        }
        
        // Удаляем мертвых врагов, у которых завершилась анимация
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            if (!this.enemies[i].alive && this.enemies[i].isDeathAnimationComplete()) {
                this.enemies.splice(i, 1);
            }
        }
        
        // Проверка коллизий с врагами
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];
            
            if (enemy.alive && Collision.check(this.player, enemy)) {
                // Проверяем, прыгает ли игрок на врага (игрок движется вниз и находится выше врага)
                if (this.player.velocityY > 0 && 
                    this.player.y + this.player.height < enemy.y + enemy.height / 2) {
                    // Убиваем врага прыжком
                    enemy.kill();
                    this.score += 50; // Больше очков за убийство врага
                    this.player.velocityY = -200; // Небольшой отскок после убийства
                    this.updateUI();
                } else {
                    // Игрок получает урон
                    this.playerHit();
                }
            }
        }
        
        // Проверка коллизий с монетами
        for (let i = this.coins.length - 1; i >= 0; i--) {
            if (Collision.check(this.player, this.coins[i])) {
                this.score += 10;
                this.coins.splice(i, 1);
                this.updateUI();
                
                // Проверка на завершение уровня
                if (this.coins.length === 0) {
                    this.nextLevel();
                }
            }
        }
        
        // Проверка на выход за пределы экрана
        if (this.player.y > this.height) {
            this.playerHit();
        }
    }
    
    // Обработка попадания по игроку
    playerHit() {
        this.lives--;
        this.updateUI();
        
        if (this.lives <= 0) {
            this.gameOver = true;
            alert(`Игра окончена! Ваш счет: ${this.score}`);
        } else {
            // Перезапуск позиции игрока
            this.player.x = this.width / 4;
            this.player.y = this.height / 2;
            this.player.velocityY = 0;
            // Очищаем снаряды при получении урона
            this.player.projectiles = [];
        }
    }
    
    // Переход на следующий уровень
    nextLevel() {
        this.level++;
        this.updateUI();
        
        if (this.level > 2) {
            this.gameOver = true;
            alert(`Поздравляем! Вы прошли все уровни! Итоговый счет: ${this.score}`);
        } else {
            this.createLevel();
            this.player.x = this.width / 4;
            this.player.y = this.height / 2;
            this.player.velocityY = 0;
            // Очищаем снаряды при переходе на новый уровень
            this.player.projectiles = [];
        }
    }
    
    // Отрисовка игры
    render() {
        // Очистка экрана
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        // Рисуем фон
        if (this.images.background && !this.images.background.isPlaceholder) {
            this.ctx.drawImage(this.images.background, 0, 0, this.width, this.height);
        } else {
            // Запасной фон
            this.ctx.fillStyle = '#87CEEB';
            this.ctx.fillRect(0, 0, this.width, this.height);
        }
        
        // Рисуем платформы
        this.platforms.forEach(platform => {
            platform.draw(this.ctx);
        });
        
        // Рисуем монеты
        this.coins.forEach(coin => {
            coin.draw(this.ctx);
        });
        
        // Рисуем врагов
        this.enemies.forEach(enemy => {
            enemy.draw(this.ctx);
        });
        
        // Рисуем игрока
        this.player.draw(this.ctx);
        
        // Сообщение о паузе
        if (this.paused) {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            this.ctx.fillRect(0, 0, this.width, this.height);
            
            this.ctx.fillStyle = 'white';
            this.ctx.font = '48px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('ПАУЗА', this.width / 2, this.height / 2);
        }
        
        // Сообщение о конце игры
        if (this.gameOver) {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            this.ctx.fillRect(0, 0, this.width, this.height);
            
            this.ctx.fillStyle = 'white';
            this.ctx.font = '48px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('ИГРА ОКОНЧЕНА', this.width / 2, this.height / 2 - 50);
            
            this.ctx.font = '24px Arial';
            this.ctx.fillText(`Ваш счет: ${this.score}`, this.width / 2, this.height / 2 + 20);
            
            this.ctx.font = '20px Arial';
            this.ctx.fillText('Нажмите "Рестарт" для новой игры', this.width / 2, this.height / 2 + 60);
        }
    }
    
    // Обновление интерфейса
    updateUI() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('lives').textContent = this.lives;
        document.getElementById('level').textContent = this.level;
    }
}