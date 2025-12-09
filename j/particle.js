class Arrow {
    constructor(x, y, targetX, targetY) {
        this.x = x;
        this.y = y;
        this.targetX = targetX;
        this.targetY = targetY;
        this.size = 20;
        this.opacity = 1;
        this.color = '#4CAF50';
        // 计算箭头指向食物的角度
        this.angle = Math.atan2(targetY - y, targetX - x);
    }

    update() {
        // 箭头闪烁效果
        this.opacity = 0.5 + Math.sin(Date.now() * 0.005) * 0.5;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.fillStyle = this.color;
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;

        // 绘制箭头
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);

        // 箭头主体
        ctx.beginPath();
        ctx.moveTo(-this.size/2, -this.size/4);
        ctx.lineTo(this.size/2, 0);
        ctx.lineTo(-this.size/2, this.size/4);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
    }
}

function createArrows(snakeX, snakeY, foodX, foodY, arrows) {
    // 清除现有的箭头
    arrows.length = 0;
    
    // 在蛇周围创建4个箭头指向食物
    const positions = [
        { x: snakeX - 60, y: snakeY },
        { x: snakeX + 60, y: snakeY },
        { x: snakeX, y: snakeY - 60 },
        { x: snakeX, y: snakeY + 60 }
    ];

    for (const pos of positions) {
        arrows.push(new Arrow(pos.x, pos.y, foodX, foodY));
    }
}

function updateArrows(arrows, ctx) {
    if (arrows.length === 0) return false;
    
    // 更新箭头状态
    for (const arrow of arrows) {
        arrow.update();
    }
    
    // 渲染箭头
    ctx.save();
    for (const arrow of arrows) {
        arrow.draw(ctx);
    }
    ctx.restore();
    
    return true;
}