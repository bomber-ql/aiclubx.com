// 获取画布和上下文
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// 颜色常量
const WHITE = '#FFFFFF';
const BLACK = '#000000';
const RED = '#FF0000';

// Vector2 类实现
class Vector2 {
    constructor(x = 0, y = 0) {
        this.x = x;
        this.y = y;
    }

    length() {
        return Math.sqrt(this.x * this.x + this.y * this.y);
    }

    normalize() {
        const len = this.length();
        if (len > 0) {
            return new Vector2(this.x / len, this.y / len);
        }
        return new Vector2();
    }
}

// 粒子类
class Particle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 6;
        this.vy = Math.random() * -5;
        this.color = `rgb(${Math.random()*255},${Math.random()*255},${Math.random()*255})`;
        this.life = 30;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.2;
        this.life--;
    }

    draw() {
        if (this.life > 0) {
            ctx.beginPath();
            ctx.fillStyle = this.color;
            ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

// 保龄球瓶类
class Pin {
    constructor(x, y) {
        this.base_x = x;
        this.base_y = y;
        this.knocked = false;
        this.collision_radius = 25;
        this.particles = [];
    }

    knock_over() {
        if (!this.knocked) {
            this.knocked = true;
            for (let i = 0; i < 20; i++) {
                this.particles.push(new Particle(this.base_x, this.base_y));
            }
        }
    }

    reset() {
        this.knocked = false;
        this.particles = [];
    }

    draw() {
        if (!this.knocked) {
            // 先绘制椭圆身体
            ctx.beginPath();
            ctx.strokeStyle = BLACK;
            ctx.ellipse(this.base_x, this.base_y - 30, 10, 30, 0, 0, Math.PI * 2);
            ctx.stroke();
            
            // 后绘制圆形头部，向上移动半个圆球的距离
            ctx.beginPath();
            ctx.strokeStyle = BLACK;
            ctx.arc(this.base_x, this.base_y - 68, 8, 0, Math.PI * 2);  // -60 改为 -68
            ctx.stroke();
        } else {
            // 更新和绘制粒子
            this.particles.forEach((particle, index) => {
                particle.update();
                if (particle.life <= 0) {
                    this.particles.splice(index, 1);
                } else {
                    particle.draw();
                }
            });
        }
    }
}

// 球类
class Ball {
    constructor() {
        this.pos = new Vector2(400, 500);
        this.vel = new Vector2(0, 0);
        this.active = false;
        this.radius = 8;
        this.aim_direction = new Vector2(0, -1);
        this.aim_power = 15;
    }

    update_aim(mouse_pos) {
        if (!this.active) {
            const dx = mouse_pos.x - this.pos.x;
            const dy = mouse_pos.y - this.pos.y;
            const direction = new Vector2(dx, dy);
            if (direction.length() > 0) {
                this.aim_direction = direction.normalize();
                this.aim_power = Math.min(Math.max(direction.length() / 20, 5), 25);
            }
        }
    }

    throw() {
        if (!this.active) {
            this.vel = new Vector2(
                this.aim_direction.x * this.aim_power,
                this.aim_direction.y * this.aim_power
            );
            this.active = true;
        }
    }

    update() {
        if (this.active) {
            this.pos.x += this.vel.x;
            this.pos.y += this.vel.y;
            this.vel.x *= 0.98;
            this.vel.y *= 0.98;

            if (this.pos.x < 0 || this.pos.x > 800 || this.pos.y < 50 ||
                Math.sqrt(this.vel.x * this.vel.x + this.vel.y * this.vel.y) < 0.5) {
                this.active = false;
                this.reset();
            }
        }
    }

    reset() {
        this.pos = new Vector2(400, 500);
        this.vel = new Vector2(0, 0);
        this.active = false;
        this.aim_direction = new Vector2(0, -1);
    }

    draw() {
        // 绘制球
        ctx.beginPath();
        ctx.fillStyle = BLACK;
        ctx.arc(this.pos.x, this.pos.y, this.radius, 0, Math.PI * 2);
        ctx.fill();

        // 绘制瞄准线
        if (!this.active) {
            ctx.beginPath();
            ctx.strokeStyle = RED;
            ctx.moveTo(this.pos.x, this.pos.y);
            ctx.lineTo(
                this.pos.x + this.aim_direction.x * 50,
                this.pos.y + this.aim_direction.y * 50
            );
            ctx.stroke();
        }
    }
}

// 游戏状态
let score = 0;
let ball = new Ball();
let pins = [];

// 初始化保龄球瓶
for (let row = 0; row < 4; row++) {
    for (let col = 0; col <= row; col++) {
        const x = 400 + (col - row/2) * 40;
        const y = 150 + row * 50;
        pins.push(new Pin(x, y));
    }
}

// 重置游戏
function reset_game() {
    ball.reset();
    pins.forEach(pin => pin.reset());
    score = 0;
}

// 鼠标事件处理
canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    const mousePos = {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top
    };
    ball.update_aim(mousePos);
});

canvas.addEventListener('click', () => {
    if (!ball.active) {
        ball.throw();
    }
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'r' || event.key === 'R') {
        reset_game();
    }
});

// 游戏主循环
function gameLoop() {
    // 清空画布
    ctx.fillStyle = WHITE;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 绘制球道
    ctx.beginPath();
    ctx.strokeStyle = BLACK;
    ctx.moveTo(350, 500);
    ctx.lineTo(450, 500);
    ctx.stroke();

    // 更新球的状态
    ball.update();

    // 碰撞检测
    if (ball.active) {
        pins.forEach(pin => {
            if (!pin.knocked) {
                const dx = ball.pos.x - pin.base_x;
                const dy = ball.pos.y - pin.base_y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < ball.radius + pin.collision_radius) {
                    pin.knock_over();
                    score++;
                }
            }
        });
    }

    // 绘制所有对象
    pins.forEach(pin => pin.draw());
    ball.draw();

    // 绘制分数
    ctx.fillStyle = BLACK;
    ctx.font = '24px Arial';
    ctx.fillText(`Score: ${score}`, 20, 30);
    ctx.fillText('Click to throw | Press R to reset', 20, 60);

    // 继续循环
    requestAnimationFrame(gameLoop);
}

// 启动游戏
gameLoop();