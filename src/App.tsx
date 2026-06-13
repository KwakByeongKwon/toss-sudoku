import { useState, useEffect, useCallback } from 'react';
import { 
  generateFullBoard, 
  createPuzzle, 
  type SudokuBoard as SudokuBoardType,
  isBoardComplete
} from './logic/sudoku';
import SudokuBoard from './components/SudokuBoard';
import NumberPad from './components/NumberPad';

type Difficulty = 'easy' | 'medium' | 'hard';

function App() {
  const [solution, setSolution] = useState<SudokuBoardType>([]);
  const [initialBoard, setInitialBoard] = useState<SudokuBoardType>([]);
  const [board, setBoard] = useState<SudokuBoardType>([]);
  const [notes, setNotes] = useState<boolean[][][]>([]);
  const [isNoteMode, setIsNoteMode] = useState(false);
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [time, setTime] = useState(0);
  const [gameStatus, setGameStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [history, setHistory] = useState<{ board: SudokuBoardType; notes: boolean[][][] }[]>([]);

  const initGame = useCallback((diff: Difficulty = difficulty) => {
    const full = generateFullBoard();
    const puzzle = createPuzzle(full, diff);
    const pBoard = puzzle.map(row => [...row]);
    const pNotes = Array(9).fill(null).map(() => Array(9).fill(null).map(() => Array(9).fill(false)));
    
    setSolution(full);
    setInitialBoard(pBoard.map(row => [...row]));
    setBoard(pBoard);
    setNotes(pNotes);
    setHistory([]);
    setIsNoteMode(false);
    setSelectedCell(null);
    setMistakes(0);
    setTime(0);
    setGameStatus('playing');
    setDifficulty(diff);
  }, [difficulty]);

  useEffect(() => {
    initGame();
  }, []);

  useEffect(() => {
    let interval: number | undefined;
    if (gameStatus === 'playing') {
      interval = setInterval(() => {
        setTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [gameStatus]);

  const saveHistory = useCallback(() => {
    setHistory(prev => [...prev, { board: board.map(r => [...r]), notes: notes.map(r => r.map(c => [...c])) }]);
  }, [board, notes]);

  const undo = () => {
    if (history.length === 0 || gameStatus !== 'playing') return;
    const last = history[history.length - 1];
    setBoard(last.board);
    setNotes(last.notes);
    setHistory(prev => prev.slice(0, -1));
  };

  const handleCellSelect = (row: number, col: number) => {
    if (gameStatus !== 'playing') return;
    setSelectedCell({ row, col });
  };

  const handleNumberInput = useCallback((num: number | null) => {
    if (!selectedCell || gameStatus !== 'playing') return;
    const { row, col } = selectedCell;

    // Cannot change initial numbers
    if (initialBoard[row][col] !== null) return;

    if (isNoteMode && num !== null) {
      saveHistory();
      const newNotes = [...notes];
      newNotes[row] = [...newNotes[row]];
      newNotes[row][col] = [...newNotes[row][col]];
      newNotes[row][col][num - 1] = !newNotes[row][col][num - 1];
      setNotes(newNotes);
      return;
    }

    // If already has the same number, don't do anything (or could clear it)
    if (board[row][col] === num && num !== null) return;

    saveHistory();
    const newBoard = board.map(r => [...r]);
    
    if (num === null) {
      newBoard[row][col] = null;
      setBoard(newBoard);
      return;
    }

    // Check if the input is correct based on the solution
    if (num !== solution[row][col]) {
      setMistakes(prev => {
        const next = prev + 1;
        if (next >= 3) setGameStatus('lost');
        return next;
      });
    }

    newBoard[row][col] = num;
    setBoard(newBoard);
    
    // Clear notes for this cell when a number is placed
    const newNotes = [...notes];
    newNotes[row] = [...newNotes[row]];
    newNotes[row][col] = Array(9).fill(false);
    setNotes(newNotes);

    if (isBoardComplete(newBoard)) {
      // Check if all are correct
      let allCorrect = true;
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (newBoard[r][c] !== solution[r][c]) {
            allCorrect = false;
            break;
          }
        }
      }
      if (allCorrect) setGameStatus('won');
    }
  }, [board, gameStatus, initialBoard, isNoteMode, notes, selectedCell, solution, saveHistory]);

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameStatus !== 'playing') return;

      if (e.key >= '1' && e.key <= '9') {
        handleNumberInput(parseInt(e.key));
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        handleNumberInput(null);
      } else if (e.key.toLowerCase() === 'n') {
        setIsNoteMode(prev => !prev);
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        undo();
      } else if (e.key.startsWith('Arrow')) {
        setSelectedCell(prev => {
          if (!prev) return { row: 0, col: 0 };
          let { row, col } = prev;
          if (e.key === 'ArrowUp') row = Math.max(0, row - 1);
          if (e.key === 'ArrowDown') row = Math.min(8, row + 1);
          if (e.key === 'ArrowLeft') col = Math.max(0, col - 1);
          if (e.key === 'ArrowRight') col = Math.min(8, col + 1);
          return { row, col };
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameStatus, handleNumberInput]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (board.length === 0) return null;

  return (
    <div className="min-h-screen bg-white flex flex-col items-center py-8 font-sans">
      {/* Header */}
      <div className="w-full max-w-md px-6 flex justify-between items-end mb-6">
        <div>
          <h1 className="text-2xl font-bold text-toss-gray-900">스도쿠</h1>
          <div className="flex gap-2 mt-1">
            {(['easy', 'medium', 'hard'] as Difficulty[]).map(d => (
              <button
                key={d}
                onClick={() => initGame(d)}
                className={`text-xs px-2 py-1 rounded-md font-medium transition-colors ${
                  difficulty === d 
                    ? 'bg-toss-blue text-white' 
                    : 'bg-toss-gray-100 text-toss-gray-600 hover:bg-toss-gray-200'
                }`}
              >
                {d === 'easy' ? '쉬움' : d === 'medium' ? '보통' : '어려움'}
              </button>
            ))}
          </div>
        </div>
        <div className="text-right">
          <p className="text-toss-gray-500 text-sm">오답 {mistakes}/3</p>
          <p className="text-xl font-medium text-toss-gray-900 tabular-nums">{formatTime(time)}</p>
        </div>
      </div>

      {/* Board */}
      <div className="relative">
        <SudokuBoard 
          board={board}
          notes={notes}
          initialBoard={initialBoard}
          selectedCell={selectedCell}
          onCellSelect={handleCellSelect}
          solution={solution}
        />
        
        {gameStatus !== 'playing' && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center z-20 rounded-lg">
            <h2 className={`text-3xl font-bold mb-4 ${gameStatus === 'won' ? 'text-toss-blue' : 'text-red-500'}`}>
              {gameStatus === 'won' ? '🎉 성공!' : '💀 실패'}
            </h2>
            <p className="text-toss-gray-600 mb-6 font-medium">
              {gameStatus === 'won' ? `소요 시간 ${formatTime(time)}` : '실수를 너무 많이 했어요'}
            </p>
            <button 
              onClick={() => initGame(difficulty)}
              className="bg-toss-blue text-white px-8 py-3 rounded-2xl font-bold active:scale-95 transition-transform shadow-lg shadow-toss-blue/20"
            >
              다시 하기
            </button>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="w-full max-w-md px-4 mt-8 flex justify-center gap-4">
        <button
          onClick={undo}
          disabled={history.length === 0}
          className="flex items-center gap-2 px-6 py-3 rounded-2xl font-bold bg-toss-gray-100 text-toss-gray-600 hover:bg-toss-gray-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 7v6h6"></path>
            <path d="M3.3 18a9 9 0 1 0 0-10.7"></path>
          </svg>
          돌리기
        </button>
        <button
          onClick={() => setIsNoteMode(!isNoteMode)}
          className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all ${
            isNoteMode 
              ? 'bg-toss-blue text-white shadow-md' 
              : 'bg-toss-gray-100 text-toss-gray-600 hover:bg-toss-gray-200'
          }`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 20h9"></path>
            <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
          </svg>
          메모 {isNoteMode ? 'ON' : 'OFF'}
        </button>
      </div>

      {/* Number Pad */}
      <NumberPad onNumberClick={handleNumberInput} />

      {/* Footer Info */}
      <div className="mt-auto pt-8 text-toss-gray-400 text-xs">
        Toss Mini App Sudoku Challenge
      </div>
    </div>
  );
}

export default App;
