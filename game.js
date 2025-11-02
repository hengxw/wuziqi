// 游戏配置
const BOARD_SIZE = 15; // 15x15 棋盘
const CELL_SIZE = 40; // 每个格子的大小
const PIECE_RADIUS = 15; // 棋子半径

// 游戏状态
let board = []; // 棋盘状态
let currentPlayer = 'black'; // 当前玩家
let gameOver = false; // 游戏是否结束

// 获取DOM元素
const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const playerDisplay = document.getElementById('player');
const messageDisplay = document.getElementById('message');
const restartBtn = document.getElementById('restart-btn');

// 初始化游戏
function initGame() {
    // 初始化棋盘数组
    board = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null));
    currentPlayer = 'black';
    gameOver = false;
    messageDisplay.textContent = '';
    messageDisplay.classList.remove('winner');
    updatePlayerDisplay();
    drawBoard();
}

// 绘制棋盘
function drawBoard() {
    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 绘制背景
    ctx.fillStyle = '#daa520';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 绘制网格线
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1;

    for (let i = 0; i < BOARD_SIZE; i++) {
        // 垂直线
        ctx.beginPath();
        ctx.moveTo(CELL_SIZE + i * CELL_SIZE, CELL_SIZE);
        ctx.lineTo(CELL_SIZE + i * CELL_SIZE, CELL_SIZE + (BOARD_SIZE - 1) * CELL_SIZE);
        ctx.stroke();

        // 水平线
        ctx.beginPath();
        ctx.moveTo(CELL_SIZE, CELL_SIZE + i * CELL_SIZE);
        ctx.lineTo(CELL_SIZE + (BOARD_SIZE - 1) * CELL_SIZE, CELL_SIZE + i * CELL_SIZE);
        ctx.stroke();
    }

    // 绘制天元和星位
    const starPoints = [
        [3, 3], [3, 11], [11, 3], [11, 11], [7, 7]
    ];

    ctx.fillStyle = '#000';
    starPoints.forEach(([x, y]) => {
        ctx.beginPath();
        ctx.arc(CELL_SIZE + x * CELL_SIZE, CELL_SIZE + y * CELL_SIZE, 4, 0, Math.PI * 2);
        ctx.fill();
    });

    // 绘制已有的棋子
    for (let i = 0; i < BOARD_SIZE; i++) {
        for (let j = 0; j < BOARD_SIZE; j++) {
            if (board[i][j]) {
                drawPiece(i, j, board[i][j]);
            }
        }
    }
}

// 绘制棋子
function drawPiece(row, col, color) {
    const x = CELL_SIZE + col * CELL_SIZE;
    const y = CELL_SIZE + row * CELL_SIZE;

    // 绘制棋子主体
    ctx.beginPath();
    ctx.arc(x, y, PIECE_RADIUS, 0, Math.PI * 2);

    if (color === 'black') {
        const gradient = ctx.createRadialGradient(x - 5, y - 5, 0, x, y, PIECE_RADIUS);
        gradient.addColorStop(0, '#666');
        gradient.addColorStop(1, '#000');
        ctx.fillStyle = gradient;
    } else {
        const gradient = ctx.createRadialGradient(x - 5, y - 5, 0, x, y, PIECE_RADIUS);
        gradient.addColorStop(0, '#fff');
        gradient.addColorStop(1, '#ddd');
        ctx.fillStyle = gradient;
    }

    ctx.fill();

    // 绘制棋子边框
    ctx.strokeStyle = color === 'black' ? '#000' : '#999';
    ctx.lineWidth = 1;
    ctx.stroke();
}

// 处理点击事件
canvas.addEventListener('click', (e) => {
    if (gameOver) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // 计算最近的交叉点
    const col = Math.round((x - CELL_SIZE) / CELL_SIZE);
    const row = Math.round((y - CELL_SIZE) / CELL_SIZE);

    // 检查是否在棋盘范围内
    if (row < 0 || row >= BOARD_SIZE || col < 0 || col >= BOARD_SIZE) {
        return;
    }

    // 检查该位置是否已有棋子
    if (board[row][col]) {
        return;
    }

    // 放置棋子
    board[row][col] = currentPlayer;
    drawPiece(row, col, currentPlayer);

    // 检查是否获胜
    if (checkWin(row, col)) {
        gameOver = true;
        const winner = currentPlayer === 'black' ? '黑方' : '白方';
        messageDisplay.textContent = `🎉 ${winner}获胜！`;
        messageDisplay.classList.add('winner');
        return;
    }

    // 检查是否平局
    if (checkDraw()) {
        gameOver = true;
        messageDisplay.textContent = '平局！';
        messageDisplay.classList.add('winner');
        return;
    }

    // 切换玩家
    currentPlayer = currentPlayer === 'black' ? 'white' : 'black';
    updatePlayerDisplay();
});

// 更新玩家显示
function updatePlayerDisplay() {
    playerDisplay.textContent = currentPlayer === 'black' ? '黑方' : '白方';
    playerDisplay.style.color = currentPlayer === 'black' ? '#000' : '#666';
}

// 检查是否获胜
function checkWin(row, col) {
    const directions = [
        [[0, 1], [0, -1]],   // 水平
        [[1, 0], [-1, 0]],   // 垂直
        [[1, 1], [-1, -1]],  // 主对角线
        [[1, -1], [-1, 1]]   // 副对角线
    ];

    for (let direction of directions) {
        let count = 1; // 当前棋子

        // 检查两个方向
        for (let [dx, dy] of direction) {
            let newRow = row + dx;
            let newCol = col + dy;

            while (
                newRow >= 0 && newRow < BOARD_SIZE &&
                newCol >= 0 && newCol < BOARD_SIZE &&
                board[newRow][newCol] === currentPlayer
            ) {
                count++;
                newRow += dx;
                newCol += dy;
            }
        }

        if (count >= 5) {
            return true;
        }
    }

    return false;
}

// 检查是否平局
function checkDraw() {
    for (let i = 0; i < BOARD_SIZE; i++) {
        for (let j = 0; j < BOARD_SIZE; j++) {
            if (!board[i][j]) {
                return false;
            }
        }
    }
    return true;
}

// 重新开始按钮
restartBtn.addEventListener('click', initGame);

// 初始化游戏
initGame();
