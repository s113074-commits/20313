document.addEventListener('DOMContentLoaded', () => {
    const boardElement = document.getElementById('sudoku-board');
    const validateBtn = document.getElementById('check-solution-btn');
    const restartBtn = document.getElementById('restart-btn');
    const easyBtn = document.getElementById('easy-btn');
    const mediumBtn = document.getElementById('medium-btn');
    const hardBtn = document.getElementById('hard-btn');
    const timerElement = document.getElementById('timer');

    let solution = [];
    let puzzle = [];
    let timerInterval;
    let seconds = 0;
    let gameEnded = false;

    const difficultyLevels = {
        easy: 35,
        medium: 45,
        hard: 55
    };

    // Timer Functions
    function formatTime(s) {
        const minutes = Math.floor(s / 60).toString().padStart(2, '0');
        const seconds = (s % 60).toString().padStart(2, '0');
        return `${minutes}:${seconds}`;
    }

    function startTimer() {
        if (timerInterval) clearInterval(timerInterval);
        gameEnded = false;
        seconds = 0;
        timerElement.textContent = formatTime(seconds);
        timerInterval = setInterval(() => {
            seconds++;
            timerElement.textContent = formatTime(seconds);
        }, 1000);
    }

    function stopTimer() {
        clearInterval(timerInterval);
    }

    // Board Creation and Interaction
    function createBoard() {
        boardElement.innerHTML = '';
        for (let i = 0; i < 81; i++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            const row = Math.floor(i / 9);
            const col = i % 9;

            if (puzzle[row][col] !== 0) {
                cell.textContent = puzzle[row][col];
                cell.classList.add('filled');
            } else {
                cell.classList.add('editable');
                cell.setAttribute('contenteditable', 'true');
                cell.addEventListener('input', handleInput);
            }

            if ((col + 1) % 3 === 0 && col < 8) cell.classList.add('border-right');
            if ((row + 1) % 3 === 0 && row < 8) cell.classList.add('border-bottom');
            
            cell.dataset.row = row;
            cell.dataset.col = col;

            boardElement.appendChild(cell);
        }
    }

    function handleInput(e) {
        if (gameEnded) return;
        const text = e.target.textContent;
        if (!/^[1-9]$/.test(text)) {
            e.target.textContent = '';
        }
        if (text.length > 1) {
            e.target.textContent = text.charAt(0);
        }
        highlightSimilarNumbers(e.target);
        updateNumberCounts();
        updateRuleErrors();
        checkForWin();
    }

    function handleCellClick(e) {
        if (gameEnded) return;
        const targetCell = e.target.closest('.cell');
        if (targetCell) {
            highlightSimilarNumbers(targetCell);
        }
    }

    function highlightSimilarNumbers(targetCell) {
        removeHighlights();
        const number = targetCell.textContent;
        if (number && number >= '1' && number <= '9') {
            for (const cell of boardElement.children) {
                if (cell.textContent === number) {
                    cell.classList.add('highlight');
                }
            }
        }
    }

    function removeHighlights() {
        for (const cell of boardElement.children) {
            cell.classList.remove('highlight');
            cell.classList.remove('error');
        }
    }

    function updateNumberCounts() {
        const counts = {1:0, 2:0, 3:0, 4:0, 5:0, 6:0, 7:0, 8:0, 9:0};
        for (const cell of boardElement.children) {
            if (cell.textContent) counts[cell.textContent]++;
        }

        for (let i = 1; i <= 9; i++) {
            const countSpan = document.getElementById(`count-${i}`);
            const countItem = countSpan.parentElement;
            const remaining = 9 - counts[i];
            countSpan.textContent = remaining;
            if (remaining <= 0) {
                countItem.classList.add('completed');
            } else {
                countItem.classList.remove('completed');
            }
        }
    }

    function updateRuleErrors() {
        for (const cell of boardElement.children) {
            cell.classList.remove('rule-error');
        }

        const cells = Array.from(boardElement.children);
        for (let i = 0; i < cells.length; i++) {
            const cell1 = cells[i];
            const val1 = cell1.textContent;
            if (!val1) continue;

            const row1 = parseInt(cell1.dataset.row);
            const col1 = parseInt(cell1.dataset.col);
            const box1 = Math.floor(row1 / 3) * 3 + Math.floor(col1 / 3);

            for (let j = i + 1; j < cells.length; j++) {
                const cell2 = cells[j];
                const val2 = cell2.textContent;
                if (!val2 || val1 !== val2) continue;

                const row2 = parseInt(cell2.dataset.row);
                const col2 = parseInt(cell2.dataset.col);
                const box2 = Math.floor(row2 / 3) * 3 + Math.floor(col2 / 3);

                if (row1 === row2 || col1 === col2 || box1 === box2) {
                    cell1.classList.add('rule-error');
                    cell2.classList.add('rule-error');
                }
            }
        }
    }

    // Sudoku Generation Logic
    function generateSudoku(attempts) {
        solution = Array(9).fill(0).map(() => Array(9).fill(0));
        solve(solution);
        puzzle = JSON.parse(JSON.stringify(solution));
        let removed = 0;
        while (removed < attempts) {
            let row = Math.floor(Math.random() * 9);
            let col = Math.floor(Math.random() * 9);
            if (puzzle[row][col] !== 0) {
                puzzle[row][col] = 0;
                removed++;
            }
        }
    }
    function solve(b){let e=findEmpty(b);if(!e)return!0;let[r,c]=e;for(let n of shuffle([1,2,3,4,5,6,7,8,9]))if(isValid(b,r,c,n)){b[r][c]=n;if(solve(b))return!0;b[r][c]=0}return!1}function findEmpty(b){for(let r=0;r<9;r++)for(let c=0;c<9;c++)if(b[r][c]===0)return[r,c];return null}function isValid(b,r,c,n){for(let i=0;i<9;i++){if(b[r][i]===n)return!1;if(b[i][c]===n)return!1}let br=Math.floor(r/3)*3,bc=Math.floor(c/3)*3;for(let ro=0;ro<3;ro++)for(let co=0;co<3;co++)if(b[br+ro][bc+co]===n)return!1;return!0}function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

    // Game Flow
    function checkForWin() {
        for (const cell of boardElement.children) {
            if (!cell.textContent || cell.classList.contains('rule-error')) return;
        }
        gameEnded = true;
        stopTimer();
        removeHighlights();
        setTimeout(() => {
            alert(`🎉 恭喜！🎉\n\n您在 ${formatTime(seconds)} 內完成了挑戰！`);
        }, 100);
    }

    function validateErrors() {
        if (gameEnded) return;
        const incorrectCells = [];
        for (const cell of boardElement.children) {
            if (cell.classList.contains('editable') && cell.textContent) {
                const row = parseInt(cell.dataset.row);
                const col = parseInt(cell.dataset.col);
                const value = parseInt(cell.textContent);
                if (value !== solution[row][col]) {
                    incorrectCells.push(cell);
                }
            }
        }
        if (incorrectCells.length > 0) {
            incorrectCells.forEach(cell => cell.classList.add('error'));
            setTimeout(() => {
                incorrectCells.forEach(cell => cell.classList.remove('error'));
            }, 2000);
        } else {
            alert('目前沒有發現錯誤！');
        }
    }

    function restartGame() {
        for (const cell of boardElement.children) {
            if (cell.classList.contains('editable')) {
                cell.textContent = '';
            }
        }
        removeHighlights();
        updateRuleErrors();
        updateNumberCounts();
        startTimer();
    }

    function startNewGame(difficulty) {
        const attempts = difficultyLevels[difficulty];
        generateSudoku(attempts);
        createBoard();
        restartGame(); // Use restart to set initial state
    }

    // Event Listeners
    boardElement.addEventListener('click', handleCellClick);
    easyBtn.addEventListener('click', () => startNewGame('easy'));
    mediumBtn.addEventListener('click', () => startNewGame('medium'));
    hardBtn.addEventListener('click', () => startNewGame('hard'));
    validateBtn.addEventListener('click', validateErrors);
    restartBtn.addEventListener('click', restartGame);

    // Initial game start
    startNewGame('medium');
});
