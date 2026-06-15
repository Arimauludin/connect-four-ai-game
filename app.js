// =========================================================================
// 1. STATE & KONFIGURASI GLOBAL
// =========================================================================
const ROWS = 6;
const COLS = 7;
let board = Array(ROWS).fill(null).map(() => Array(COLS).fill(0)); // 0: Kosong, 1: Human, 2: AI
let isGameOver = false;
let currentTurn = 1; 

let isHumanVsHuman = false;

// Elemen DOM Utama
const boardElement = document.getElementById('board');
const nodeCountElement = document.getElementById('nodeCount');
const timeElement = document.getElementById('executionTime');
const turnIndicator = document.getElementById('turnIndicator');
const depthSelect = document.getElementById('depthSelect');
const algoToggle = document.getElementById('algoToggle');

// Elemen DOM Navigasi Login & Registrasi
const loginOverlay = document.getElementById('loginOverlay');
const portalTitle = document.getElementById('portalTitle');
const portalDesc = document.getElementById('portalDesc');

const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');

const toRegisterLink = document.getElementById('toRegisterLink');
const toLoginLink = document.getElementById('toLoginLink');
const backToLoginBtn = document.getElementById('backToLoginBtn');

const modeSelect = document.getElementById('modeSelect');
const menuAiSettings = document.getElementById('menuAiSettings');
const menuDepth = document.getElementById('menuDepth');

// =========================================================================
// DATABASE LOCAL STORAGE (SISTEM DAFTAR & SIMPAN DATA AKUN)
// =========================================================================
function getUsersFromStorage() {
    const users = localStorage.getItem('connect4_users');
    if (!users) {
        // Akun bawaan standar tugas kuliah biar langsung bisa dites tanpa register
        const defaultUsers = { "ari@mahasiswa.ac.id": "123456" };
        localStorage.setItem('connect4_users', JSON.stringify(defaultUsers));
        return defaultUsers;
    }
    return JSON.parse(users);
}

function saveUserToStorage(email, password) {
    let users = getUsersFromStorage();
    users[email] = password;
    localStorage.setItem('connect4_users', JSON.stringify(users));
}

// Navigasi Antar Panel (Tukar Tampilan Login / Daftar)
toRegisterLink.addEventListener('click', (e) => {
    e.preventDefault();
    loginForm.style.display = 'none';
    registerForm.style.display = 'flex';
    portalTitle.textContent = "Create Account";
    portalDesc.textContent = "Daftarkan akun penguji simulasi Connect Four AI";
});

toLoginLink.addEventListener('click', (e) => {
    e.preventDefault();
    registerForm.style.display = 'none';
    loginForm.style.display = 'flex';
    portalTitle.textContent = "Player Sign In";
    portalDesc.textContent = "S1 Teknik Informatika - Tugas Projek Kecerdasan Buatan";
});

// Event Handler: Aksi Pendaftaran Akun Baru
document.getElementById('registerForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;
    const confirmPass = document.getElementById('regPasswordConfirm').value;

    if (password.length < 6) {
        alert("Kata sandi minimal berisi 6 karakter!");
        return;
    }
    if (password !== confirmPass) {
        alert("Konfirmasi kata sandi tidak cocok!");
        return;
    }

    let users = getUsersFromStorage();
    if (users[email]) {
        alert("Email ini sudah terdaftar! Silakan login.");
        return;
    }

    // Simpan ke storage lokal browser
    saveUserToStorage(email, password);
    alert("Akun Berhasil Dibuat! Mengalihkan ke halaman log in...");
    
    // Reset Form & Tukar ke Login View
    registerForm.reset();
    toLoginLink.click();
});

// Event Handler: Aksi Verifikasi Validasi Login
loginForm.addEventListener('submit', (e) => {
    e.preventDefault(); 
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    let users = getUsersFromStorage();

    // Verifikasi Kecocokan Data Kredensial
    if (users[email] && users[email] === password) {
        alert("Akses Diterima! Memulai arena game...");
        
        isHumanVsHuman = (modeSelect.value === 'human');
        
        if (!isHumanVsHuman) {
            depthSelect.value = menuDepth.value;
            document.querySelector('.control-panel').style.display = 'grid';
            document.querySelector('.tree-container').style.display = 'flex';
        } else {
            document.querySelector('.control-panel').style.display = 'none';
            document.querySelector('.tree-container').style.display = 'none';
        }

        loginOverlay.classList.add('hidden');
        loginForm.reset(); // Bersihkan input rahasia demi keamanan
        initBoard();
    } else {
        alert("Gagal Masuk! Alamat email atau kata sandi Anda salah.");
    }
});

backToLoginBtn.addEventListener('click', () => {
    loginOverlay.classList.remove('hidden');
});

// =========================================================================
// 2. LOGIKA UTAMA CONNECT FOUR (KODE ASLI)
// =========================================================================
function initBoard() {
    boardElement.innerHTML = '';
    board = Array(ROWS).fill(null).map(() => Array(COLS).fill(0));
    isGameOver = false;
    currentTurn = 1;
    
    if (isHumanVsHuman) {
        turnIndicator.textContent = "Giliran: Player 1 (Merah)";
    } else {
        turnIndicator.textContent = "Giliran: Player (Merah)";
    }
    
    nodeCountElement.textContent = "0";
    timeElement.textContent = "0";
    
    const visualizer = document.getElementById('treeVisualizer');
    if (visualizer) {
        visualizer.innerHTML = "<div class='tree-graph'>Belum ada langkah AI.</div>";
    }
    
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.dataset.row = r;
            cell.dataset.col = c;
            
            cell.addEventListener('click', () => {
                const targetCol = parseInt(cell.dataset.col);
                handleCellClick(targetCol);
            });
            
            boardElement.appendChild(cell);
        }
    }
}

function updateUI() {
    const cells = document.querySelectorAll('.cell');
    cells.forEach(cell => {
        const r = parseInt(cell.dataset.row);
        const c = parseInt(cell.dataset.col);
        cell.className = 'cell'; 
        if (board[r][c] === 1) cell.classList.add('player1');
        if (board[r][c] === 2) cell.classList.add('player2');
    });
}

function getNextOpenRow(b, col) {
    for (let r = ROWS - 1; r >= 0; r--) {
        if (b[r][col] === 0) return r;
    }
    return -1;
}

function getValidMoves(b) {
    let moves = [];
    for (let c = 0; c < COLS; c++) {
        if (getNextOpenRow(b, c) !== -1) moves.push(c);
    }
    return moves;
}

function checkWin(b, player) {
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS - 3; c++) {
            if (b[r][c] === player && b[r][c+1] === player && b[r][c+2] === player && b[r][c+3] === player) return true;
        }
    }
    for (let c = 0; c < COLS; c++) {
        for (let r = 0; r < ROWS - 3; r++) {
            if (b[r][c] === player && b[r+1][c] === player && b[r+2][c] === player && b[r+3][c] === player) return true;
        }
    }
    for (let r = 3; r < ROWS; r++) {
        for (let c = 0; c < COLS - 3; c++) {
            if (b[r][c] === player && b[r-1][c+1] === player && b[r-2][c+2] === player && b[r-3][c+3] === player) return true;
        }
    }
    for (let r = 0; r < ROWS - 3; r++) {
        for (let c = 0; c < COLS - 3; c++) {
            if (b[r][c] === player && b[r+1][c+1] === player && b[r+2][c+2] === player && b[r+3][c+3] === player) return true;
        }
    }
    return false;
}

// =========================================================================
// 3. HEURISTIC EVALUATION FUNCTION (KODE ASLI)
// =========================================================================
function evaluateWindow(window, player) {
    let score = 0;
    let oppPlayer = (player === 2) ? 1 : 2;

    const playerCount = window.filter(cell => cell === player).length;
    const emptyCount = window.filter(cell => cell === 0).length;
    const oppCount = window.filter(cell => cell === oppPlayer).length;

    if (playerCount === 4) score += 100000;
    else if (playerCount === 3 && emptyCount === 1) score += 500;
    else if (playerCount === 2 && emptyCount === 2) score += 10;

    if (oppCount === 3 && emptyCount === 1) score -= 800; 

    return score;
}

function evaluateBoard(b, player) {
    let score = 0;
    let centerCol = [];
    for (let r = 0; r < ROWS; r++) centerCol.push(b[r][Math.floor(COLS/2)]);
    let centerCount = centerCol.filter(cell => cell === player).length;
    score += centerCount * 6;

    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS - 3; c++) {
            let window = [b[r][c], b[r][c+1], b[r][c+2], b[r][c+3]];
            score += evaluateWindow(window, player);
        }
    }
    for (let c = 0; c < COLS; c++) {
        for (let r = 0; r < ROWS - 3; r++) {
            let window = [b[r][c], b[r+1][c], b[r+2][c], b[r+3][c]];
            score += evaluateWindow(window, player);
        }
    }
    for (let r = 3; r < ROWS; r++) {
        for (let c = 0; c < COLS - 3; c++) {
            let window = [b[r][c], b[r-1][c+1], b[r-2][c+2], b[r-3][c+3]];
            score += evaluateWindow(window, player);
        }
    }
    for (let r = 0; r < ROWS - 3; r++) {
        for (let c = 0; c < COLS - 3; c++) {
            let window = [b[r][c], b[r+1][c+1], b[r+2][c+2], b[r+3][c+3]];
            score += evaluateWindow(window, player);
        }
    }
    return score;
}

// =========================================================================
// 4. ENGINE MINIMAX DENGAN ALPHA-BETA PRUNING (KODE ASLI)
// =========================================================================
let nodeCounter = 0;

function minimax(b, depth, alpha, beta, isMaximizing, nodeId = "ROOT") {
    nodeCounter++;
    let validMoves = getValidMoves(b);
    let isTerminal = checkWin(b, 1) || checkWin(b, 2) || validMoves.length === 0;

    if (depth === 0 || isTerminal) {
        if (checkWin(b, 2)) return { score: 10000000 + depth, children: [] };
        if (checkWin(b, 1)) return { score: -10000000 - depth, children: [] };
        if (validMoves.length === 0) return { score: 0, children: [] };
        return { score: evaluateBoard(b, 2), children: [] };
    }

    let currentTreeNode = { id: nodeId, score: null, children: [], pruned: false };

    if (isMaximizing) {
        let maxScore = -Infinity;
        let bestMove = validMoves[0];

        for (let col of validMoves) {
            let row = getNextOpenRow(b, col);
            let boardCopy = b.map(arr => [...arr]);
            boardCopy[row][col] = 2;

            let childId = `C${col}`;
            let result = minimax(boardCopy, depth - 1, alpha, beta, false, childId);
            
            let childNode = {
                id: childId,
                score: result.score,
                pruned: false,
                children: result.children || []
            };
            currentTreeNode.children.push(childNode);

            if (result.score > maxScore) {
                maxScore = result.score;
                bestMove = col;
            }

            if (algoToggle.checked) { 
                alpha = Math.max(alpha, result.score);
                if (alpha >= beta) {
                    currentTreeNode.pruned = true;
                    let currentIndex = validMoves.indexOf(col);
                    for(let i = currentIndex + 1; i < validMoves.length; i++) {
                        currentTreeNode.children.push({ id: `C${validMoves[i]}`, score: null, pruned: true, children: [] });
                    }
                    break; 
                }
            }
        }
        currentTreeNode.score = maxScore;
        return { score: maxScore, move: bestMove, children: currentTreeNode.children, tree: currentTreeNode };
    } else {
        let minScore = Infinity;
        let bestMove = validMoves[0];

        for (let col of validMoves) {
            let row = getNextOpenRow(b, col);
            let boardCopy = b.map(arr => [...arr]);
            boardCopy[row][col] = 1;

            let childId = `C${col}`;
            let result = minimax(boardCopy, depth - 1, alpha, beta, true, childId);

            let childNode = {
                id: childId,
                score: result.score,
                pruned: false,
                children: result.children || []
            };
            currentTreeNode.children.push(childNode);

            if (result.score < minScore) {
                minScore = result.score;
                bestMove = col;
            }

            if (algoToggle.checked) {
                beta = Math.min(beta, result.score);
                if (alpha >= beta) {
                    currentTreeNode.pruned = true;
                    let currentIndex = validMoves.indexOf(col);
                    for(let i = currentIndex + 1; i < validMoves.length; i++) {
                        currentTreeNode.children.push({ id: `C${validMoves[i]}`, score: null, pruned: true, children: [] });
                    }
                    break; 
                }
            }
        }
        currentTreeNode.score = minScore;
        return { score: minScore, move: bestMove, children: currentTreeNode.children, tree: currentTreeNode };
    }
}

// =========================================================================
// 5. HANDLER INTERAKSI & GAMEFLOW (KODE ASLI)
// =========================================================================
function handleCellClick(col) {
    if (isGameOver) return;

    if (isHumanVsHuman) {
        let row = getNextOpenRow(board, col);
        if (row === -1) return;

        board[row][col] = currentTurn;
        updateUI();

        if (checkWin(board, currentTurn)) {
            turnIndicator.textContent = `PLAYER ${currentTurn === 1 ? '1 (MERAH)' : '2 (KUNING)'} MENANG!`;
            isGameOver = true;
            return;
        }

        if (getValidMoves(board).length === 0) {
            turnIndicator.textContent = "Permainan Seri!";
            isGameOver = true;
            return;
        }

        currentTurn = (currentTurn === 1) ? 2 : 1;
        turnIndicator.textContent = `Giliran: Player ${currentTurn === 1 ? '1 (Merah)' : '2 (Kuning)'}`;
        
    } else {
        if (currentTurn !== 1) return;

        let row = getNextOpenRow(board, col);
        if (row === -1) return; 

        board[row][col] = 1;
        updateUI();

        if (checkWin(board, 1)) {
            turnIndicator.textContent = "HORE! Anda Menang!";
            isGameOver = true;
            return;
        }

        if (getValidMoves(board).length === 0) {
            turnIndicator.textContent = "Permainan Seri!";
            isGameOver = true;
            return;
        }

        currentTurn = 2;
        turnIndicator.textContent = "AI sedang berpikir...";
        setTimeout(triggerAIMove, 200);
    }
}

function triggerAIMove() {
    nodeCounter = 0;
    const selectedDepth = parseInt(depthSelect.value);
    
    const startTime = performance.now();
    const result = minimax(board, selectedDepth, -Infinity, Infinity, true);
    const endTime = performance.now();

    nodeCountElement.textContent = nodeCounter;
    timeElement.textContent = (endTime - startTime).toFixed(2);

    if (result.move !== undefined) {
        let row = getNextOpenRow(board, result.move);
        board[row][result.move] = 2; 
        updateUI();

        renderTreeVisualizer(result.tree);

        if (checkWin(board, 2)) {
            turnIndicator.textContent = "AI Menang! Coba lagi.";
            isGameOver = true;
            return;
        }
    }

    if (getValidMoves(board).length === 0) {
        turnIndicator.textContent = "Permainan Seri!";
        isGameOver = true;
        return;
    }

    currentTurn = 1;
    turnIndicator.textContent = "Giliran: Player (Merah)";
}

// =========================================================================
// 6. VISUALISASI TREE DINAMIS (KODE ASLI)
// =========================================================================
function renderTreeVisualizer(treeNode) {
    const visualizer = document.getElementById('treeVisualizer');
    if (!visualizer) return;
    
    visualizer.innerHTML = ''; 
    if (!treeNode) return;

    const treeContainer = document.createElement('div');
    treeContainer.classList.add('tree-graph');

    const rootWrapper = document.createElement('div');
    rootWrapper.classList.add('tree-node-wrapper');
    
    buildHtmlTree(treeNode, rootWrapper, 0, 2); 
    
    treeContainer.appendChild(rootWrapper);
    visualizer.appendChild(treeContainer);
}

function buildHtmlTree(node, parentElement, currentLevel, maxLevel) {
    if (currentLevel > maxLevel || !node) return;

    const nodeElement = document.createElement('div');
    nodeElement.classList.add('tree-node');
    
    if (node.pruned) {
        nodeElement.classList.add('pruned-node');
        nodeElement.innerHTML = `<strong>${node.id}</strong><br><span class="badge">PRUNED</span>`;
    } else {
        let displayScore = 'Eval';
        if (node.score !== null && node.score !== undefined) {
            if (node.score >= 1000000) displayScore = '∞';
            else if (node.score <= -1000000) displayScore = '-∞';
            else displayScore = node.score;
        }
        nodeElement.innerHTML = `<strong>${node.id}</strong><br>S: ${displayScore}`;
    }

    parentElement.appendChild(nodeElement);

    if (node.children && node.children.length > 0 && currentLevel < maxLevel) {
        const childrenContainer = document.createElement('div');
        childrenContainer.classList.add('tree-children');
        
        node.children.forEach(child => {
            const childWrapper = document.createElement('div');
            childWrapper.classList.add('tree-node-wrapper');
            
            buildHtmlTree(child, childWrapper, currentLevel + 1, maxLevel);
            childrenContainer.appendChild(childWrapper);
        });
        
        parentElement.appendChild(childrenContainer);
    }
}

modeSelect.addEventListener('change', () => {
    if (modeSelect.value === 'human') {
        menuAiSettings.style.display = 'none';
    } else {
        menuAiSettings.style.display = 'flex';
    }
});

window.onload = function() {
    getUsersFromStorage(); // Jalankan inisialisasi user bawaan
    initBoard();
    const resetBtn = document.getElementById('resetBtn');
    if (resetBtn) {
        resetBtn.addEventListener('click', initBoard);
    }
};