class ArkanoidGame {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.paddleWidth = 100;
        this.paddleHeight = 15;
        this.paddleX = (this.canvas.width - this.paddleWidth) / 2;
        this.ballRadius = 16;
        this.resetBall();
        this.bricks = [];
        this.brickRowCount = 5;
        this.brickColumnCount = 10;
        this.brickWidth = 40;
        this.brickHeight = 20;
        this.brickPadding = 5;
        this.brickOffsetTop = 50;
        this.brickOffsetLeft = 25;
        this.score = 0;
        this.lives = 3;
        this.gameRunning = false;
        this.paused = false;

        this.POWER_UP_TYPES = {
            EXPAND_PADDLE: 'expand',
            SHRINK_PADDLE: 'shrink',
            MULTI_BALL: 'multi',
            SLOW_BALL: 'slow',
            FAST_BALL: 'fast'
        };

        this.powerUps = [];
        this.activePowerUps = [];

        this.startButton = document.getElementById('startButton');
        this.pauseButton = document.getElementById('pauseButton');
        this.restartButton = document.getElementById('restartButton');
        this.scoreDisplay = document.getElementById('score');
        this.finalScoreDisplay = document.getElementById('finalScore');
        this.mainMenu = document.getElementById('mainMenu');
        this.gameScreen = document.getElementById('gameScreen');
        this.gameOverScreen = document.getElementById('gameOver');

        this.init();
    }

    init() {
        this.createBricks();

        document.addEventListener('mousemove', (e) => this.mouseMoveHandler(e));
        document.addEventListener('keydown', (e) => this.keyDownHandler(e));
        this.startButton.addEventListener('click', () => this.startGame());
        this.pauseButton.addEventListener('click', () => this.togglePause());
        this.restartButton.addEventListener('click', () => this.restartGame());
    }

    createBricks() {
        this.bricks = [];
        for (let c = 0; c < this.brickColumnCount; c++) {
            this.bricks[c] = [];
            for (let r = 0; r < this.brickRowCount; r++) {
                const brickX = c * (this.brickWidth + this.brickPadding) + this.brickOffsetLeft;
                const brickY = r * (this.brickHeight + this.brickPadding) + this.brickOffsetTop;
                
                const rowColors = [
                    '#FF0000',
                    '#FFA500',
                    '#FFFF00',
                    '#00FF00',
                    '#0000ff'
                ];
                
                this.bricks[c][r] = { 
                    x: brickX, 
                    y: brickY, 
                    status: 1, 
                    color: rowColors[r % rowColors.length] 
                };
            }
        }
    }

    resetBall() {
        this.ballX = this.canvas.width / 2;
        this.ballY = this.canvas.height - 30;
        this.ballDX = 4 * (Math.random() > 0.5 ? 1 : -1);
        this.ballDY = -4;
    }

    drawPaddle() {
        this.ctx.beginPath();
        this.ctx.rect(this.paddleX, this.canvas.height - this.paddleHeight, this.paddleWidth, this.paddleHeight);
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.fill();
        this.ctx.closePath();
    }

    drawBall() {
        this.ctx.beginPath();
        this.ctx.arc(this.ballX, this.ballY, this.ballRadius, 0, Math.PI * 2);
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.fill();
        this.ctx.closePath();
    }

    drawBricks() {
        for (let c = 0; c < this.brickColumnCount; c++) {
            for (let r = 0; r < this.brickRowCount; r++) {
                const brick = this.bricks[c][r];
                if (brick.status === 1) {
                    this.ctx.beginPath();
                    this.ctx.rect(brick.x, brick.y, this.brickWidth, this.brickHeight);
                    this.ctx.fillStyle = brick.color;
                    this.ctx.fill();
                    this.ctx.strokeStyle = '#000';
                    this.ctx.stroke();
                    this.ctx.closePath();
                }
            }
        }
    }

    drawPowerUps() {
        this.powerUps.forEach(powerUp => {
            this.ctx.beginPath();
            this.ctx.arc(powerUp.x, powerUp.y, 10, 0, Math.PI * 2);
            this.ctx.fillStyle = this.getPowerUpColor(powerUp.type);
            this.ctx.fill();
            this.ctx.closePath();
        });
    }

    getPowerUpColor(type) {
        switch(type) {
            case this.POWER_UP_TYPES.EXPAND_PADDLE: return '#4CAF50'; // Green
            case this.POWER_UP_TYPES.SHRINK_PADDLE: return '#FF5252'; // Red
            case this.POWER_UP_TYPES.MULTI_BALL: return '#FFD740';    // Yellow
            case this.POWER_UP_TYPES.SLOW_BALL: return '#29B6F6';     // Blue
            case this.POWER_UP_TYPES.FAST_BALL: return '#AB47BC';     // Purple
            default: return '#FFFFFF'; // White
        }
    }

    movePowerUps() {
        for (let i = this.powerUps.length - 1; i >= 0; i--) {
            const powerUp = this.powerUps[i];
            powerUp.y += powerUp.speed;
            
            if (powerUp.y > this.canvas.height) {
                this.powerUps.splice(i, 1);
            } else {
                if (
                    powerUp.x > this.paddleX &&
                    powerUp.x < this.paddleX + this.paddleWidth &&
                    powerUp.y + 10 > this.canvas.height - this.paddleHeight &&
                    powerUp.y - 10 < this.canvas.height
                ) {
                    this.applyPowerUp(powerUp.type);
                    this.powerUps.splice(i, 1);
                }
            }
        }
    }

    applyPowerUp(type) {
        switch(type) {
            case this.POWER_UP_TYPES.EXPAND_PADDLE:
                this.paddleWidth = Math.min(this.paddleWidth + 30, this.canvas.width - 50);
                this.addActivePowerUp(type, 5000);
                break;
            case this.POWER_UP_TYPES.SHRINK_PADDLE:
                this.paddleWidth = Math.max(this.paddleWidth - 30, 50);
                this.addActivePowerUp(type, 5000);
                break;
            case this.POWER_UP_TYPES.MULTI_BALL:
                this.score += 50;
                this.updateScore();
                break;
            case this.POWER_UP_TYPES.SLOW_BALL:
                this.ballDX *= 0.7;
                this.ballDY *= 0.7;
                this.addActivePowerUp(type, 3000);
                break;
            case this.POWER_UP_TYPES.FAST_BALL:
                this.ballDX *= 1.3;
                this.ballDY *= 1.3;
                this.addActivePowerUp(type, 3000);
                break;
        }
    }

    addActivePowerUp(type, duration) {
        const powerUpObj = { type, startTime: Date.now(), duration };
        this.activePowerUps.push(powerUpObj);
        
        setTimeout(() => {
            const index = this.activePowerUps.findIndex(p => p.type === type);
            if (index !== -1) {
                this.revertPowerUp(type);
                this.activePowerUps.splice(index, 1);
            }
        }, duration);
    }

    revertPowerUp(type) {
        switch(type) {
            case this.POWER_UP_TYPES.EXPAND_PADDLE:
            case this.POWER_UP_TYPES.SHRINK_PADDLE:
                this.paddleWidth = 100;
                break;
            case this.POWER_UP_TYPES.SLOW_BALL:
                this.ballDX /= 0.7;
                this.ballDY /= 0.7;
                break;
            case this.POWER_UP_TYPES.FAST_BALL:
                this.ballDX /= 1.3;
                this.ballDY /= 1.3;
                break;
        }
    }

    collisionDetection() {
        for (let c = 0; c < this.brickColumnCount; c++) {
            for (let r = 0; r < this.brickRowCount; r++) {
                const brick = this.bricks[c][r];
                if (brick.status === 1) {
                    if (
                        this.ballX > brick.x &&
                        this.ballX < brick.x + this.brickWidth &&
                        this.ballY > brick.y &&
                        this.ballY < brick.y + this.brickHeight
                    ) {
                        this.ballDY = -this.ballDY;
                        brick.status = 0;
                        this.score += 10;
                        this.updateScore();
                        
                        if (Math.random() < 0.2) {
                            this.powerUps.push({
                                x: brick.x + this.brickWidth / 2,
                                y: brick.y + this.brickHeight / 2,
                                type: this.getRandomPowerUpType(),
                                speed: 2
                            });
                        }
                        
                        if (this.score === this.brickRowCount * this.brickColumnCount * 10) {
                            alert('YOU WIN!');
                            this.gameRunning = false;
                        }
                    }
                }
            }
        }
    }

    getRandomPowerUpType() {
        const types = Object.values(this.POWER_UP_TYPES);
        return types[Math.floor(Math.random() * types.length)];
    }

    updateScore() {
        this.scoreDisplay.textContent = this.score;
    }

    mouseMoveHandler(e) {
        if (!this.gameRunning || this.paused) return;
        
        const relativeX = e.clientX - this.canvas.getBoundingClientRect().left;
        if (relativeX > this.paddleWidth / 2 && relativeX < this.canvas.width - this.paddleWidth / 2) {
            this.paddleX = relativeX - this.paddleWidth / 2;
        }
    }

    keyDownHandler(e) {
        if (e.key === 'ArrowRight' || e.key === 'Right') {
            if (!this.gameRunning || this.paused) return;
            this.paddleX += 20;
            if (this.paddleX + this.paddleWidth > this.canvas.width) {
                this.paddleX = this.canvas.width - this.paddleWidth;
            }
        } else if (e.key === 'ArrowLeft' || e.key === 'Left') {
            if (!this.gameRunning || this.paused) return;
            this.paddleX -= 20;
            if (this.paddleX < 0) {
                this.paddleX = 0;
            }
        } else if (e.key === ' ') {
            this.togglePause();
        }
    }

    startGame() {
        this.mainMenu.classList.add('hidden');
        this.gameScreen.classList.remove('hidden');
        this.gameRunning = true;
        this.paused = false;
        this.animate();
    }

    togglePause() {
        if (!this.gameRunning) return;
        this.paused = !this.paused;
        this.pauseButton.textContent = this.paused ? 'Resume' : 'Pause';
        
        if (!this.paused) {
            this.animate();
        }
    }

    restartGame() {
        this.gameOverScreen.classList.add('hidden');
        this.score = 0;
        this.updateScore();
        this.paddleWidth = 100;
        this.resetBall();
        this.createBricks();
        this.gameRunning = true;
        this.paused = false;
        this.powerUps = [];
        this.activePowerUps = [];
        this.pauseButton.textContent = 'Pause';
        this.animate();
    }

    gameOver() {
        this.gameRunning = false;
        this.finalScoreDisplay.textContent = this.score;
        this.gameOverScreen.classList.remove('hidden');
    }

    animate() {
        if (this.paused) return;
        
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.drawBricks();
        this.drawBall();
        this.drawPaddle();
        this.drawPowerUps();
        
        this.movePowerUps();
        
        if (this.ballX + this.ballDX > this.canvas.width - this.ballRadius || this.ballX + this.ballDX < this.ballRadius) {
            this.ballDX = -this.ballDX;
        }
        if (this.ballY + this.ballDY < this.ballRadius) {
            this.ballDY = -this.ballDY;
        } else if (this.ballY + this.ballDY > this.canvas.height - this.ballRadius) {
            if (this.ballX > this.paddleX && this.ballX < this.paddleX + this.paddleWidth) {
                const hitPosition = (this.ballX - this.paddleX) / this.paddleWidth;
                const angle = hitPosition * Math.PI - Math.PI / 2; // -π/2 to π/2
                const speed = Math.sqrt(this.ballDX * this.ballDX + this.ballDY * this.ballDY);
                
                this.ballDX = speed * Math.sin(angle);
                this.ballDY = -speed * Math.cos(angle);
            } else {
                this.lives--;
                if (this.lives <= 0) {
                    this.gameOver();
                } else {
                    this.resetBall();
                }
            }
        }
        
        this.ballX += this.ballDX;
        this.ballY += this.ballDY;
        
        this.collisionDetection();
        
        if (this.gameRunning && !this.paused) {
            requestAnimationFrame(() => this.animate());
        }
    }
}

window.onload = function() {
    const arkanoidGame = new ArkanoidGame('gameCanvas');
};
