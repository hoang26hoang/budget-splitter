
import React from 'react';

interface MicrophoneButtonProps {
  isListening: boolean;
  isProcessing: boolean;
  onClick: () => void;
}

const MicrophoneIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8h-1a6 6 0 11-12 0H3a7.001 7.001 0 006 6.93V17H7a1 1 0 100 2h6a1 1 0 100-2h-2v-2.07z" clipRule="evenodd" />
  </svg>
);

const MicrophoneButton: React.FC<MicrophoneButtonProps> = ({ isListening, isProcessing, onClick }) => {
  const buttonClass = isListening
    ? 'bg-red-500 animate-pulse'
    : isProcessing
    ? 'bg-yellow-500 cursor-not-allowed'
    : 'bg-blue-600 hover:bg-blue-700';

  return (
    <button
      onClick={onClick}
      disabled={isProcessing}
      className={`w-24 h-24 rounded-full flex items-center justify-center text-white transition-all duration-300 ease-in-out shadow-lg focus:outline-none focus:ring-4 focus:ring-opacity-50 ${buttonClass} ${isProcessing ? 'focus:ring-yellow-400' : isListening ? 'focus:ring-red-400' : 'focus:ring-blue-400'}`}
    >
      {isProcessing ? (
        <svg className="animate-spin h-12 w-12 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      ) : (
        <MicrophoneIcon />
      )}
    </button>
  );
};

export default MicrophoneButton;
