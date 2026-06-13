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
    let base = "relative flex items-center justify-center text-2xl font-bold cursor-pointer transition-all duration-200 h-10 w-10 sm:h-12 sm:w-12 border-[0.5px] border-toss-gray-200";
    
    // Thick borders for 3x3 grids using border-width
    if (r % 3 === 0 && r !== 0) base += " border-t-2 border-t-toss-gray-300";
    if (c % 3 === 0 && c !== 0) base += " border-l-2 border-l-toss-gray-300";

    if (isSelected(r, c)) {
      base += " bg-toss-blue/20 text-toss-blue z-10 ring-[2.5px] ring-toss-blue ring-inset scale-[1.02] shadow-lg rounded-sm";
    } else if (isHighlighted(r, c)) {
      base += " bg-toss-blue/[0.04]";
    } else {
      base += " bg-white hover:bg-toss-gray-50";
    }

    const value = board[r][c];
    const isInitial = initialBoard[r][c] !== null;
    const isWrong = value !== null && !isInitial && value !== solution[r][c];

    if (isInitial) {
      base += " text-toss-gray-900";
    } else if (isWrong) {
      base += " text-red-500 font-black";
    } else {
      base += " text-toss-blue font-black";
    }

    return base;
  };

  return (
    <div className="grid grid-cols-9 bg-white p-1 rounded-xl shadow-inner border border-toss-gray-200 overflow-hidden">
      {board.map((row, r) =>
        row.map((cell, c) => (
          <div
            key={`${r}-${c}`}
            className={getCellClassName(r, c)}
            onClick={() => onCellSelect(r, c)}
          >
            {cell !== null ? (
              <span className="animate-in zoom-in duration-300">{cell}</span>
            ) : (
              <div className="grid grid-cols-3 w-full h-full p-1 opacity-60">
                {notes[r][c].map((active, idx) => (
                  <div 
                    key={idx} 
                    className={`flex items-center justify-center text-[7px] sm:text-[9px] leading-none font-bold transition-all duration-300 ${
                      active ? 'text-toss-gray-400 scale-100' : 'text-transparent scale-0'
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
