export type SudokuBoard = (number | null)[][];

export const EMPTY_BOARD: SudokuBoard = Array(9).fill(null).map(() => Array(9).fill(null));

/**
 * Checks if it's valid to place a number in a specific cell.
 */
export function isValid(board: SudokuBoard, row: number, col: number, num: number): boolean {
  // Check row
  for (let x = 0; x < 9; x++) {
    if (board[row][x] === num) return false;
  }

  // Check column
  for (let x = 0; x < 9; x++) {
    if (board[x][col] === num) return false;
  }

  // Check 3x3 box
  const startRow = Math.floor(row / 3) * 3;
  const startCol = Math.floor(col / 3) * 3;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (board[i + startRow][j + startCol] === num) return false;
    }
  }

  return true;
}

/**
 * Solves the Sudoku board using backtracking.
 * Modifies the board in place and returns true if solvable.
 */
export function solveSudoku(board: SudokuBoard): boolean {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (board[row][col] === null) {
        for (let num = 1; num <= 9; num++) {
          if (isValid(board, row, col, num)) {
            board[row][col] = num;
            if (solveSudoku(board)) {
              return true;
            }
            board[row][col] = null;
          }
        }
        return false;
      }
    }
  }
  return true;
}

/**
 * Generates a full valid Sudoku board.
 */
export function generateFullBoard(): SudokuBoard {
  const board: SudokuBoard = Array(9).fill(null).map(() => Array(9).fill(null));
  
  // Fill the diagonal boxes first (they are independent)
  for (let i = 0; i < 9; i += 3) {
    fillBox(board, i, i);
  }

  // Solve the rest
  solveWithRandomness(board);
  
  return board;
}

function fillBox(board: SudokuBoard, row: number, col: number) {
  const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
  let idx = 0;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      board[row + i][col + j] = nums[idx++];
    }
  }
}

function solveWithRandomness(board: SudokuBoard): boolean {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (board[row][col] === null) {
        const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
        for (const num of nums) {
          if (isValid(board, row, col, num)) {
            board[row][col] = num;
            if (solveWithRandomness(board)) {
              return true;
            }
            board[row][col] = null;
          }
        }
        return false;
      }
    }
  }
  return true;
}

/**
 * Removes numbers from a full board to create a puzzle.
 */
export function createPuzzle(fullBoard: SudokuBoard, difficulty: 'easy' | 'medium' | 'hard'): SudokuBoard {
  const puzzle = fullBoard.map(row => [...row]);
  let attempts = difficulty === 'easy' ? 30 : difficulty === 'medium' ? 45 : 60;

  while (attempts > 0) {
    const row = Math.floor(Math.random() * 9);
    const col = Math.floor(Math.random() * 9);
    if (puzzle[row][col] !== null) {
      puzzle[row][col] = null;
      attempts--;
    }
  }
  
  return puzzle;
}

export function isBoardComplete(board: SudokuBoard): boolean {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c] === null) return false;
    }
  }
  return true;
}
