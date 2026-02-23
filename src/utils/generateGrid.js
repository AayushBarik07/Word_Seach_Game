/**
 * Direction vectors for word placement:
 * - Horizontal (left and right)
 * - Vertical (up and down)
 */
const DIRECTIONS = [
  { dx: 1, dy: 0 },   // horizontal right
  { dx: -1, dy: 0 },  // horizontal left
  { dx: 0, dy: 1 },   // vertical down
  { dx: 0, dy: -1 },  // vertical up
];

/**
 * Generate a word search grid with randomly placed words
 * 
 * @param {string[]} words - Array of words to place in the grid
 * @param {number} gridSize - Size of the square grid (default: 10 for 10x10)
 * @returns {object} Object containing:
 *   - grid: 2D array of letters
 *   - wordPositions: Object with words as keys and arrays of {row, col} positions as values
 * 
 * @example
 * const result = generateGrid(['HELLO', 'WORLD']);
 * // Returns: {
 * //   grid: [['H', 'E', 'L', 'L', 'O', ...], ...],
 * //   wordPositions: {
 * //     'HELLO': [{row: 0, col: 0}, {row: 0, col: 1}, ...],
 * //     'WORLD': [{row: 1, col: 0}, {row: 1, col: 1}, ...]
 * //   }
 * // }
 */
export function generateGrid(words = [], gridSize = 10) {
  // Initialize empty grid with null values
  const grid = Array(gridSize)
    .fill(null)
    .map(() => Array(gridSize).fill(null));

  // Object to store word positions
  const wordPositions = {};

  // Shuffle words to improve placement chances (longer words first)
  const sortedWords = [...words].sort((a, b) => b.length - a.length);

  // Attempt to place each word
  sortedWords.forEach((word) => {
    const positions = tryPlaceWord(grid, word.toUpperCase(), gridSize);
    
    if (positions.length > 0) {
      wordPositions[word.toUpperCase()] = positions;
    }
  });

  // Fill remaining empty cells with random letters
  fillGridWithRandomLetters(grid, gridSize);

  return {
    grid,
    wordPositions,
  };
}

/**
 * Attempt to place a single word in the grid
 * Tries multiple random positions and directions until successful
 * 
 * @param {Array<Array>} grid - The grid to place the word in
 * @param {string} word - The word to place (uppercase)
 * @param {number} gridSize - Size of the grid
 * @returns {Array<object>} Array of {row, col} positions, or empty array if failed
 */
function tryPlaceWord(grid, word, gridSize) {
  const maxAttempts = 100;
  
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    // Pick random starting position
    const startRow = Math.floor(Math.random() * gridSize);
    const startCol = Math.floor(Math.random() * gridSize);
    
    // Pick random direction
    const direction = DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)];
    
    // Try to place the word
    const positions = canPlaceWord(grid, word, startRow, startCol, direction, gridSize);
    
    if (positions.length > 0) {
      // Word can be placed, now actually place it
      placeWord(grid, word, startRow, startCol, direction);
      return positions;
    }
  }
  
  // Failed to place word after max attempts
  return [];
}

/**
 * Check if a word can be placed at the given position and direction
 * Ensures words don't overlap incorrectly (they can share letters if they match)
 * 
 * @param {Array<Array>} grid - The grid to check
 * @param {string} word - The word to place
 * @param {number} startRow - Starting row position
 * @param {number} startCol - Starting column position
 * @param {object} direction - Direction object {dx, dy}
 * @param {number} gridSize - Size of the grid
 * @returns {Array<object>} Array of valid positions, or empty array if placement is invalid
 */
function canPlaceWord(grid, word, startRow, startCol, direction, gridSize) {
  const positions = [];

  for (let i = 0; i < word.length; i++) {
    const row = startRow + direction.dy * i;
    const col = startCol + direction.dx * i;

    // Check boundaries
    if (row < 0 || row >= gridSize || col < 0 || col >= gridSize) {
      return [];
    }

    const cellContent = grid[row][col];
    const wordChar = word[i];

    // Cell must be empty or contain the same letter (allows crossing words)
    if (cellContent !== null && cellContent !== wordChar) {
      return [];
    }

    positions.push({ row, col });
  }

  return positions;
}

/**
 * Place a word in the grid at the given position and direction
 * 
 * @param {Array<Array>} grid - The grid to modify
 * @param {string} word - The word to place
 * @param {number} startRow - Starting row position
 * @param {number} startCol - Starting column position
 * @param {object} direction - Direction object {dx, dy}
 */
function placeWord(grid, word, startRow, startCol, direction) {
  for (let i = 0; i < word.length; i++) {
    const row = startRow + direction.dy * i;
    const col = startCol + direction.dx * i;
    grid[row][col] = word[i];
  }
}

/**
 * Fill all empty cells in the grid with random letters
 * 
 * @param {Array<Array>} grid - The grid to fill
 * @param {number} gridSize - Size of the grid
 */
function fillGridWithRandomLetters(grid, gridSize) {
  for (let i = 0; i < gridSize; i++) {
    for (let j = 0; j < gridSize; j++) {
      if (grid[i][j] === null) {
        // Generate random letter A-Z
        grid[i][j] = String.fromCharCode(65 + Math.floor(Math.random() * 26));
      }
    }
  }
}

/**
 * Extract the word from a selection on the grid
 * 
 * @param {Array<Array>} grid - The game grid
 * @param {number} startRow - Starting row of selection
 * @param {number} startCol - Starting column of selection
 * @param {number} endRow - Ending row of selection
 * @param {number} endCol - Ending column of selection
 * @returns {string} The selected word, or empty string if invalid selection
 */
export function checkSelection(grid, startRow, startCol, endRow, endCol) {
  const selectedLetters = [];
  const rowDiff = endRow - startRow;
  const colDiff = endCol - startCol;

  // Handle single cell selection
  if (rowDiff === 0 && colDiff === 0) {
    return grid[startRow][startCol] || '';
  }

  // Calculate number of steps
  const steps = Math.max(Math.abs(rowDiff), Math.abs(colDiff));

  // Normalize direction (convert to unit vector)
  const dy = rowDiff === 0 ? 0 : rowDiff / Math.abs(rowDiff);
  const dx = colDiff === 0 ? 0 : colDiff / Math.abs(colDiff);

  // Validate direction (must be horizontal, vertical, or diagonal)
  if (rowDiff !== 0 && colDiff !== 0 && Math.abs(rowDiff) !== Math.abs(colDiff)) {
    return '';
  }

  // Extract letters along the selection
  for (let i = 0; i <= steps; i++) {
    const row = Math.round(startRow + dy * i);
    const col = Math.round(startCol + dx * i);
    
    if (row < 0 || row >= grid.length || col < 0 || col >= grid[0].length) {
      return '';
    }
    
    selectedLetters.push(grid[row][col]);
  }

  return selectedLetters.join('');
}
