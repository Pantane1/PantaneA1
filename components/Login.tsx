import React, { useState } from 'react';
import { User as UserIcon, Lock } from 'lucide-react';
import Logo from './Logo';
import Button from './Button';
import { User } from '../types';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate API delay for aesthetic purposes
    setTimeout(() => {
      onLogin({ username: username || 'Guest' });
      setIsLoading(false);
    }, 1000);
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-slate-900">
      {/* Background Image & Overlay */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{ 
          backgroundImage: 'url("https://picsum.photos/1920/1080?grayscale&blur=2")',
          filter: 'brightness(0.6)'
        }}
      />
      
      {/* Dark Overlay Gradient (Top and Bottom like reference) */}
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-slate-900/80 via-transparent to-slate-900/90 pointer-events-none" />

      {/* Login Card */}
      <div className="relative z-10 w-full max-w-md p-8 animate-slide-up">
        <div className="flex flex-col items-center mb-10">
          <div className="w-20 h-20 rounded-full border-2 border-white flex items-center justify-center mb-6 bg-transparent">
             <span className="text-4xl font-light text-white font-sans">P</span>
          </div>
          <Logo size="lg" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <UserIcon size={18} className="text-slate-400 group-focus-within:text-pantane-pink transition-colors" />
            </div>
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-slate-800/80 text-white pl-12 pr-4 py-4 rounded-xl border border-transparent focus:border-pantane-pink/50 focus:ring-0 focus:bg-slate-800 transition-all outline-none placeholder-slate-500"
              required
            />
          </div>

          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Lock size={18} className="text-slate-400 group-focus-within:text-pantane-pink transition-colors" />
            </div>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-800/80 text-white pl-12 pr-4 py-4 rounded-xl border border-transparent focus:border-pantane-pink/50 focus:ring-0 focus:bg-slate-800 transition-all outline-none placeholder-slate-500"
              required
            />
          </div>

          <div className="pt-2">
            <Button type="submit" isLoading={isLoading}>
              Log In
            </Button>
          </div>

          <div className="text-center">
            <a href="#" className="text-sm text-slate-400 hover:text-white transition-colors">
              Lost your password?
            </a>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;