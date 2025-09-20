
import React, { useState, useEffect, useCallback } from 'react';
import TotalBalance from './components/TotalBalance';
import CategoryCard from './components/CategoryCard';
import MicrophoneButton from './components/MicrophoneButton';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { convertVietnameseMoneyToNumber } from './services/geminiService';
import { INITIAL_CATEGORIES } from './constants';
import type { Category } from './types';

interface AppState {
  categories: Category[];
  totalAmount: number;
}

function App() {
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [totalAmount, setTotalAmount] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>('Nhấn micrô để cộng hoặc chọn mục để trừ');
  const [pendingAmount, setPendingAmount] = useState<number | null>(null);
  const [subtractingFromCategory, setSubtractingFromCategory] = useState<Category['id'] | null>(null);
  const [previousState, setPreviousState] = useState<AppState | null>(null);


  const { isListening, transcript, startListening, stopListening, isSupported, error } = useSpeechRecognition();

  // Automatically start listening on app launch
  useEffect(() => {
    // Only start if there's no pending confirmation or subtraction
    if (pendingAmount === null && subtractingFromCategory === null) {
      startListening();
    }
    // eslint-disable-next-line react-hooks-exhaustive-deps
  }, []);

  const handleVoiceInput = useCallback(async (text: string) => {
    if (!text || isProcessing || pendingAmount !== null) return;
    
    setIsProcessing(true);
    setStatusMessage('Đang xử lý số tiền...');

    const amount = await convertVietnameseMoneyToNumber(text);

    if (amount > 0) {
      setPendingAmount(amount);
      const formattedAmount = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
      if (subtractingFromCategory) {
          const categoryName = categories.find(c => c.id === subtractingFromCategory)?.name || '';
          setStatusMessage(`Trừ ${formattedAmount} từ '${categoryName}'?`);
      } else {
          setStatusMessage(`Bạn có nói ${formattedAmount} không?`);
      }
    } else {
      setStatusMessage('Không nhận dạng được số tiền. Vui lòng thử lại.');
      setSubtractingFromCategory(null); // Reset context on failure
    }

    setIsProcessing(false);
  }, [isProcessing, pendingAmount, subtractingFromCategory, categories]);

  useEffect(() => {
    if (transcript) {
      handleVoiceInput(transcript);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transcript]);

  useEffect(() => {
    if (error) {
        setSubtractingFromCategory(null); // Reset on speech recognition error
    }
  }, [error]);

  useEffect(() => {
    if (pendingAmount !== null) {
        return; // Don't change status message while waiting for confirmation
    }
    if (isListening) {
      if (subtractingFromCategory) {
        const categoryName = categories.find(c => c.id === subtractingFromCategory)?.name || '';
        setStatusMessage(`Nghe số tiền cần trừ cho '${categoryName}'...`);
      } else {
        setStatusMessage('Đang nghe...');
      }
    } else if (!isProcessing) {
      if (!statusMessage.startsWith('Đã')) {
          setStatusMessage('Nhấn micrô để cộng hoặc chọn mục để trừ');
      }
    }
  }, [isListening, isProcessing, statusMessage, pendingAmount, subtractingFromCategory, categories]);
  
  const handleConfirm = () => {
    if (pendingAmount === null) return;

    // Save current state before modification for undo
    setPreviousState({ categories, totalAmount });

    const amount = pendingAmount;
    
    if (subtractingFromCategory) {
        const categoryToUpdate = categories.find(c => c.id === subtractingFromCategory);
        if (!categoryToUpdate) return;

        if (amount > categoryToUpdate.amount) {
            setStatusMessage(`Số tiền trừ lớn hơn số dư trong '${categoryToUpdate.name}'.`);
            setPendingAmount(null);
            setSubtractingFromCategory(null);
            return;
        }

        setTotalAmount(prevTotal => prevTotal - amount);
        setCategories(prevCategories =>
            prevCategories.map(cat => 
                cat.id === subtractingFromCategory
                    ? { ...cat, amount: cat.amount - amount }
                    : cat
            )
        );
        const formattedAmount = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
        setStatusMessage(`Đã trừ ${formattedAmount} từ '${categoryToUpdate.name}'.`);

    } else {
        // Addition Logic
        setTotalAmount(prevTotal => prevTotal + amount);
        setCategories(prevCategories =>
          prevCategories.map(cat => ({
            ...cat,
            amount: cat.amount + amount * cat.percentage,
          }))
        );
        const formattedAmount = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
        setStatusMessage(`Đã thêm thành công ${formattedAmount}!`);
    }
    
    setPendingAmount(null);
    setSubtractingFromCategory(null);
  };

  const handleRespeak = () => {
    setPendingAmount(null);
    // Keep subtractingFromCategory context for the retry
    startListening();
  };
  
  const handleCategorySelect = (categoryId: Category['id']) => {
    if (isListening || isProcessing || pendingAmount !== null) return;
    setPreviousState(null); // Clear undo state when starting a new action
    setSubtractingFromCategory(categoryId);
    startListening();
  };

  const toggleListening = () => {
    // Main mic button is always for adding, so it cancels any subtraction operation.
    if (subtractingFromCategory) {
        setSubtractingFromCategory(null);
    }
    setPreviousState(null); // Clear undo state when starting a new action
    
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleUndo = () => {
    if (!previousState) return;
    
    setCategories(previousState.categories);
    setTotalAmount(previousState.totalAmount);
    setPreviousState(null);
    setStatusMessage('Đã hoàn tác hành động cuối cùng.');
  };

  if (!isSupported) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white p-4">
        <div className="text-center bg-red-900 p-8 rounded-lg">
          <h1 className="text-2xl font-bold mb-4">Lỗi Trình duyệt</h1>
          <p>Trình duyệt của bạn không hỗ trợ nhận dạng giọng nói. Vui lòng sử dụng Chrome hoặc Safari trên di động.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-md mx-auto space-y-6">
        <header className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-white">Chia Tiền Bằng Giọng Nói</h1>
              <p className="text-gray-400">Phân bổ ngân sách của bạn một cách dễ dàng.</p>
            </div>
          {previousState && (
            <button
              onClick={handleUndo}
              className="flex-shrink-0 ml-4 mt-1 flex items-center space-x-1 text-sm text-blue-400 hover:text-blue-300 transition-colors duration-200"
              aria-label="Hoàn tác hành động cuối cùng"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M9.707 14.707a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 1.414L7.414 9H15a1 1 0 110 2H7.414l2.293 2.293a1 1 0 010 1.414z" clipRule="evenodd" />
              </svg>
              <span>Hoàn tác</span>
            </button>
          )}
        </header>
        
        <TotalBalance amount={totalAmount} />

        <main className="space-y-4">
          {categories.map(category => (
            <CategoryCard
              key={category.id}
              category={category}
              onClick={() => handleCategorySelect(category.id)}
              isSelected={subtractingFromCategory === category.id && (isListening || pendingAmount !== null)}
            />
          ))}
        </main>
      </div>

      <footer className="w-full max-w-md mx-auto mt-auto pt-6 text-center flex flex-col items-center">
        {pendingAmount !== null ? (
            <div className="flex flex-col items-center space-y-4 w-full">
              <div className="flex justify-center space-x-4 w-full">
                <button
                  onClick={handleRespeak}
                  className="w-1/2 max-w-[150px] py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg shadow-md transition-colors duration-200"
                  aria-label="Nói lại số tiền"
                >
                  Nói lại
                </button>
                <button
                  onClick={handleConfirm}
                  className="w-1/2 max-w-[150px] py-3 bg-green-500 hover:bg-green-600 text-white font-bold rounded-lg shadow-md transition-colors duration-200"
                  aria-label="Xác nhận số tiền"
                >
                  Xác nhận
                </button>
              </div>
            </div>
          ) : (
            <MicrophoneButton
              isListening={isListening}
              isProcessing={isProcessing}
              onClick={toggleListening}
            />
          )}
        <p className="mt-4 h-6 text-gray-300 transition-opacity duration-300">
            {error ? <span className="text-red-400">{error}</span> : statusMessage}
        </p>
      </footer>
    </div>
  );
}

export default App;
