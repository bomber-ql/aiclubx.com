import pygame
import sys
import math
import random  # 移到这里

# 颜色常量
WHITE = (255, 255, 255)
BLACK = (0, 0, 0)
RED = (255, 0, 0)

# 初始化pygame
pygame.init()
screen = pygame.display.set_mode((800, 600))
pygame.display.set_caption("线段保龄球")
clock = pygame.time.Clock()

# 尝试更多中文字体选项
try:
    font = pygame.font.Font("SimHei.ttf", 24)  # 尝试使用黑体
except:
    try:
        font = pygame.font.Font(None, 24)  # 使用默认字体但减小字号
    except:
        font = pygame.font.SysFont(None, 24)

# 修改 Pin 类的 __init__ 方法
class Pin:
    def __init__(self, x, y):
        self.base_x = x
        self.base_y = y
        self.angle = 0
        self.knocked = False
        self.collision_radius = 25  # 增大碰撞半径
    
    # 移除不使用的 get_rotated_segments 方法
    def knock_over(self):
        """将瓶子设置为倒下状态"""
        if not self.knocked:
            self.angle = 90  # 旋转90度倒下
            self.knocked = True
    
    def reset(self):
        """重置瓶子状态"""
        self.angle = 0
        self.knocked = False
    
    def get_rotated_segments(self):
        """获取旋转后的线段坐标"""
        rotated = []
        for seg in self.segments:
            p1 = pygame.Vector2(seg[0]).rotate(self.angle) + pygame.Vector2(self.base_x, self.base_y)
            p2 = pygame.Vector2(seg[1]).rotate(self.angle) + pygame.Vector2(self.base_x, self.base_y)
            rotated.append((p1, p2))
        return rotated
    
    def draw(self, surface):
        # 根据角度旋转绘制瓶子
        if self.knocked:
            # 绘制倒下的瓶子（横向椭圆）
            rotated_rect = pygame.Rect(self.base_x - 30, self.base_y - 10, 60, 20)
            pygame.draw.ellipse(surface, BLACK, rotated_rect, 2)
        else:
            # 绘制直立瓶子
            ellipse_rect = pygame.Rect(self.base_x - 10, self.base_y - 30, 20, 60)
            pygame.draw.ellipse(surface, BLACK, ellipse_rect, 2)
            pygame.draw.circle(surface, BLACK, (self.base_x, self.base_y - 40), 8, 2)

# 在文件开头添加随机库
import random

# 添加粒子类
class Particle:
    def __init__(self, x, y):
        self.x = x
        self.y = y
        self.vx = random.uniform(-3, 3)
        self.vy = random.uniform(-5, 0)
        self.color = (random.randint(0, 255), random.randint(0, 255), random.randint(0, 255))
        self.life = 30  # 粒子生命周期
        
    def update(self):
        self.x += self.vx
        self.y += self.vy
        self.vy += 0.2  # 重力效果
        self.life -= 1
        
    def draw(self, surface):
        if self.life > 0:
            pygame.draw.circle(surface, self.color, (int(self.x), int(self.y)), 2)

# 修改 Pin 类
class Pin:
    def __init__(self, x, y):
        self.base_x = x
        self.base_y = y
        self.angle = 0
        self.knocked = False
        self.collision_radius = 25
        self.particles = []  # 添加粒子列表
    
    def knock_over(self):
        if not self.knocked:
            self.knocked = True
            # 生成粒子
            for _ in range(20):  # 生成20个粒子
                self.particles.append(Particle(self.base_x, self.base_y))
    
    def draw(self, surface):
        if not self.knocked:
            # 绘制直立瓶子
            ellipse_rect = pygame.Rect(self.base_x - 10, self.base_y - 30, 20, 60)
            pygame.draw.ellipse(surface, BLACK, ellipse_rect, 2)
            pygame.draw.circle(surface, BLACK, (self.base_x, self.base_y - 40), 8, 2)
        else:
            # 更新和绘制粒子
            for particle in self.particles[:]:
                particle.update()
                if particle.life <= 0:
                    self.particles.remove(particle)
                else:
                    particle.draw(surface)

# 完全重写Ball类，修复瞄准问题
class Ball:
    def __init__(self):
        self.pos = pygame.Vector2(400, 500)
        self.vel = pygame.Vector2(0, 0)
        self.active = False
        self.radius = 8
        self.aim_direction = pygame.Vector2(0, -1)
        self.aim_power = 15
    
    def update_aim(self, mouse_pos):
        """更新瞄准方向"""
        if not self.active:
            # 计算从球到鼠标的方向向量
            dx = mouse_pos[0] - self.pos.x
            dy = mouse_pos[1] - self.pos.y
            # 创建新的方向向量
            direction = pygame.Vector2(dx, dy)
            # 只有当向量长度不为0时才规范化
            if direction.length() > 0:
                self.aim_direction = direction.normalize()
                # 根据距离调整力度
                self.aim_power = min(max(direction.length() / 20, 5), 25)
    
    def throw(self):
        """投掷球"""
        if not self.active:
            # 设置初始速度为瞄准方向乘以力度
            self.vel.x = self.aim_direction.x * self.aim_power
            self.vel.y = self.aim_direction.y * self.aim_power
            self.active = True
    
    def update(self):
        if self.active:
            self.pos += self.vel
            self.vel *= 0.98
            
            if self.pos.x < 0 or self.pos.x > 800 or self.pos.y < 50:
                self.active = False
            if self.vel.length() < 0.5:
                self.active = False
    
    def reset(self):
        self.pos = pygame.Vector2(400, 500)
        self.vel = pygame.Vector2(0, 0)
        self.active = False
        self.aim_direction = pygame.Vector2(0, -1)
    
    def draw(self, surface):
        # 绘制球
        pygame.draw.circle(surface, BLACK, (int(self.pos.x), int(self.pos.y)), self.radius)
        
        # 如果球未激活，绘制瞄准线
        if not self.active:
            end_pos = self.pos + self.aim_direction * 50
            pygame.draw.line(surface, RED, (int(self.pos.x), int(self.pos.y)), 
                            (int(end_pos.x), int(end_pos.y)), 1)

# 修改重置逻辑（在游戏主循环中）
# 在文件开头添加 running 变量初始化
score = 0
font = pygame.font.SysFont(None, 36)

# 添加 running 变量初始化
running = True  # 新增初始化语句

def reset_game():
    """重置游戏状态"""
    ball.reset()
    for pin in pins:
        pin.reset()

# 初始化游戏对象（移动到这个位置）
ball = Ball()
pins = []

# 创建保龄球瓶阵型（三角形排列）
for row in range(4):
    for col in range(row+1):
        x = 400 + (col - row/2) * 40
        y = 150 + row * 50
        pins.append(Pin(x, y))

# 绘制球道
lane_line = [(350, 500), (450, 500)]

# 游戏状态初始化
score = 0
font = pygame.font.SysFont(None, 36)
running = True

# 主游戏循环
while running:
    mouse_pos = pygame.mouse.get_pos()
    
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            running = False
        elif event.type == pygame.MOUSEBUTTONDOWN:
            if not ball.active:
                ball.throw()
        elif event.type == pygame.KEYDOWN:
            if event.key == pygame.K_r:
                reset_game()
                score = 0
    
    # 更新瞄准方向
    ball.update_aim(mouse_pos)
    
    # 更新游戏状态
    previous_active = ball.active
    ball.update()
    
    # 修改重置逻辑，只在球出界或停止时重置
    if ball.active:
        if (ball.pos.x < 0 or ball.pos.x > 800 or ball.pos.y < 50 or 
            ball.vel.length() < 0.5):
            ball.active = False
            ball.reset()
    
    # 碰撞检测保持不变
    if ball.active:
        for pin in pins:
            if not pin.knocked:
                distance = math.hypot(ball.pos.x - pin.base_x, 
                                    ball.pos.y - pin.base_y)
                if distance < ball.radius + pin.collision_radius:
                    pin.knock_over()
                    score += 1
    
    # 重置条件
    if not ball.active and previous_active:
        ball.reset()
    
    # 绘制画面
    screen.fill(WHITE)
    pygame.draw.line(screen, BLACK, lane_line[0], lane_line[1], 2)
    for pin in pins:
        pin.draw(screen)
    ball.draw(screen)
    
    # 使用ASCII字符替代中文
    score_text = font.render("Score: " + str(score), True, BLACK)
    hint_text = font.render("Click to throw | Press R to reset", True, BLACK)
    screen.blit(score_text, (20, 20))
    screen.blit(hint_text, (20, 50))
    
    pygame.display.flip()
    clock.tick(60)

pygame.quit()
sys.exit()