
// Обработчик пользовательского ввода
class InputHandler {
    constructor() {
        this.keys = {};
        
        // Обработчики событий клавиатуры
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
        });
        
        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
        
        // Предотвращение стандартного поведения для игровых клавиш
        window.addEventListener('keydown', (e) => {
            if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyX'].includes(e.code)) {
                e.preventDefault();
            }
        });
    }
}