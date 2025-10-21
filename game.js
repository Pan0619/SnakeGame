// 游戏配置
const config = {
    gridSize: 20,
    initialSpeed: 150,
    speedIncrease: 5,
    maxSpeed: 30,
    minSpeed: 200,
    speedRange: 170 // 最大速度范围 (minSpeed - maxSpeed)
};

// 游戏状态
const gameState = {
    snake: [],
    food: {},
    direction: 'right',
    nextDirection: 'right',
    score: 0,
    level: 1,
    isRunning: false,
    isPaused: false,
    gameLoop: null,
    speed: config.initialSpeed
};

// DOM元素
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const levelElement = document.getElementById('level');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const speedSlider = document.getElementById('speedSlider');
const speedValue = document.getElementById('speedValue');

// 速度文本映射
const speedTexts = {
    1: '很慢',
    2: '慢速',
    3: '较慢',
    4: '稍慢',
    5: '中等',
    6: '稍快',
    7: '较快',
    8: '快速',
    9: '很快',
    10: '极速'
};

// 根据速度滑块更新游戏速度
function updateGameSpeed() {
    const speedValue = parseInt(speedSlider.value);
    // 将1-10的速度值映射到实际的毫秒延迟
    // 速度值越大，延迟越小，游戏越快
    gameState.speed = config.minSpeed - ((speedValue - 1) / 9) * config.speedRange;
    
    // 如果游戏正在运行且未暂停，更新游戏循环以应用新速度
    if (gameState.isRunning && !gameState.isPaused) {
        clearInterval(gameState.gameLoop);
        startGameLoop();
    }
}

// 更新速度显示文本
function updateSpeedText() {
    const speedLevel = parseInt(speedSlider.value);
    speedValue.textContent = speedTexts[speedLevel] || '自定义';
}

// 初始化游戏
function initGame() {
    // 设置初始蛇
    gameState.snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];
    
    // 生成初始食物
    generateFood();
    
    // 重置游戏状态
    gameState.direction = 'right';
    gameState.nextDirection = 'right';
    gameState.score = 0;
    gameState.level = 1;
    
    // 根据当前滑块位置设置初始速度
    updateGameSpeed();
    
    gameState.isRunning = false;
    gameState.isPaused = false;
    
    // 更新UI
    updateScore();
    updateLevel();
    updateSpeedText();
    
    // 绘制初始画面
    draw();
}

// 生成食物
function generateFood() {
    let newFood;
    do {
        newFood = {
            x: Math.floor(Math.random() * (canvas.width / config.gridSize)),
            y: Math.floor(Math.random() * (canvas.height / config.gridSize))
        };
    } while (isSnakeBody(newFood.x, newFood.y));
    
    gameState.food = newFood;
}

// 检查是否与蛇身重叠
function isSnakeBody(x, y) {
    return gameState.snake.some(segment => segment.x === x && segment.y === y);
}

// 移动蛇
function moveSnake() {
    const head = { ...gameState.snake[0] };
    
    // 根据方向移动头部
    switch (gameState.direction) {
        case 'up':
            head.y--;
            break;
        case 'down':
            head.y++;
            break;
        case 'left':
            head.x--;
            break;
        case 'right':
            head.x++;
            break;
    }
    
    // 将新头部添加到蛇身
    gameState.snake.unshift(head);
    
    // 检查是否吃到食物
    if (head.x === gameState.food.x && head.y === gameState.food.y) {
        // 增加分数
        gameState.score += 10;
        updateScore();
        
        // 检查是否升级
        if (gameState.score % 50 === 0) {
            levelUp();
        }
        
        // 生成新食物
        generateFood();
    } else {
        // 如果没吃到食物，移除尾部
        gameState.snake.pop();
    }
    
    // 更新方向
    gameState.direction = gameState.nextDirection;
}

// 检查碰撞
function checkCollision() {
    const head = gameState.snake[0];
    
    // 检查墙壁碰撞
    if (head.x < 0 || 
        head.x >= canvas.width / config.gridSize || 
        head.y < 0 || 
        head.y >= canvas.height / config.gridSize) {
        return true;
    }
    
    // 检查自身碰撞
    for (let i = 1; i < gameState.snake.length; i++) {
        if (head.x === gameState.snake[i].x && head.y === gameState.snake[i].y) {
            return true;
        }
    }
    
    return false;
}

// 升级
function levelUp() {
    gameState.level++;
    updateLevel();
    
    // 增加速度，但确保不会超过基于滑块设置的最大速度
    const currentSliderSpeed = config.minSpeed - ((parseInt(speedSlider.value) - 1) / 9) * config.speedRange;
    gameState.speed = Math.max(config.maxSpeed, Math.min(currentSliderSpeed, gameState.speed - config.speedIncrease));
    
    // 如果游戏正在运行，重启游戏循环以应用新速度
    if (gameState.isRunning && !gameState.isPaused) {
        clearInterval(gameState.gameLoop);
        startGameLoop();
    }
}

// 更新分数显示
function updateScore() {
    scoreElement.textContent = gameState.score;
}

// 更新等级显示
function updateLevel() {
    levelElement.textContent = gameState.level;
}

// 绘制游戏
function draw() {
    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 绘制蛇
    gameState.snake.forEach((segment, index) => {
        ctx.fillStyle = index === 0 ? '#4CAF50' : '#8BC34A'; // 头部绿色，身体浅绿色
        
        // 绘制蛇段
        ctx.fillRect(
            segment.x * config.gridSize,
            segment.y * config.gridSize,
            config.gridSize - 1,
            config.gridSize - 1
        );
        
        // 绘制眼睛
        if (index === 0) {
            ctx.fillStyle = 'black';
            const eyeSize = config.gridSize / 5;
            
            switch (gameState.direction) {
                case 'up':
                    ctx.fillRect(segment.x * config.gridSize + 3, segment.y * config.gridSize + 3, eyeSize, eyeSize);
                    ctx.fillRect(segment.x * config.gridSize + config.gridSize - eyeSize - 3, segment.y * config.gridSize + 3, eyeSize, eyeSize);
                    break;
                case 'down':
                    ctx.fillRect(segment.x * config.gridSize + 3, segment.y * config.gridSize + config.gridSize - eyeSize - 3, eyeSize, eyeSize);
                    ctx.fillRect(segment.x * config.gridSize + config.gridSize - eyeSize - 3, segment.y * config.gridSize + config.gridSize - eyeSize - 3, eyeSize, eyeSize);
                    break;
                case 'left':
                    ctx.fillRect(segment.x * config.gridSize + 3, segment.y * config.gridSize + 3, eyeSize, eyeSize);
                    ctx.fillRect(segment.x * config.gridSize + 3, segment.y * config.gridSize + config.gridSize - eyeSize - 3, eyeSize, eyeSize);
                    break;
                case 'right':
                    ctx.fillRect(segment.x * config.gridSize + config.gridSize - eyeSize - 3, segment.y * config.gridSize + 3, eyeSize, eyeSize);
                    ctx.fillRect(segment.x * config.gridSize + config.gridSize - eyeSize - 3, segment.y * config.gridSize + config.gridSize - eyeSize - 3, eyeSize, eyeSize);
                    break;
            }
        }
    });
    
    // 绘制食物
    ctx.fillStyle = '#f44336';
    ctx.beginPath();
    ctx.arc(
        gameState.food.x * config.gridSize + config.gridSize / 2,
        gameState.food.y * config.gridSize + config.gridSize / 2,
        config.gridSize / 2,
        0,
        Math.PI * 2
    );
    ctx.fill();
    
    // 如果游戏暂停，显示暂停提示
    if (gameState.isPaused) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.fillStyle = 'white';
        ctx.font = '30px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('游戏暂停', canvas.width / 2, canvas.height / 2);
    }
}

// 游戏循环
function gameLoop() {
    moveSnake();
    
    if (checkCollision()) {
        gameOver();
        return;
    }
    
    draw();
}

// 开始游戏循环
function startGameLoop() {
    gameState.gameLoop = setInterval(gameLoop, gameState.speed);
}

// 游戏结束
function gameOver() {
    clearInterval(gameState.gameLoop);
    gameState.isRunning = false;
    
    // 显示游戏结束信息
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = 'white';
    ctx.font = '40px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('游戏结束', canvas.width / 2, canvas.height / 2 - 30);
    
    ctx.font = '20px Arial';
    ctx.fillText(`最终分数: ${gameState.score}`, canvas.width / 2, canvas.height / 2);
    ctx.fillText('点击重置按钮开始新游戏', canvas.width / 2, canvas.height / 2 + 30);
}

// 开始游戏
function startGame() {
    if (!gameState.isRunning) {
        gameState.isRunning = true;
        gameState.isPaused = false;
        startGameLoop();
    } else if (gameState.isPaused) {
        gameState.isPaused = false;
        startGameLoop();
    }
}

// 暂停游戏
function pauseGame() {
    if (gameState.isRunning && !gameState.isPaused) {
        clearInterval(gameState.gameLoop);
        gameState.isPaused = true;
        draw(); // 重新绘制以显示暂停提示
    }
}

// 重置游戏
function resetGame() {
    clearInterval(gameState.gameLoop);
    initGame();
}

// 处理键盘输入
function handleKeyPress(e) {
    // 防止页面滚动
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
    }
    
    switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            if (gameState.direction !== 'down') {
                gameState.nextDirection = 'up';
            }
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            if (gameState.direction !== 'up') {
                gameState.nextDirection = 'down';
            }
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            if (gameState.direction !== 'right') {
                gameState.nextDirection = 'left';
            }
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            if (gameState.direction !== 'left') {
                gameState.nextDirection = 'right';
            }
            break;
        case ' ':
            // 空格键暂停/继续
            if (gameState.isRunning) {
                if (gameState.isPaused) {
                    startGame();
                } else {
                    pauseGame();
                }
            }
            break;
    }
}

// 事件监听器
startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', pauseGame);
resetBtn.addEventListener('click', resetGame);
window.addEventListener('keydown', handleKeyPress);

// 速度滑块事件
if (speedSlider) {
    speedSlider.addEventListener('input', () => {
        updateSpeedText();
        updateGameSpeed();
    });
}

// 添加移动端触摸支持
function addTouchSupport() {
    // 创建触摸控制区域
    const touchControls = document.createElement('div');
    touchControls.className = 'touch-controls';
    
    const controlsHTML = `
        <div class="touch-btn" data-direction="up">↑</div>
        <div class="touch-btn" data-direction="left">←</div>
        <div class="touch-btn" data-direction="right">→</div>
        <div class="touch-btn" data-direction="down">↓</div>
    `;
    
    touchControls.innerHTML = controlsHTML;
    document.querySelector('.game-container').appendChild(touchControls);
    
    // 添加触摸事件
    document.querySelectorAll('.touch-btn').forEach(btn => {
        btn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const direction = btn.dataset.direction;
            
            switch (direction) {
                case 'up':
                    if (gameState.direction !== 'down') {
                        gameState.nextDirection = 'up';
                    }
                    break;
                case 'down':
                    if (gameState.direction !== 'up') {
                        gameState.nextDirection = 'down';
                    }
                    break;
                case 'left':
                    if (gameState.direction !== 'right') {
                        gameState.nextDirection = 'left';
                    }
                    break;
                case 'right':
                    if (gameState.direction !== 'left') {
                        gameState.nextDirection = 'right';
                    }
                    break;
            }
        });
    });
}

// 初始化游戏并添加触摸支持
initGame();
addTouchSupport();