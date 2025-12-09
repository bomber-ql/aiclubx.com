// 粒子动画相关代码
const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');

// 设置canvas尺寸
function resizeCanvas() {
    canvas.width = window.innerWidth * 2; // 增加canvas宽度以确保覆盖整个视口
    canvas.height = 50;
    canvas.style.width = '200vw'; // 使用视口宽度单位
    canvas.style.height = '50px';
    canvas.style.position = 'relative';
    canvas.style.left = '50%';
    canvas.style.transform = 'translateX(-50%)';
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// 粒子类
class Particle {
    constructor() {
        this.reset();
        this.angle = Math.random() * Math.PI * 2;
        this.radius = Math.random() * 30 + 30;
        this.xOffset = Math.random() * window.innerWidth * 2;
    }

    reset() {
        this.angle = Math.random() * Math.PI * 2;
        this.radius = Math.random() * 30 + 30;
        this.xOffset = Math.random() * window.innerWidth * 2;
        this.size = Math.random() * 3 + 2;
        this.speed = Math.random() * 0.02 + 0.01;
        this.life = 1.0;
        this.alpha = 0.8;
        this.hue = Math.random() * 360;
    }

    update() {
        this.angle += this.speed;
        
        // 水平方向的DNA双螺旋运动
        this.x = this.xOffset + this.angle * 30;
        this.y = canvas.height/2 + Math.sin(this.angle) * this.radius;
        
        // 更新生命值和透明度
        this.life -= 0.005;
        this.alpha = this.life;
        
        // 检查粒子是否移出画面右侧
        if (this.x > canvas.width) {
            this.life = 0; // 标记粒子需要被移除
        }
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${this.hue}, 70%, 80%, ${this.alpha})`;
        ctx.fill();
    }
}

// 创建粒子数组
const particles = [];
const particleCount = 150;
for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
}

// 动画循环
function animate() {
    // 清除整个画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 更新和绘制存活的粒子
    for (let i = particles.length - 1; i >= 0; i--) {
        const particle = particles[i];
        particle.update();
        
        // 检查粒子是否应该被移除
        if (particle.life <= 0) {
            particles.splice(i, 1);
        } else {
            particle.draw();
        }
    }

    // 补充新粒子
    while (particles.length < particleCount) {
        particles.push(new Particle());
    }

    requestAnimationFrame(animate);
}

animate();