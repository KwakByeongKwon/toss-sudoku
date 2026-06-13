import React from 'react';
import type { SudokuBoard as SudokuBoardType } from '../logic/sudoku';

interface Props {
  board: SudokuBoardType;
  notes: boolean[][][];
  initialBoard: SudokuBoardType;
  selectedCell: { row: number; col: number } | null;
  onCellSelect: (row: number, col: number) => void;
  solution: SudokuBoardType;
}

const SudokuBoard: React.FC<Props> = ({ board, notes, initialBoard, selectedCell, onCellSelect, solution }) => {
  const isSelected = (r: number, c: number) => selectedCell?.row === r && selectedCell?.col === c;
  const isHighlighted = (r: number, c: number) => 
    selectedCell && (selectedCell.row === r || selectedCell.col === c || 
      (Math.floor(selectedCell.row / 3) === Math.floor(r / 3) && Math.floor(selectedCell.col / 3) === Math.floor(c / 3)));
  
  const getCellClassName = (r: number, c: number) => {
    let base = "relative flex items-center justify-center text-2xl font-medium cursor-pointer transition-colors duration-100 h-10 w-10 sm:h-12 sm:w-12 border-[0.5px] border-toss-gray-200";
    
    // Thick borders for 3x3 grids
    if (r % 3 === 0) base += " border-t-2 border-t-toss-gray-400";
    if (c % 3 === 0) base += " border-l-2 border-l-toss-gray-400";
    if (r === 8) base += " border-b-2 border-b-toss-gray-400";
    if (c === 8) base += " border-r-2 border-r-toss-gray-400";

    if (isSelected(r, c)) {
      base += " bg-toss-blue/10 text-toss-blue z-10 ring-2 ring-toss-blue ring-inset";
    } else if (isHighlighted(r, c)) {
      base += " bg-toss-gray-100";
    } else {
      base += " bg-white";
    }

    const value = board[r][c];
    const isInitial = initialBoard[r][c] !== null;
    const isWrong = value !== null && !isInitial && value !== solution[r][c];

    if (isInitial) {
      base += " text-toss-gray-900 font-bold";
    } else if (isWrong) {
      base += " text-red-500";
    } else {
      base += " text-toss-blue";
    }

    return base;
  };

  return (
    <div className="grid grid-cols-9 border-toss-gray-400 select-none shadow-xl rounded-sm overflow-hidden">
      {board.map((row, r) =>
        row.map((cell, c) => (
          <div
            key={`${r}-${c}`}
            className={getCellClassName(r, c)}
            onClick={() => onCellSelect(r, c)}
          >
            {cell !== null ? (
              cell
            ) : (
              <div className="grid grid-cols-3 w-full h-full p-0.5">
                {notes[r][c].map((active, idx) => (
                  <div 
                    key={idx} 
                    className={`flex items-center justify-center text-[8px] sm:text-[10px] leading-none ${
                      active ? 'text-toss-gray-500' : 'text-transparent'
                    }`}
                  >
                    {idx + 1}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
};

export default SudokuBoard;
