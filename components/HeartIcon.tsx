import React from 'react';

interface HeartIconProps {
  isLiked: boolean;
  className?: string;
}

const HeartIcon: React.FC<HeartIconProps> = ({ isLiked, className = 'h-6 w-6' }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className={`${className} transition-all duration-300 transform active:scale-125 ${isLiked ? 'text-red-500' : 'text-slate-400 group-hover:text-red-400'}`}
    viewBox="0 0 20 20"
    fill={isLiked ? 'currentColor' : 'none'}
    stroke="currentColor"
    strokeWidth={1.5}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
    />
  </svg>
);

export default HeartIcon;