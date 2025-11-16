
import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

const Card: React.FC<CardProps> = ({ children, className = '', onClick }) => {
  const hoverClasses = onClick ? 'hover:shadow-xl hover:-translate-y-1 transition-transform duration-200 cursor-pointer' : '';
  return (
    <div onClick={onClick} className={`bg-white rounded-lg shadow-md p-6 ${hoverClasses} ${className}`}>
      {children}
    </div>
  );
};

export default Card;
