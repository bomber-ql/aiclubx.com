// 游戏配置
const config = {
    rows: 20,
    cols: 10,
    cellSize: 20,  // 减小方块大小以适应手机屏幕
    colors: ['#FF0D72', '#0DC2FF', '#0DFF72', '#F538FF', '#FF8E0D', '#FFE138', '#3877FF']
};

// 控制按键提示
const controls = [
    { key: 'W', desc: '硬降 (Hard Drop)' },
    { key: 'A', desc: '左移 (Move Left)' },
    { key: 'S', desc: '下移 (Move Down)' },
    { key: 'D', desc: '右移 (Move Right)' },
    { key: 'J', desc: '逆转 (Rotate Left)' },
    { key: 'K', desc: '顺转 (Rotate Right)' }
];

// 方块形状定义
const tetrominoes = [
    [[1, 1, 1, 1]],  // I
    [[1, 1], [1, 1]], // O
    [[1, 1, 1], [0, 1, 0]], // T
    [[1, 1, 1], [1, 0, 0]], // L
    [[1, 1, 1], [0, 0, 1]], // J
    [[1, 1, 0], [0, 1, 1]], // S
    [[0, 1, 1], [1, 1, 0]]  // Z
];

// 游戏状态
let canvas, ctx;
let gameBoard;
let currentPiece, nextPiece;
let score = 0;
let gameLoop;
let gameOver = false;

// 初始化游戏
function init() {
    // 初始化移动端控制
    initMobileControls();

    canvas = document.createElement('canvas');
    const screenHeight = window.innerHeight - 40; // 考虑padding
    const screenWidth = window.innerWidth - 40;
    const isPortrait = screenHeight > screenWidth;
    
    // 动态调整单元格大小以适应屏幕
    if (isPortrait) {
        // 手机竖屏模式：基于屏幕宽度计算单元格大小
        config.cellSize = Math.floor(screenWidth / (config.cols + 6));
    } else {
        // PC或横屏模式：基于可用空间计算合适的单元格大小
        const maxCellWidth = Math.floor(screenWidth / (config.cols + 10));
        const maxCellHeight = Math.floor(screenHeight / config.rows);
        config.cellSize = Math.min(30, Math.min(maxCellWidth, maxCellHeight));
    }
    
    const gameHeight = config.cellSize * config.rows;
    const gameWidth = config.cellSize * (config.cols + (isPortrait ? 6 : 10));
    
    // 设置Canvas尺寸
    canvas.width = gameWidth;
    canvas.height = gameHeight;
    
    // 计算缩放比例，确保完整显示
    const scale = Math.min(1, Math.min(
        (screenWidth) / gameWidth,
        (screenHeight) / gameHeight
    ));
    
    // 应用缩放
    canvas.style.transform = `scale(${scale})`;
    canvas.style.transformOrigin = 'center';
    canvas.style.margin = 'auto';
    
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');

    gameBoard = Array(config.rows).fill().map(() => Array(config.cols).fill(0));
    createNewPiece();
    draw();
    
    document.addEventListener('keydown', handleKeyPress);
    startGame();
}

// 创建新方块
function createNewPiece() {
    if (!nextPiece) {
        nextPiece = {
            shape: tetrominoes[Math.floor(Math.random() * tetrominoes.length)],
            color: config.colors[Math.floor(Math.random() * config.colors.length)],
            x: Math.floor((config.cols - 2) / 2),
            y: 0
        };
    }
    currentPiece = nextPiece;
    nextPiece = {
        shape: tetrominoes[Math.floor(Math.random() * tetrominoes.length)],
        color: config.colors[Math.floor(Math.random() * config.colors.length)],
        x: Math.floor((config.cols - 2) / 2),
        y: 0
    };
}

// 绘制游戏界面
function draw() {
    // 清空画布
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 绘制游戏区域背景
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, config.cellSize * config.cols, canvas.height);

    // 绘制游戏区域边框
    ctx.strokeStyle = '#000';
    ctx.strokeRect(0, 0, config.cellSize * config.cols, canvas.height);

    // 绘制已固定的方块
    for (let row = 0; row < config.rows; row++) {
        for (let col = 0; col < config.cols; col++) {
            if (gameBoard[row][col]) {
                drawCell(col, row, gameBoard[row][col]);
            }
        }
    }

    // 绘制当前方块
    if (currentPiece) {
        currentPiece.shape.forEach((row, dy) => {
            row.forEach((value, dx) => {
                if (value) {
                    drawCell(currentPiece.x + dx, currentPiece.y + dy, currentPiece.color);
                }
            });
        });
    }

    // 判断屏幕方向
    const isPortrait = window.innerHeight > window.innerWidth;
    const infoAreaX = config.cellSize * config.cols + 10;

    // 绘制下一个方块预览
    ctx.fillStyle = '#fff';
    const previewSize = config.cellSize * 4;
    ctx.fillRect(infoAreaX, 0, previewSize, previewSize);
    ctx.strokeRect(infoAreaX, 0, previewSize, previewSize);
    
    if (nextPiece) {
        nextPiece.shape.forEach((row, dy) => {
            row.forEach((value, dx) => {
                if (value) {
                    ctx.fillStyle = nextPiece.color;
                    ctx.fillRect(
                        config.cellSize * (config.cols + 1) + dx * config.cellSize + 10,
                        dy * config.cellSize + 20,
                        config.cellSize - 1,
                        config.cellSize - 1
                    );
                }
            });
        });
    }

    // 绘制分数
    ctx.fillStyle = '#000';
    ctx.font = isPortrait ? '16px Arial' : '20px Arial';
    const scoreY = isPortrait ? previewSize + 30 : config.cellSize * 6;
    ctx.fillText(`分数/Score: ${score}`, infoAreaX, scoreY);
    
    // 绘制控制提示
    ctx.font = isPortrait ? '14px Arial' : '16px Arial';
    const controlStartY = isPortrait ? scoreY + 30 : config.cellSize * 8;
    const controlSpacing = isPortrait ? 20 : 25;
    controls.forEach((control, index) => {
        ctx.fillText(`${control.key}: ${control.desc}`, 
            infoAreaX, 
            controlStartY + index * controlSpacing
        );
    });

    if (gameOver) {
        // 添加半透明遮罩
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // 绘制游戏结束文字
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 36px Arial';
        const gameOverText = '游戏结束 / Game Over';
        const scoreText = `最终得分/Final Score: ${score}`;
        const restartText = '按空格键重新开始 / Press Space to Restart';
        
        // 计算文字位置使其居中显示
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        
        ctx.textAlign = 'center';
        ctx.fillText(gameOverText, centerX, centerY - 40);
        ctx.font = '24px Arial';
        ctx.fillText(scoreText, centerX, centerY + 10);
        ctx.fillText(restartText, centerX, centerY + 50);
    }
}

// 绘制单个方块
function drawCell(x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x * config.cellSize, y * config.cellSize, config.cellSize - 1, config.cellSize - 1);
}

// 碰撞检测
function isCollision(shape, testX, testY) {
    return shape.some((row, dy) => {
        return row.some((value, dx) => {
            if (!value) return false;
            const newX = testX + dx;
            const newY = testY + dy;
            return newX < 0 || newX >= config.cols || newY >= config.rows ||
                   (newY >= 0 && gameBoard[newY][newX]);
        });
    });
}

// 旋转方块
function rotate(matrix) {
    const N = matrix.length;
    const rotated = matrix[0].map((_, i) => matrix.map(row => row[i]).reverse());
    if (!isCollision(rotated, currentPiece.x, currentPiece.y)) {
        currentPiece.shape = rotated;
    }
}

// 处理键盘输入
function handleKeyPress(event) {
    // 阻止WASD和方向键的默认滚动行为
    if (['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(event.key.toLowerCase())) {
        event.preventDefault();
    }
    
    if (gameOver) {
        if (event.key === ' ') { // 空格键重新开始游戏
            gameOver = false;
            score = 0;
            gameBoard = Array(config.rows).fill().map(() => Array(config.cols).fill(0));
            createNewPiece();
            startGame();
        }
        return;
    }

    switch(event.key.toLowerCase()) {
        case 'a': // 左移
            if (!isCollision(currentPiece.shape, currentPiece.x - 1, currentPiece.y)) {
                currentPiece.x--;
            }
            break;
        case 'd': // 右移
            if (!isCollision(currentPiece.shape, currentPiece.x + 1, currentPiece.y)) {
                currentPiece.x++;
            }
            break;
        case 's': // 加速下落
            moveDown();
            break;
        case 'w': // 硬降
            while (!isCollision(currentPiece.shape, currentPiece.x, currentPiece.y + 1)) {
                currentPiece.y++;
                score += 2;
            }
            break;
        case 'j': // 逆时针旋转
            rotate(currentPiece.shape);
            break;
        case 'k': // 顺时针旋转
            rotate(currentPiece.shape);
            rotate(currentPiece.shape);
            rotate(currentPiece.shape);
            break;
    }
    draw();
}

// 方块下落
function moveDown() {
    if (!isCollision(currentPiece.shape, currentPiece.x, currentPiece.y + 1)) {
        currentPiece.y++;
        return true;
    }
    mergePiece();
    return false;
}

// 合并方块到游戏板
function mergePiece() {
    currentPiece.shape.forEach((row, dy) => {
        row.forEach((value, dx) => {
            if (value) {
                const newY = currentPiece.y + dy;
                const newX = currentPiece.x + dx;
                if (newY < 0 || gameBoard[0].some(cell => cell)) {
                    gameOver = true;
                    clearInterval(gameLoop);
                    draw();
                    return;
                }
                gameBoard[newY][newX] = currentPiece.color;
            }
        });
    });
    
    // 检查是否有完整的行
    let linesCleared = 0;
    for (let row = config.rows - 1; row >= 0; row--) {
        if (gameBoard[row].every(cell => cell)) {
            gameBoard.splice(row, 1);
            gameBoard.unshift(Array(config.cols).fill(0));
            linesCleared++;
            row++; // 重新检查当前行，因为上面的行下移了
        }
    }
    
    // 更新分数
    if (linesCleared > 0) {
        score += [0, 100, 300, 500, 800][linesCleared];
    }
    
    createNewPiece();
}

// 开始游戏
function startGame() {
    if (gameLoop) clearInterval(gameLoop);
    gameLoop = setInterval(() => {
        if (!gameOver) {
            moveDown();
            draw();
        }
    }, 1000);
}

// 移动端控制初始化
function initMobileControls() {
    // 获取移动端控制按钮
    const btnRotate = document.getElementById('btnRotate');
    const btnLeft = document.getElementById('btnLeft');
    const btnDown = document.getElementById('btnDown');
    const btnRight = document.getElementById('btnRight');

    if (!btnRotate || !btnLeft || !btnDown || !btnRight) {
        console.warn('Mobile control buttons not found');
        return;
    }

    // 处理触摸事件
    const handleTouch = (element, action) => {
        let intervalId = null;
        
        element.addEventListener('touchstart', (e) => {
            e.preventDefault();
            action();
            // 持续按住时重复执行动作
            intervalId = setInterval(action, 150);
        });

        element.addEventListener('touchend', (e) => {
            e.preventDefault();
            if (intervalId) {
                clearInterval(intervalId);
                intervalId = null;
            }
        });

        element.addEventListener('touchcancel', (e) => {
            e.preventDefault();
            if (intervalId) {
                clearInterval(intervalId);
                intervalId = null;
            }
        });
    };

    // 绑定按钮事件
    handleTouch(btnLeft, () => {
        if (!gameOver && !isCollision(currentPiece.shape, currentPiece.x - 1, currentPiece.y)) {
            currentPiece.x--;
            draw();
        }
    });

    handleTouch(btnRight, () => {
        if (!gameOver && !isCollision(currentPiece.shape, currentPiece.x + 1, currentPiece.y)) {
            currentPiece.x++;
            draw();
        }
    });

    handleTouch(btnDown, () => {
        if (!gameOver) {
            moveDown();
            draw();
        }
    });

    handleTouch(btnRotate, () => {
        if (!gameOver) {
            rotate(currentPiece.shape);
            draw();
        }
    });
}

// 初始化游戏
init();