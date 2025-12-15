import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const Logo: React.FC<LogoProps> = ({ className = '', size = 'md' }) => {
  const sizeClasses = {
    sm: 'text-2xl',
    md: 'text-4xl',
    lg: 'text-6xl',
    xl: 'text-7xl',
  };

  return (
    <div className={`font-marker tracking-wider transform -rotate-6 embossed-text select-none ${sizeClasses[size]} ${className}`}>
      PantaneA1
    </div>
  );
};

export default Logo;