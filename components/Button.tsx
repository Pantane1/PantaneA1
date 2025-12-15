import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'icon' | 'glass';
  isLoading?: boolean;
}

const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  isLoading, 
  className = '', 
  ...props 
}) => {
  const baseStyles = "transition-all duration-200 flex items-center justify-center font-medium outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pantane-pink disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-pantane-pink hover:bg-rose-600 text-white rounded-full py-3 px-6 shadow-lg hover:shadow-xl w-full text-lg",
    icon: "p-2 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition-colors",
    glass: "bg-white/10 hover:bg-white/20 text-white rounded-full py-2 px-4 backdrop-blur-md text-sm border border-white/10"
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${className}`} 
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading ? (
        <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
      ) : null}
      {children}
    </button>
  );
};

export default Button;