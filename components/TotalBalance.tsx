
import React from 'react';

interface TotalBalanceProps {
  amount: number;
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
};

const TotalBalance: React.FC<TotalBalanceProps> = ({ amount }) => {
  return (
    <div className="w-full max-w-md mx-auto bg-gray-800 rounded-xl shadow-lg p-6 text-center">
      <h2 className="text-lg font-medium text-gray-400">TỔNG SỐ DƯ</h2>
      <p className="text-4xl font-bold text-white tracking-tight mt-1">{formatCurrency(amount)}</p>
    </div>
  );
};

export default TotalBalance;
