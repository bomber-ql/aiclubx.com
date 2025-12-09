// 音符频率数据
const notes = {
    'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23,
    'G4': 392.00, 'A4': 440.00, 'B4': 493.88, 'C5': 523.25
};

// 生日快乐歌的音符序列
const birthdaySong = [
    { note: 'C4', duration: 0.1875 },
    { note: 'C4', duration: 0.0625 },
    { note: 'D4', duration: 0.25 },
    { note: 'C4', duration: 0.25 },
    { note: 'F4', duration: 0.25 },
    { note: 'E4', duration: 0.5 },
    { note: 'C4', duration: 0.1875 },
    { note: 'C4', duration: 0.0625 },
    { note: 'D4', duration: 0.25 },
    { note: 'C4', duration: 0.25 },
    { note: 'G4', duration: 0.25 },
    { note: 'F4', duration: 0.5 },
    { note: 'C4', duration: 0.1875 },
    { note: 'C4', duration: 0.0625 },
    { note: 'C5', duration: 0.25 },
    { note: 'A4', duration: 0.25 },
    { note: 'F4', duration: 0.25 },
    { note: 'E4', duration: 0.25 },
    { note: 'D4', duration: 0.5 },
    { note: 'B4', duration: 0.1875 },
    { note: 'B4', duration: 0.0625 },
    { note: 'A4', duration: 0.25 },
    { note: 'F4', duration: 0.25 },
    { note: 'G4', duration: 0.25 },
    { note: 'F4', duration: 0.5 }
];

// 初始化Web Audio上下文
let audioContext = null;

// 烟花画布设置
const canvas = document.getElementById('fireworks');
const ctx = canvas.getContext('2d');

// 调整画布大小
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

// 监听窗口大小变化
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// 烟花粒子类
class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        const angle = Math.random() * Math.PI * 2;
        const velocity = Math.random() * 8 + 2;
        this.velocity = {
            x: Math.cos(angle) * velocity,
            y: Math.sin(angle) * velocity
        };
        this.alpha = 1;
        this.decay = Math.random() * 0.015 + 0.003;
        this.size = Math.random() * 2 + 1;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.restore();
    }

    update() {
        this.velocity.y += 0.05;
        this.x += this.velocity.x;
        this.y += this.velocity.y;
        this.alpha -= this.decay;
    }
}

// 创建烟花
function createFirework(x, y) {
    const particles = [];
    const color = `hsl(${Math.random() * 360}, 80%, 60%)`;
    const particleCount = Math.floor(Math.random() * 30) + 60;
    for(let i = 0; i < particleCount; i++) {
        particles.push(new Particle(x, y, color));
    }
    return particles;
}

// 烟花数组
let fireworks = [];

// 动画循环
let isPlaying = false;
let animationId = null;

function animate() {
    ctx.fillStyle = 'rgba(0, 0, 0, 1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    fireworks.forEach((particles, index) => {
        particles = particles.filter(particle => particle.alpha > 0);
        particles.forEach(particle => {
            particle.draw();
            particle.update();
        });
        if(particles.length === 0) {
            fireworks.splice(index, 1);
        }
        fireworks[index] = particles;
    });

    if (isPlaying) {
        animationId = requestAnimationFrame(animate);
    }
}

// 播放音符
async function playNote(frequency, duration) {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }

    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;

    gainNode.gain.setValueAtTime(0.5, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration);

    return new Promise(resolve => setTimeout(resolve, duration * 1000));
}

// 添加点击事件监听器
document.querySelector('.music-box').addEventListener('click', playBirthdaySong);

// 添加提示文本
const hint = document.createElement('div');
hint.className = 'hint';
hint.textContent = '按"R"键可以刷新页面';
document.body.appendChild(hint);

// 添加键盘事件监听
document.addEventListener('keydown', (e) => {
    if (e.key.toUpperCase() === 'R') {
        window.location.reload();
    }
});

// 播放生日快乐歌
let canPlay = true; // 控制是否可以播放音乐
async function playBirthdaySong() {
    if (isPlaying || !canPlay) return; // 如果正在播放或不允许播放，直接返回
    
    isPlaying = true;
    canPlay = false; // 设置为不可播放状态
    const musicBox = document.querySelector('.music-box');
    musicBox.classList.add('playing');

    // 启动烟花动画
    animate();

    // 获取八音盒的位置和尺寸
    const musicBoxRect = musicBox.getBoundingClientRect();
    
    // 创建一组烟花的函数
    const createFireworkGroup = () => {
        const fireworkCount = Math.floor(Math.random() * 3) + 3; // 3-5个烟花
        
        for(let i = 0; i < fireworkCount; i++) {
            // 随机位置，但确保在视窗范围内
            const margin = 100; // 边距，避免烟花太靠近边缘
            const x = Math.random() * (window.innerWidth - 2 * margin) + margin;
            const y = Math.random() * (window.innerHeight * 0.6) + window.innerHeight * 0.2;
            
            const firework = createFirework(x, y);
            fireworks.push(firework);
        }
    };

    // 创建5组烟花，每1.25秒一组
    const fireworkInterval = setInterval(createFireworkGroup, 1250);
    setTimeout(() => clearInterval(fireworkInterval), 1250 * 5);

    try {
        // 播放音乐
        for (const note of birthdaySong) {
            await playNote(notes[note.note], note.duration);
        }
    } finally {
        // 停止创建新的烟花
        clearInterval(fireworkInterval);
        // 等待所有烟花消失
        while (fireworks.length > 0) {
            await new Promise(resolve => setTimeout(resolve, 100));
        }
        
        if (animationId) {
            cancelAnimationFrame(animationId);
            animationId = null;
        }
        // 重置播放状态
        isPlaying = false;
        canPlay = true; // 重置为可播放状态，允许再次点击
        musicBox.classList.remove('playing');
    }
}