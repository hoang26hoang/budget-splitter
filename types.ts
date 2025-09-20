import React from 'react';

export interface Category {
  id: 'savings' | 'bills' | 'fun';
  name: string;
  percentage: number;
  color: string;
  amount: number;
  icon: JSX.Element;
}