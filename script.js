/* ---------- BASE SOLUTION ---------- */
const baseSolution = [
    [5,3,4,6,7,8,9,1,2],
    [6,7,2,1,9,5,3,4,8],
    [1,9,8,3,4,2,5,6,7],
    [8,5,9,7,6,1,4,2,3],
    [4,2,6,8,5,3,7,9,1],
    [7,1,3,9,2,4,8,5,6],
    [9,6,1,5,3,7,2,8,4],
    [2,8,7,4,1,9,6,3,5],
    [3,4,5,2,8,6,1,7,9]
];

let board = [];
let solution = [];
let time = 0;
let timer = null;

/* ---------- TIMER ---------- */
function startTimer() {
    timer = setInterval(() => {
        time++;
        document.getElementById("timer").innerText = `Time: ${time}s`;
    }, 1000);
}

function resetTimer() {
    clearInterval(timer);
    time = 0;
    document.getElementById("timer").innerText = "Time: 0s";
    startTimer();
}

/* ---------- UTIL ---------- */
function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
}

/* ---------- GENERATE BOARD ---------- */
function generateBoard(emptyCells = 45) {
    let grid = JSON.parse(JSON.stringify(baseSolution));
    let nums = [1,2,3,4,5,6,7,8,9];
    shuffle(nums);
    for (let i = 0; i < 9; i++)
        for (let j = 0; j < 9; j++)
            grid[i][j] = nums[grid[i][j] - 1];

    solution = JSON.parse(JSON.stringify(grid)); // Save full solution

    // Remove cells to create puzzle
    let removed = 0;
    while (removed < emptyCells) {
        let r = Math.floor(Math.random() * 9);
        let c = Math.floor(Math.random() * 9);
        if (grid[r][c] !== 0) {
            grid[r][c] = 0;
            removed++;
        }
    }

    board = grid;
}

/* ---------- GRID ---------- */
function createGrid() {
    const table = document.getElementById("sudoku");
    table.innerHTML = "";
    document.getElementById("error-msg").innerText = "";

    for (let i = 0; i < 9; i++) {
        const row = table.insertRow();
        for (let j = 0; j < 9; j++) {
            const cell = row.insertCell();
            const input = document.createElement("input");

            if (board[i][j] !== 0) {
                input.value = board[i][j];
                input.disabled = true;
                input.classList.add("prefilled");
            } else {
                input.value = "";
                input.maxLength = 1;
                input.oninput = () => {
                    input.value = input.value.replace(/[^1-9]/g, "");
                    checkDuplicate(i,j,input);
                };
            }
            cell.appendChild(input);
        }
    }
}

/* ---------- DUPLICATE CHECK ---------- */
function checkDuplicate(row, col, input) {
    const val = input.value;
    let duplicate = false;
    const inputs = document.querySelectorAll("input");

    // Check duplicates in row and column
    for (let i = 0; i < 9; i++) {
        // Row check
        if (i !== col) {
            let idx = row * 9 + i;
            if (inputs[idx].value === val && val !== "") duplicate = true;
        }
        // Column check
        if (i !== row) {
            let idx = i * 9 + col;
            if (inputs[idx].value === val && val !== "") duplicate = true;
        }
    }

    if (duplicate) {
        input.style.color = "red";
        document.getElementById("error-msg").innerText = `Error: ${val} already exists in the same row or column!`;
    } else {
        input.style.color = "black";
        document.getElementById("error-msg").innerText = "";
    }
}

/* ---------- NEW GAME ---------- */
function newGame() {
    generateBoard();   // Create new puzzle
    createGrid();      // Render grid
    resetTimer();      // Reset timer and start
}

/* ---------- CHECK SOLUTION ---------- */
function checkSolution() {
    const inputs = document.querySelectorAll("input");
    let grid = [];
    let idx = 0;

    for (let i = 0; i < 9; i++) {
        grid[i] = [];
        for (let j = 0; j < 9; j++) {
            const val = inputs[idx++].value;
            if (!val) {
                alert("⚠️ Please fill all cells!");
                return;
            }
            grid[i][j] = parseInt(val);
        }
    }

    if (isValid(grid)) {
        clearInterval(timer);
        alert(`🎉 Congratulations! You solved the Sudoku in ${time} seconds.`);
    } else {
        if (confirm("❌ Incorrect solution. Do you want to view the correct solution?")) {
            revealSolution();
        }
    }
}

/* ---------- VALIDATION ---------- */
function isValid(grid) {
    for (let i = 0; i < 9; i++) {
        let row = new Set();
        let col = new Set();
        let box = new Set();

        for (let j = 0; j < 9; j++) {
            let r = grid[i][j];
            let c = grid[j][i];
            let b = grid[3 * Math.floor(i / 3) + Math.floor(j / 3)][3 * (i % 3) + (j % 3)];

            if (row.has(r) || col.has(c) || box.has(b)) return false;
            row.add(r);
            col.add(c);
            box.add(b);
        }
    }
    return true;
}

/* ---------- REVEAL SOLUTION ---------- */
function revealSolution() {
    const inputs = document.querySelectorAll("input");
    let idx = 0;

    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            inputs[idx].value = solution[i][j];
            // Prefilled cells black, revealed user cells blue
            inputs[idx].style.color = inputs[idx].classList.contains("prefilled") ? "black" : "blue";
            idx++;
        }
    }
    document.getElementById("error-msg").innerText = "Solution revealed (prefilled numbers in black, solution in blue).";
    clearInterval(timer);
}
