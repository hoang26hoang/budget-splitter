
import React from 'react';
import type { Category } from '../types';

interface CategoryCardProps {
  category: Category;
  onClick: () => void;
  isSelected: boolean;
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
};

const CategoryCard: React.FC<CategoryCardProps> = ({ category, onClick, isSelected }) => {
  const selectedClass = isSelected ? 'ring-2 ring-offset-2 ring-offset-gray-900 ring-yellow-400' : '';

  return (
    <button
      onClick={onClick}
      className={`w-full bg-gray-800 rounded-xl shadow-lg p-4 flex items-center space-x-4 relative overflow-hidden text-left transition-all duration-200 ${selectedClass}`}
      aria-label={`Trừ tiền từ mục ${category.name}`}
    >
      <div className={`absolute left-0 top-0 bottom-0 w-2 ${category.color}`}></div>
      <div className={`flex-shrink-0 h-14 w-14 ${category.color} rounded-full flex items-center justify-center`}>
        {category.icon}
      </div>
      <div className="flex-grow">
        <div className="flex justify-between items-baseline">
          <h3 className="text-lg font-bold text-white">{category.name}</h3>
          <span className="text-sm font-semibold text-gray-400">{category.percentage * 100}%</span>
        </div>
        <p className="text-2xl font-medium text-gray-200 tracking-tight">{formatCurrency(category.amount)}</p>
      </div>
    </button>
  );
};

export default CategoryCard;
