import React, { useState } from 'react';
import Login from './components/Login';
import ChatInterface from './components/ChatInterface';
import { ViewState, User } from './types';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('login');
  const [user, setUser] = useState<User | null>(null);

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    setView('chat');
  };

  return (
    <div className="min-h-screen bg-black font-sans">
      {view === 'login' && <Login onLogin={handleLogin} />}
      {view === 'chat' && user && <ChatInterface user={user} />}
    </div>
  );
};

export default App;