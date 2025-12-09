/**
 * 老虎机游戏 - 重构版
 */
document.addEventListener('DOMContentLoaded', () => {
    // 获取DOM元素
    const slotMachine = document.querySelector('.slot-machine');
    const machineBase = document.querySelector('.machine-base');
    const machineClicked = document.querySelector('.machine-clicked');
    const reels = [
        document.getElementById('reel1'),
        document.getElementById('reel2'),
        document.getElementById('reel3')
    ];
    const symbolLists = document.querySelectorAll('.symbol-list');
    const fireworksContainer = document.querySelector('.fireworks-container');
    
    // 声明音频上下文变量
    let audioContext;
    
    // 音符频率映射
    const noteFrequencies = {
        'C3': 130.81, 'G3': 196.00,
        'C5': 523.25, 'E5': 659.25, 'G5': 783.99,
        'A5': 880.00, 'B5': 987.77, 'C6': 1046.50
    };
    
    // 生成音符函数
    function playNote(frequency, duration, startTime = audioContext.currentTime) {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        
        gainNode.gain.setValueAtTime(0.3, startTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration - 0.05);
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.start(startTime);
        oscillator.stop(startTime + duration);
    }
    
    // 播放中奖旋律
    function playWinMelody() {
        const notes = ['C5', 'E5', 'G5', 'C6'];
        const duration = 0.2;
        notes.forEach((note, index) => {
            playNote(noteFrequencies[note], duration, audioContext.currentTime + index * duration);
        });
    }
    
    // 播放硬币声
    function playCoinSound() {
        const notes = ['C3', 'G3', 'C3', 'G3'];
        const duration = 0.1;
        notes.forEach((note, index) => {
            playNote(noteFrequencies[note], duration, audioContext.currentTime + index * duration);
        });
    }
    
    // 播放欢呼声
    function playCheerSound() {
        const notes = ['A5', 'B5', 'A5', 'B5'];
        const duration = 0.15;
        notes.forEach((note, index) => {
            playNote(noteFrequencies[note], duration, audioContext.currentTime + index * duration);
        });
    }
    
    // 游戏状态
    let isSpinning = false;
    
    // 播放背景音乐
    function playBackgroundMusic() {
        bgMusic.volume = 0.3; // 设置音量
        bgMusic.loop = true; // 循环播放
        bgMusic.play().catch(error => {
            console.log('自动播放被阻止:', error);
            // 添加提示，告知用户需要点击页面来启用音频
            const audioPrompt = document.createElement('div');
            audioPrompt.className = 'audio-prompt';
            audioPrompt.textContent = '点击页面启用音效';
            audioPrompt.style.position = 'fixed';
            audioPrompt.style.top = '10px';
            audioPrompt.style.left = '50%';
            audioPrompt.style.transform = 'translateX(-50%)';
            audioPrompt.style.padding = '10px 20px';
            audioPrompt.style.backgroundColor = 'rgba(0,0,0,0.7)';
            audioPrompt.style.color = 'white';
            audioPrompt.style.borderRadius = '5px';
            audioPrompt.style.zIndex = '1000';
            document.body.appendChild(audioPrompt);
            
            // 3秒后自动隐藏提示
            setTimeout(() => {
                if (document.body.contains(audioPrompt)) {
                    document.body.removeChild(audioPrompt);
                }
            }, 3000);
        });
    }
    
    // 不要自动播放背景音乐，等待用户交互
    
    // 符号配置
    const symbols = ['seven', 'cherry', 'bell', 'star', 'bar'];
    const symbolHeight = 100; // 每个符号的高度
    const finalSymbols = ['seven', 'seven', 'seven']; // 最终显示的符号（固定为777）
    
    /**
     * 初始化老虎机
     */
    function initSlotMachine() {
        // 为每个转轮创建符号
        reels.forEach((reel, reelIndex) => {
            const symbolList = reel.querySelector('.symbol-list');
            symbolList.innerHTML = ''; // 清空现有内容
            
            // 创建足够多的符号以实现无缝滚动
            for (let i = 0; i < 15; i++) {
                const symbolIndex = i % symbols.length;
                const symbolName = symbols[symbolIndex];
                
                const symbolElement = document.createElement('div');
                symbolElement.className = 'symbol';
                
                // 使用SVG符号
                symbolElement.innerHTML = createSymbolSVG(symbolName);
                
                symbolList.appendChild(symbolElement);
            }
        });
    }
    
    /**
     * 创建符号的SVG内容
     */
    function createSymbolSVG(symbolName) {
        // 根据符号名称返回对应的内联SVG
        const svgContent = {
            'seven': '<text x="50" y="70" font-size="80" font-weight="bold" fill="#FFD700" text-anchor="middle" stroke="#B8860B" stroke-width="2">7</text>',
            'cherry': '<circle cx="40" cy="50" r="15" fill="#FF0000"/><circle cx="60" cy="50" r="15" fill="#FF0000"/><path d="M40,35 Q50,20 60,35" stroke="#006400" stroke-width="4" fill="none"/>',
            'bell': '<path d="M35,65 Q50,30 65,65 L65,70 Q50,75 35,70 Z" fill="#FFD700" stroke="#B8860B" stroke-width="2"/><circle cx="50" cy="70" r="5" fill="#B8860B"/>',
            'star': '<path d="M50,20 L58,45 L85,45 L63,60 L70,85 L50,70 L30,85 L37,60 L15,45 L42,45 Z" fill="#FFD700" stroke="#B8860B" stroke-width="2"/>',
            'bar': '<rect x="25" y="40" width="50" height="20" fill="#B8860B" rx="2" ry="2"/><text x="50" y="55" font-size="14" fill="#FFD700" text-anchor="middle" font-weight="bold">BAR</text>'
        };
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="80" height="80">
            ${svgContent[symbolName]}
        </svg>`;
    }
    
    /**
     * 创建增强版烟花特效
     */
    function createFirework(x, y) {
        const colors = ['#ff0', '#f0f', '#0ff', '#ff4444', '#44ff44', '#f7d51d', '#ff7f00', '#ff3333', '#4444ff', '#ff00ff'];
        const particleCount = Math.floor(Math.random() * 10) + 15; // 每个烟花15-25个粒子
        
        // 创建烟花中心点
        const fireworkCenter = document.createElement('div');
        fireworkCenter.className = 'firework-center';
        fireworkCenter.style.left = x + 'px';
        fireworkCenter.style.top = y + 'px';
        fireworkCenter.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        fireworksContainer.appendChild(fireworkCenter);
        
        // 创建烟花粒子
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'firework-particle';
            particle.style.left = x + 'px';
            particle.style.top = y + 'px';
            particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            
            // 随机角度和距离
            const angle = Math.random() * Math.PI * 2;
            const distance = Math.random() * 100 + 50;
            const duration = Math.random() * 0.5 + 0.5; // 0.5-1秒的动画时间
            const delay = Math.random() * 0.2; // 随机延迟
            
            // 设置粒子动画
            particle.style.transform = `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance}px) scale(0)`;
            particle.style.transition = `transform ${duration}s ease-out ${delay}s, opacity ${duration}s ease-out ${delay}s`;
            particle.style.opacity = '0';
            
            fireworksContainer.appendChild(particle);
            
            // 启动动画
            setTimeout(() => {
                particle.style.opacity = '1';
                particle.style.transform = 'translate(0, 0) scale(1)';
            }, 10);
            
            // 动画结束后移除
            setTimeout(() => {
                if (fireworksContainer.contains(particle)) {
                    fireworksContainer.removeChild(particle);
                }
            }, (duration + delay) * 1000 + 100);
        }
        
        // 移除中心点
        setTimeout(() => {
            if (fireworksContainer.contains(fireworkCenter)) {
                fireworksContainer.removeChild(fireworkCenter);
            }
        }, 300);
    }

    /**
     * 庆祝胜利
     */
    function celebrate() {
        // 播放胜利音效组合
        playWinMelody();
        setTimeout(() => {
            playCoinSound();
        }, 800);
        setTimeout(() => {
            playCheerSound();
        }, 1200);
        
        // 创建更多更密集的烟花
        const fireworkBursts = 5; // 烟花爆发次数
        const fireworksPerBurst = 15; // 每次爆发的烟花数量
        
        for (let burst = 0; burst < fireworkBursts; burst++) {
            setTimeout(() => {
                for (let i = 0; i < fireworksPerBurst; i++) {
                    setTimeout(() => {
                        // 随机位置，但更集中在屏幕中央
                        const centerBias = 0.5; // 0-1之间，越大越集中在中心
                        const x = window.innerWidth * (0.5 + (Math.random() - 0.5) * (1 - centerBias));
                        const y = window.innerHeight * (0.5 + (Math.random() - 0.5) * (1 - centerBias));
                        createFirework(x, y);
                    }, i * 50); // 每个烟花间隔更短
                }
            }, burst * 800); // 每次爆发间隔
        }
    }

    /**
     * 旋转老虎机
     */
    function spin() {
        // 防止重复点击
        if (isSpinning) return;
        isSpinning = true;

        // 初始化音频上下文（如果尚未初始化）
        if (!audioContext) {
            audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
        
        // 切换到点击状态
        machineBase.style.display = 'none';
        machineClicked.style.display = 'block';
        slotMachine.classList.add('shake');
        
        // 短暂延迟后恢复基础状态（模拟按下后弹起）
        setTimeout(() => {
            machineClicked.style.display = 'none';
            machineBase.style.display = 'block';
        }, 300);
        
        // 播放旋转音效
        playCoinSound();
        
        // 播放滚动音效
        setTimeout(() => {
            playCoinSound();
        }, 300);
        
        // 启动符号滚动动画
        symbolLists.forEach((list, index) => {
            // 重置之前的变换
            list.style.transition = 'none';
            list.style.transform = 'translateY(0)';
            
            // 强制重排
            void list.offsetHeight;
            
            // 设置动画
            const delay = index * 0.5; // 每个转轮延迟启动
            const duration = 3 + delay;
            
            list.style.transition = `transform ${duration}s cubic-bezier(0.4, 0, 0.2, 1)`;
            list.style.transform = 'translateY(-1500px)';
        });
        
        // 动画结束后恢复状态并显示结果
        setTimeout(() => {
            // 停止摇晃
            slotMachine.classList.remove('shake');
            
            // 恢复基础状态
            machineClicked.style.display = 'none';
            machineBase.style.display = 'block';
            
            // 设置最终结果（777）
            symbolLists.forEach((list, index) => {
                list.style.transition = 'none';
                const targetSymbol = finalSymbols[index]; // 'seven'
                
                // 确保正确显示777
                // 找到seven在symbols数组中的索引
                const sevenIndex = symbols.indexOf(targetSymbol);
                if (sevenIndex !== -1) {
                    // 计算需要移动的距离，使seven显示在中间
                    const targetPosition = sevenIndex * symbolHeight;
                    list.style.transform = `translateY(-${targetPosition}px)`;
                }
            });
            
            // 触发胜利庆祝
            celebrate();
            
            // 重置状态
            isSpinning = false;
        }, 4000);
    }
    
    // 初始化老虎机
    initSlotMachine();
    
    // 添加点击事件
    slotMachine.addEventListener('click', spin);
});