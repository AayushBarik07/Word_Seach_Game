import { useState, useRef, useCallback, useMemo, memo } from 'react';
import { checkSelection } from '../utils/generateGrid';

/**
 * GridCell component - Memoized for performance
 * Only re-renders when its specific props change
 */
const GridCell = memo(
  ({ letter, isFound, isSelected, isRecentlyFound, onMouseDown, onMouseEnter, onMouseUp }) => (
    <div
      className="aspect-square flex items-center justify-center font-bold text-xs sm:text-sm cursor-pointer transition-all duration-150 select-none"
      style={{
        background: isFound
          ? 'rgba(16,185,129,0.15)'
          : isSelected
          ? 'rgba(6,182,212,0.22)'
          : 'rgba(15,23,42,0.7)',
        color: isFound
          ? '#6ee7b7'
          : isSelected
          ? '#cffafe'
          : '#64748b',
        border: isFound
          ? '1px solid rgba(52,211,153,0.35)'
          : isSelected
          ? '1px solid rgba(6,182,212,0.65)'
          : '1px solid rgba(30,41,59,0.8)',
        textShadow: isFound
          ? '0 0 10px rgba(52,211,153,0.8)'
          : isSelected
          ? '0 0 14px rgba(6,182,212,1)'
          : 'none',
        boxShadow: isSelected
          ? 'inset 0 0 16px rgba(6,182,212,0.15)'
          : 'none',
        animation: isRecentlyFound ? 'foundPulse 0.6s ease-out' : 'none',
        fontWeight: 700,
      }}
      onMouseDown={onMouseDown}
      onMouseEnter={onMouseEnter}
      onMouseUp={onMouseUp}
    >
      {letter}
    </div>
  )
);

GridCell.displayName = 'GridCell';

function WordGrid({ grid, onWordFound, wordPositions, foundWords }) {
  // Track the current selection path as array of [row, col]
  const [selectedPath, setSelectedPath] = useState([]);
  const [isSelecting, setIsSelecting] = useState(false);
  // Track direction to enforce straight-line selections
  const [selectionDirection, setSelectionDirection] = useState(null);
  // Track recently found word cells for animation
  const [recentlyFoundCells, setRecentlyFoundCells] = useState(new Set());
  const gridRef = useRef(null);

  /**
   * Normalize direction vector — horizontal and vertical only.
   * Returns a direction string like "0,1", "1,0", etc., or null for diagonals.
   */
  const normalizeDirection = useCallback((dy, dx) => {
    if (dy === 0 && dx === 0) return null;
    // Reject diagonal movement (both dy and dx non-zero)
    if (dy !== 0 && dx !== 0) return null;
    const normDy = dy === 0 ? 0 : dy / Math.abs(dy);
    const normDx = dx === 0 ? 0 : dx / Math.abs(dx);
    return `${normDy},${normDx}`;
  }, []);

  /**
   * Handle mouse down - start selection
   */
  const handleMouseDown = useCallback((row, col) => {
    setIsSelecting(true);
    setSelectedPath([[row, col]]);
    setSelectionDirection(null);
  }, []);

  /**
   * Handle mouse enter - extend selection path if in same direction
   */
  const handleMouseEnter = useCallback(
    (row, col) => {
      if (!isSelecting) return;

      if (selectedPath.length === 0) {
        setSelectedPath([[row, col]]);
        return;
      }

      const lastCell = selectedPath[selectedPath.length - 1];

      // Don't add the same cell twice
      if (row === lastCell[0] && col === lastCell[1]) return;

      const dy = row - lastCell[0];
      const dx = col - lastCell[1];
      const direction = normalizeDirection(dy, dx);

      if (direction === null) return; // same position

      if (selectionDirection === null) {
        // First move - set the direction for this selection
        setSelectionDirection(direction);
        setSelectedPath((prev) => [...prev, [row, col]]);
      } else if (direction === selectionDirection) {
        // Continue in same direction - add to path
        setSelectedPath((prev) => [...prev, [row, col]]);
      }
      // else: different direction, ignore (don't add cell)
    },
    [isSelecting, selectedPath, selectionDirection, normalizeDirection]
  );

  /**
   * Handle mouse up - validate selection and check for word
   */
  const handleMouseUp = useCallback(() => {
    setIsSelecting(false);

    // Need at least 2 cells for a valid selection
    if (selectedPath.length < 2) {
      setSelectedPath([]);
      return;
    }

    // Extract word from the selection path
    const startRow = selectedPath[0][0];
    const startCol = selectedPath[0][1];
    const endRow = selectedPath[selectedPath.length - 1][0];
    const endCol = selectedPath[selectedPath.length - 1][1];

    const word = checkSelection(grid, startRow, startCol, endRow, endCol);

    if (word && word.length > 0) {
      // Notify parent component of word found
      onWordFound(word);

      // Add animation effect to newly found cells
      const newCells = new Set(recentlyFoundCells);
      selectedPath.forEach(([r, c]) => {
        newCells.add(`${r},${c}`);
      });
      setRecentlyFoundCells(newCells);

      // Remove animation after 600ms
      setTimeout(() => {
        setRecentlyFoundCells(new Set());
      }, 600);
    }

    // Clear selection after brief delay
    setTimeout(() => {
      setSelectedPath([]);
    }, 100);
  }, [selectedPath, grid, onWordFound, recentlyFoundCells]);

  /**
   * Check if a cell is part of the current selection
   */
  const isSelected = useCallback(
    (row, col) => selectedPath.some(([r, c]) => r === row && c === col),
    [selectedPath]
  );

  /**
   * Check if a cell is part of a found word
   */
  const isFound = useCallback(
    (row, col) => {
      for (const word of foundWords) {
        const positions = wordPositions[word];
        if (positions?.some((pos) => pos.row === row && pos.col === col)) {
          return true;
        }
      }
      return false;
    },
    [foundWords, wordPositions]
  );

  /**
   * Check if cell was recently found (for animation)
   */
  const isRecentlyFound = useCallback(
    (row, col) => recentlyFoundCells.has(`${row},${col}`),
    [recentlyFoundCells]
  );

  // Memoize grid rendering
  const gridCells = useMemo(() => {
    return grid.map((row, rowIndex) =>
      row.map((letter, colIndex) => (
        <GridCell
          key={`${rowIndex}-${colIndex}`}
          letter={letter}
          rowIndex={rowIndex}
          colIndex={colIndex}
          isFound={isFound(rowIndex, colIndex)}
          isSelected={isSelected(rowIndex, colIndex)}
          isRecentlyFound={isRecentlyFound(rowIndex, colIndex)}
          onMouseDown={() => handleMouseDown(rowIndex, colIndex)}
          onMouseEnter={() => handleMouseEnter(rowIndex, colIndex)}
          onMouseUp={handleMouseUp}
        />
      ))
    );
  }, [grid, isFound, isSelected, isRecentlyFound, handleMouseDown, handleMouseEnter, handleMouseUp]);

  if (grid.length === 0) {
    return (
      <div className="flex justify-center items-center p-4">
        <p className="text-gray-600 text-lg">Loading game...</p>
      </div>
    );
  }

  return (
    <div className="flex justify-center items-center w-full max-w-2xl mx-auto px-1 sm:px-2">
      <div
        ref={gridRef}
        className="w-full rounded-2xl p-1.5 sm:p-2"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(10, minmax(0, 1fr))',
          userSelect: 'none',
          aspectRatio: '1 / 1',
          gap: '1px',
          background: 'rgba(2,6,23,0.98)',
          border: '1px solid rgba(6,182,212,0.12)',
          boxShadow: '0 0 0 1px rgba(99,102,241,0.08), 0 25px 60px rgba(0,0,0,0.7), 0 0 80px rgba(6,182,212,0.05)',
        }}
        onMouseLeave={() => setIsSelecting(false)}
      >
        {gridCells}
      </div>

      <style>{`
        @keyframes foundPulse {
          0%   { transform: scale(1);    box-shadow: 0 0 0 0 rgba(52,211,153,0.6); }
          40%  { transform: scale(1.06); box-shadow: 0 0 0 8px rgba(52,211,153,0); }
          100% { transform: scale(1);    box-shadow: 0 0 0 0 rgba(52,211,153,0); }
        }
      `}</style>
    </div>
  );
}

export default memo(WordGrid);