import React from 'react';

interface Props {
  onNumberClick: (num: number | null) => void;
}

const NumberPad: React.FC<Props> = ({ onNumberClick }) => {
  const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  return (
    <div className="grid grid-cols-5 gap-2 w-full max-w-md px-4 mt-8">
      {numbers.map((num) => (
        <button
          key={num}
          onClick={() => onNumberClick(num)}
          className="flex items-center justify-center bg-toss-gray-100 hover:bg-toss-gray-200 active:scale-95 transition-all text-toss-gray-900 text-xl font-bold h-14 rounded-xl"
        >
          {num}
        </button>
      ))}
      <button
        onClick={() => onNumberClick(null)}
        className="flex items-center justify-center bg-toss-gray-100 hover:bg-toss-gray-200 active:scale-95 transition-all text-toss-blue text-lg font-bold h-14 rounded-xl col-span-1"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z"></path>
          <line x1="18" y1="9" x2="12" y2="15"></line>
          <line x1="12" y1="9" x2="18" y2="15"></line>
        </svg>
      </button>
    </div>
  );
};

export default NumberPad;
