// 游戏配置
const GRID_SIZE = 20;
const GAME_SPEED = 150;
const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;

// 游戏元素
const OBSTACLES = ['#8B4513', '#A0522D', '#6B4423', '#8B7355'];
const FOODS = ['🍎', '🍕', '🍔', '🍦', '🍪', '🍫', '🍭', '🍇', '🍉', '🍊', '🍋', '🍌', '🍍', '🥝'];
const SNAKE_HEAD = '🐍';
// 蛇身将根据吃掉的食物类型显示对应的样式

class Game {
    constructor(canvas, ctx, scoreElement, gameOverElement, finalScoreElement, restartButton) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.scoreElement = scoreElement;
        this.gameOverElement = gameOverElement;
        this.finalScoreElement = finalScoreElement;
        this.restartButton = restartButton;

        this.snake = null;
        this.food = null;
        this.obstacles = [];
        this.direction = 'right';
        this.score = 0;
        this.gameActive = false;
        this.isPaused = false;
        this.gameLoop = null;

        this.handleKeyDown = this.handleKeyDown.bind(this);
        this.startGame = this.startGame.bind(this);
        this.togglePause = this.togglePause.bind(this);

        document.addEventListener('keydown', this.handleKeyDown);
        this.restartButton.addEventListener('click', this.startGame);
    }

    drawText(text, x, y, size) {
        if (OBSTACLES.includes(text)) {
            this.ctx.fillStyle = text;
            this.ctx.fillRect(x - size/2, y - size/2, size, size);
        } else {
            this.ctx.font = `${size}px Arial`;
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillStyle = 'black';
            this.ctx.fillText(text, x, y);
        }
    }

    createObstacles() {
        const obstacles = [];
        const numObstacles = 10;
        const centerX = Math.floor(this.canvas.width / 2 / GRID_SIZE) * GRID_SIZE;
        const centerY = Math.floor(this.canvas.height / 2 / GRID_SIZE) * GRID_SIZE;
        const safeRadius = 3 * GRID_SIZE;

        for (let i = 0; i < numObstacles; i++) {
            let x, y;
            do {
                x = Math.floor(Math.random() * (this.canvas.width / GRID_SIZE)) * GRID_SIZE;
                y = Math.floor(Math.random() * (this.canvas.height / GRID_SIZE)) * GRID_SIZE;
            } while (
                this.isPositionOccupied(x, y) ||
                Math.sqrt(Math.pow(x - centerX, 2) + Math.pow(y - centerY, 2)) < safeRadius
            );

            obstacles.push({
                x: x,
                y: y,
                type: OBSTACLES[Math.floor(Math.random() * OBSTACLES.length)]
            });
        }
        return obstacles;
    }

    createFood() {
        let x, y;
        do {
            x = Math.floor(Math.random() * (this.canvas.width / GRID_SIZE)) * GRID_SIZE;
            y = Math.floor(Math.random() * (this.canvas.height / GRID_SIZE)) * GRID_SIZE;
        } while (this.isPositionOccupied(x, y));

        const food = {
            x: x,
            y: y,
            type: FOODS[Math.floor(Math.random() * FOODS.length)]
        };



        return food;
    }

    isPositionOccupied(x, y) {
        // 检查是否与蛇身重叠
        for (const segment of this.snake) {
            if (segment.x === x && segment.y === y) return true;
        }

        // 检查是否与障碍物重叠
        for (const obstacle of this.obstacles) {
            if (obstacle.x === x && obstacle.y === y) return true;
        }

        // 检查是否与食物重叠
        if (this.food && this.food.x === x && this.food.y === y) return true;

        return false;
    }

    moveSnake() {
        if (!this.gameActive || this.isPaused) return;

        const head = { ...this.snake[0] };
        switch (this.direction) {
            case 'up': head.y -= GRID_SIZE; break;
            case 'down': head.y += GRID_SIZE; break;
            case 'left': head.x -= GRID_SIZE; break;
            case 'right': head.x += GRID_SIZE; break;
        }

        // 处理穿过边界
        if (head.x < 0) head.x = this.canvas.width - GRID_SIZE;
        if (head.x >= this.canvas.width) head.x = 0;
        if (head.y < 0) head.y = this.canvas.height - GRID_SIZE;
        if (head.y >= this.canvas.height) head.y = 0;

        // 检查碰撞
        if (
            this.checkCollisionWithSnake(head) ||
            this.checkCollisionWithObstacles(head)
        ) {
            this.gameOver();
            return;
        }

        // 更新蛇头类型
        head.type = SNAKE_HEAD;
        // 将原来的蛇头改为上一个食物的类型
        if (this.snake.length > 0) {
            this.snake[0].type = this.food.type;
        }
        this.snake.unshift(head);

        // 检查是否吃到食物
        if (head.x === this.food.x && head.y === this.food.y) {
            this.score += 10;
            this.scoreElement.textContent = `分数: ${this.score}`;
            this.food = this.createFood();
        } else {
            this.snake.pop();
        }
    }

    checkCollisionWithSnake(head) {
        return this.snake.some((segment, index) => {
            return index !== 0 && segment.x === head.x && segment.y === head.y;
        });
    }

    checkCollisionWithObstacles(head) {
        return this.obstacles.some(obstacle => {
            return obstacle.x === head.x && obstacle.y === head.y;
        });
    }

    drawDashedLine(startX, startY, endX, endY) {
        this.ctx.beginPath();
        this.ctx.setLineDash([5, 5]);
        this.ctx.strokeStyle = '#AAAAAA';
        this.ctx.moveTo(startX, startY);
        this.ctx.lineTo(endX, endY);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // 绘制虚线连接蛇头和食物
        if (this.snake && this.snake.length > 0 && this.food) {
            const head = this.snake[0];
            this.drawDashedLine(
                head.x + GRID_SIZE/2,
                head.y + GRID_SIZE/2,
                this.food.x + GRID_SIZE/2,
                this.food.y + GRID_SIZE/2
            );
        }

        // 绘制障碍物
        for (const obstacle of this.obstacles) {
            this.drawText(obstacle.type, obstacle.x + GRID_SIZE/2, obstacle.y + GRID_SIZE/2, GRID_SIZE);
        }

        // 绘制食物
        if (this.food) {
            this.drawText(this.food.type, this.food.x + GRID_SIZE/2, this.food.y + GRID_SIZE/2, GRID_SIZE);
        }

        // 绘制蛇
        for (const segment of this.snake) {
            this.drawText(segment.type, segment.x + GRID_SIZE/2, segment.y + GRID_SIZE/2, GRID_SIZE);
        }
        requestAnimationFrame(() => this.draw());
    }

    handleKeyDown(event) {
        if (!this.gameActive) return;

        if (event.key === ' ' || event.key === 'p' || event.key === 'P') {
            this.togglePause();
            return;
        }

        if (this.isPaused) return;

        switch (event.key) {
            case 'ArrowUp':
            case 'w':
                if (this.direction !== 'down') this.direction = 'up';
                break;
            case 'ArrowDown':
            case 's':
                if (this.direction !== 'up') this.direction = 'down';
                break;
            case 'ArrowLeft':
            case 'a':
                if (this.direction !== 'right') this.direction = 'left';
                break;
            case 'ArrowRight':
            case 'd':
                if (this.direction !== 'left') this.direction = 'right';
                break;
        }
    }

    gameOver() {
        this.gameActive = false;
        clearInterval(this.gameLoop);
        this.finalScoreElement.textContent = `最终分数: ${this.score}`;
        this.gameOverElement.style.display = 'block';
    }

    togglePause() {
        if (!this.gameActive) return;
        this.isPaused = !this.isPaused;
        if (this.isPaused) {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            this.ctx.fillStyle = 'white';
            this.ctx.font = '48px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('游戏暂停', this.canvas.width/2, this.canvas.height/2);
            this.ctx.font = '24px Arial';
            this.ctx.fillText('按空格键或P键继续', this.canvas.width/2, this.canvas.height/2 + 40);
        }
    }

    startGame() {
        // 清除之前的粒子动画
        if (this.particleAnimation) {
            cancelAnimationFrame(this.particleAnimation);
            this.particles = [];
        }

        // 初始化游戏状态
        const startX = Math.floor(this.canvas.width / 2 / GRID_SIZE) * GRID_SIZE;
        const startY = Math.floor(this.canvas.height / 2 / GRID_SIZE) * GRID_SIZE;
        this.snake = [
            { x: startX, y: startY, type: SNAKE_HEAD }
        ];
        this.direction = 'right';
        this.score = 0;
        this.gameActive = true;
        this.obstacles = this.createObstacles();
        this.food = this.createFood();

        // 重置UI
        this.gameOverElement.style.display = 'none';
        this.scoreElement.textContent = '分数: 0';

        // 清除之前的游戏循环
        if (this.gameLoop) clearInterval(this.gameLoop);

        // 开始新的游戏循环
        this.gameLoop = setInterval(() => {
            if (this.gameActive) {
                this.moveSnake();
                this.draw();
            }
        }, GAME_SPEED);
    }
}