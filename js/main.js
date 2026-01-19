// Главный файл для инициализации игры
window.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    
    const startBtn = document.getElementById('startBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const restartBtn = document.getElementById('restartBtn');
    
    // Создаем экземпляр игры
    const game = new Game(canvas, ctx);
    
    // Обработчики кнопок
    startBtn.addEventListener('click', () => {
        game.start();
        startBtn.disabled = true;
        pauseBtn.disabled = false;
    });
    
    pauseBtn.addEventListener('click', () => {
        game.togglePause();
        pauseBtn.textContent = game.paused ? 'Продолжить' : 'Пауза';
    });
    
    restartBtn.addEventListener('click', () => {
        game.restart();
        startBtn.disabled = true;
        pauseBtn.disabled = false;
        pauseBtn.textContent = 'Пауза';
    });
    
    // Инициализация игры
    game.init();
});