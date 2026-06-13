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
    <div className="min-h-screen bg-toss-gray-100 flex flex-col items-center py-8 px-4 font-sans text-toss-gray-900">
      {/* Container for the app to keep it centered and looking like a mobile app */}
      <div className="w-full max-w-md flex flex-col items-center bg-white min-h-[90vh] rounded-[40px] shadow-2xl shadow-toss-gray-300/50 overflow-hidden pb-10">
        
        {/* Header Section */}
        <div className="w-full px-8 pt-10 pb-6 flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">스도쿠</h1>
            <div className="flex gap-1.5 mt-3">
              {(['easy', 'medium', 'hard'] as Difficulty[]).map(d => (
                <button
                  key={d}
                  onClick={() => initGame(d)}
                  className={`text-[11px] px-2.5 py-1 rounded-full font-bold transition-all ${
                    difficulty === d 
                      ? 'bg-toss-blue text-white shadow-sm shadow-toss-blue/30' 
                      : 'bg-toss-gray-100 text-toss-gray-500 hover:bg-toss-gray-200'
                  }`}
                >
                  {d === 'easy' ? '쉬움' : d === 'medium' ? '보통' : '어려움'}
                </button>
              ))}
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center justify-end gap-1 mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
              <p className="text-toss-gray-500 text-[11px] font-bold uppercase tracking-wider">Mistakes</p>
            </div>
            <p className="text-lg font-black tabular-nums">{mistakes} <span className="text-toss-gray-300 font-normal">/</span> 3</p>
            <p className="text-toss-blue font-bold tabular-nums mt-1 text-sm">{formatTime(time)}</p>
          </div>
        </div>

        {/* Board Section */}
        <div className="relative px-4 w-full flex justify-center mt-2">
          <div className="p-1 bg-toss-gray-200 rounded-xl">
            <SudokuBoard 
              board={board}
              notes={notes}
              initialBoard={initialBoard}
              selectedCell={selectedCell}
              onCellSelect={handleCellSelect}
              solution={solution}
            />
          </div>
          
          {gameStatus !== 'playing' && (
            <div className="absolute inset-0 bg-white/90 backdrop-blur-md flex flex-col items-center justify-center z-20 rounded-xl mx-4">
              <div className="bg-white p-8 rounded-[32px] shadow-2xl flex flex-col items-center border border-toss-gray-100">
                <div className={`text-6xl mb-4`}>
                  {gameStatus === 'won' ? '🏆' : '💨'}
                </div>
                <h2 className={`text-3xl font-black mb-2 ${gameStatus === 'won' ? 'text-toss-blue' : 'text-red-500'}`}>
                  {gameStatus === 'won' ? '대단해요!' : '아쉬워요'}
                </h2>
                <p className="text-toss-gray-500 mb-8 font-medium text-center">
                  {gameStatus === 'won' ? `${formatTime(time)} 만에 클리어!` : '다음에는 꼭 성공할 거예요'}
                </p>
                <button 
                  onClick={() => initGame(difficulty)}
                  className="bg-toss-blue text-white px-10 py-4 rounded-[20px] font-bold active:scale-95 transition-all shadow-lg shadow-toss-blue/30 text-lg"
                >
                  다시 도전하기
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Controls Section */}
        <div className="w-full px-8 mt-8 flex justify-between gap-4">
          <button
            onClick={undo}
            disabled={history.length === 0}
            className="flex-1 flex flex-col items-center gap-1 p-3 rounded-2xl font-bold bg-toss-gray-100 text-toss-gray-600 hover:bg-toss-gray-200 disabled:opacity-20 disabled:grayscale transition-all"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 7v6h6"></path>
              <path d="M3.3 18a9 9 0 1 0 0-10.7"></path>
            </svg>
            <span className="text-[10px]">실수 취소</span>
          </button>
          
          <button
            onClick={() => setIsNoteMode(!isNoteMode)}
            className={`flex-1 flex flex-col items-center gap-1 p-3 rounded-2xl font-bold transition-all ${
              isNoteMode 
                ? 'bg-toss-blue text-white shadow-md shadow-toss-blue/20' 
                : 'bg-toss-gray-100 text-toss-gray-600 hover:bg-toss-gray-200'
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h9"></path>
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
            </svg>
            <span className="text-[10px]">메모 {isNoteMode ? 'ON' : 'OFF'}</span>
          </button>
        </div>

        {/* Number Pad Section */}
        <div className="w-full mt-4">
          <NumberPad onNumberClick={handleNumberInput} />
        </div>

        {/* Footer */}
        <div className="mt-8 text-toss-gray-300 text-[10px] font-bold tracking-widest uppercase">
          Toss Sudoku Challenge
        </div>
      </div>
    </div>
  );
}

export default App;
