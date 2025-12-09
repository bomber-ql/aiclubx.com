/**
 * 动态背景渐变效果
 * 创建一个平滑过渡的背景颜色渐变，包含多种配色风格
 */

class BackgroundGradient {
    constructor() {
        // 颜色配置
        this.colorSets = [
            // 明亮活泼系列
            ['#ee7752', '#e73c7e', '#23a6d5', '#23d5ab'], // 原始配色
            ['#4158D0', '#C850C0', '#FFCC70'], // 紫蓝渐变
            ['#0093E9', '#80D0C7'], // 蓝绿渐变
            ['#8EC5FC', '#E0C3FC'], // 蓝紫渐变
            ['#FFDEE9', '#B5FFFC'], // 粉青渐变
            ['#FFF886', '#F072B6'], // 黄粉渐变
            ['#D9AFD9', '#97D9E1'], // 粉蓝渐变
            
            // 莫兰迪柔和系列
            ['#d8caaf', '#b8a390', '#a1867f', '#6d5f65'], // 莫兰迪经典
            ['#a3bbb0', '#7c9c8c', '#546a7b', '#414c5e'], // 莫兰迪蓝绿
            ['#e1c4a9', '#c19277', '#9a7055', '#563e3b'], // 莫兰迪暖阳
            ['#cfdbd5', '#b5c9c3', '#a9b4ac', '#788585'], // 莫兰迪花园
            ['#c7bbcb', '#a296a9', '#7a6f7d', '#56505a'], // 莫兰迪薰衣草
            
            // 霓虹系列
            ['#ff00cc', '#333399', '#00ccff'], // 赛博朋克
            ['#ff0080', '#ff8c00', '#40e0d0'], // 复古霓虹
            ['#ff3cac', '#562b7c', '#2b86c5'], // 夜店风
            ['#ff00f0', '#0050ff', '#00ffb8'], // 未来科技
            
            // 柔和渐变系列
            ['#aac9ff', '#f3aeff', '#ffa6cd', '#ff9887'], // 软糖
            ['#ffd1ff', '#fad0c4', '#ffd1ff', '#c1e8fb'], // 棉花糖
            ['#feada6', '#f5efef', '#f5efef', '#e2d1c3'], // 蜜桃
            ['#a1c4fd', '#c2e9fb', '#c2e9fb', '#e6dee9'], // 静谧
            
            // 生物科技系列
            ['#0ba360', '#3cba92', '#30cfd0', '#330867'], // 基因矩阵
            ['#60efb8', '#58d5c9', '#43b3c4', '#2f4877'], // 数据海洋
            ['#43e97b', '#38f9d7', '#3f72af', '#112c4a'], // 神经网络
            
            // 深色商务系列
            ['#434343', '#757575', '#9e9e9e', '#e0e0e0'], // 专业灰
            ['#000428', '#004e92', '#2980b9', '#6dd5fa'], // 深海蓝
            ['#0f0c29', '#302b63', '#24243e', '#484791'], // 午夜紫
            
            // AI主题特别系列
            ['#3a1c71', '#d76d77', '#ffaf7b'], // AI思维
            ['#667eea', '#764ba2', '#6B8DD6'], // 数字智能
            ['#7F7FD5', '#86A8E7', '#91EAE4'], // 量子计算
            ['#22E1FF', '#1D8FE1', '#625EB1'], // 人工智能
            
            // 自然生态系列
            ['#76b852', '#8DC26F', '#a8e063', '#56ab2f'], // 春日绿
            ['#00c3ff', '#77e3ec', '#88f0e3', '#3aaf85'], // 清澈蓝
            ['#ffb347', '#ffcc33', '#f5e07e', '#f7d48b'], // 秋日金
            ['#eecda3', '#ef629f', '#e5b1b5', '#d7a7af']  // 花卉粉
        ];
        
        // 为每个颜色组添加名称属性，用于调试
        this.colorSetNames = [
            "原始配色", "紫蓝渐变", "蓝绿渐变", "蓝紫渐变", "粉青渐变", "黄粉渐变", "粉蓝渐变",
            "莫兰迪经典", "莫兰迪蓝绿", "莫兰迪暖阳", "莫兰迪花园", "莫兰迪薰衣草",
            "赛博朋克", "复古霓虹", "夜店风", "未来科技", 
            "软糖", "棉花糖", "蜜桃", "静谧",
            "基因矩阵", "数据海洋", "神经网络",
            "专业灰", "深海蓝", "午夜紫",
            "AI思维", "数字智能", "量子计算", "人工智能",
            "春日绿", "清澈蓝", "秋日金", "花卉粉"
        ];
        
        this.currentColorSetIndex = Math.floor(Math.random() * this.colorSets.length);
        this.nextColorSetIndex = this.getRandomColorSetIndex();
        
        this.currentColors = [...this.colorSets[this.currentColorSetIndex]];
        this.targetColors = [...this.colorSets[this.nextColorSetIndex]];
        
        // 渐变配置 - 调整为更适合的时间
        this.transitionDuration = 15; // 颜色过渡时间(秒)，改回15秒
        this.holdDuration = 10; // 保持颜色的时间(秒)，改回10秒
        this.transitionIncrement = 1 / (this.transitionDuration * 60); // 假设60FPS
        
        this.isTransitioning = false;
        this.holdTimer = this.holdDuration * 1000; // 毫秒
        
        // 调试模式
        this.debug = true;
        
        // 立即应用初始背景渐变
        this.applyInitialGradient();
        
        // 记录初始颜色组
        if (this.debug) {
            console.log(`初始颜色组: ${this.colorSetNames[this.currentColorSetIndex]}`);
            console.log(`下一颜色组: ${this.colorSetNames[this.nextColorSetIndex]}`);
        }
        
        // 动画帧
        this.animationFrame = null;
        
        // 启动动画
        this.animate();
    }
    
    // 立即应用初始渐变背景
    applyInitialGradient() {
        const colors = this.colorSets[this.currentColorSetIndex];
        const gradientStr = `linear-gradient(-45deg, ${colors.join(', ')})`;
        document.body.style.background = gradientStr;
        document.body.style.backgroundSize = '400% 400%';
        document.body.style.animation = 'gradient 15s ease infinite'; // 保持与transitionDuration一致
    }
    
    getRandomColorSetIndex() {
        // 确保选择的下一个颜色组与当前颜色组有明显区别
        let newIndex;
        let attempts = 0;
        const maxAttempts = 5; // 最多尝试5次找到合适的颜色组
        
        do {
            newIndex = Math.floor(Math.random() * this.colorSets.length);
            attempts++;
            
            // 如果尝试次数过多，就接受任何不同的颜色组
            if (attempts >= maxAttempts) {
                break;
            }
            
            // 检查新颜色组是否与当前颜色组在同一主题系列
            const currentGroupType = Math.floor(this.currentColorSetIndex / 7);
            const newGroupType = Math.floor(newIndex / 7);
            
            // 如果在同一系列，有70%的概率重新选择
            if (currentGroupType === newGroupType && Math.random() < 0.7) {
                continue;
            }
            
        } while (newIndex === this.currentColorSetIndex);
        
        return newIndex;
    }
    
    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    }
    
    rgbToHex(r, g, b) {
        return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
    }
    
    interpolateColor(color1, color2, factor) {
        const rgb1 = this.hexToRgb(color1);
        const rgb2 = this.hexToRgb(color2);
        
        if (!rgb1 || !rgb2) return color1;
        
        const r = Math.round(rgb1.r + factor * (rgb2.r - rgb1.r));
        const g = Math.round(rgb1.g + factor * (rgb2.g - rgb1.g));
        const b = Math.round(rgb1.b + factor * (rgb2.b - rgb1.b));
        
        return this.rgbToHex(r, g, b);
    }
    
    updateBackgroundGradient() {
        // 如果当前颜色组和目标颜色组长度不一样，调整到较短的一个
        const colorCount = Math.min(this.currentColors.length, this.targetColors.length);
        
        // 插值当前的颜色值
        const interpolatedColors = [];
        for (let i = 0; i < colorCount; i++) {
            interpolatedColors.push(this.interpolateColor(
                this.currentColors[i], 
                this.targetColors[i], 
                this.transitionProgress
            ));
        }
        
        // 构建CSS渐变字符串
        let gradientStr = `linear-gradient(-45deg, ${interpolatedColors.join(', ')})`;
        document.body.style.background = gradientStr;
        document.body.style.backgroundSize = '400% 400%';
        document.body.style.animation = 'gradient 15s ease infinite'; // 保持与CSS一致
    }
    
    update() {
        if (this.isTransitioning) {
            // 更新过渡进度
            this.transitionProgress += this.transitionIncrement;
            
            // 每10%显示一次过渡进度
            if (this.debug && Math.floor(this.transitionProgress * 10) !== Math.floor((this.transitionProgress - this.transitionIncrement) * 10)) {
                console.log(`颜色过渡: ${Math.floor(this.transitionProgress * 100)}%`);
            }
            
            if (this.transitionProgress >= 1) {
                // 过渡完成
                this.transitionProgress = 0;
                this.isTransitioning = false;
                this.holdTimer = this.holdDuration * 1000;
                
                // 更新当前颜色为目标颜色
                this.currentColorSetIndex = this.nextColorSetIndex;
                this.currentColors = [...this.colorSets[this.currentColorSetIndex]];
                
                // 选择下一个颜色组
                this.nextColorSetIndex = this.getRandomColorSetIndex();
                this.targetColors = [...this.colorSets[this.nextColorSetIndex]];
                
                if (this.debug) {
                    console.log(`当前颜色组: ${this.colorSetNames[this.currentColorSetIndex]}`);
                    console.log(`下一颜色组: ${this.colorSetNames[this.nextColorSetIndex]}`);
                    console.log(`保持当前颜色${this.holdDuration}秒`);
                }
            }
            
            this.updateBackgroundGradient();
        } else {
            // 在保持阶段
            this.holdTimer -= 16.67; // 约60FPS下每帧的毫秒数
            
            if (this.holdTimer <= 0) {
                // 保持时间结束，开始新的过渡
                this.isTransitioning = true;
                
                if (this.debug) {
                    console.log(`开始过渡到: ${this.colorSetNames[this.nextColorSetIndex]}`);
                }
            }
        }
    }
    
    animate() {
        this.update();
        this.animationFrame = requestAnimationFrame(this.animate.bind(this));
    }
}

// 立即执行，不等待DOMContentLoaded事件
const backgroundGradient = new BackgroundGradient();

// 为了保险起见，DOMContentLoaded时也检查一下
document.addEventListener('DOMContentLoaded', () => {
    // 检查背景是否已应用，如果没有，重新应用
    if (!document.body.style.background.includes('linear-gradient')) {
        backgroundGradient.applyInitialGradient();
    }
});