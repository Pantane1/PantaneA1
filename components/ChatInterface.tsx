import React, { useState, useRef, useEffect } from 'react';
import { Mic, Paperclip, ArrowUp, Globe, Sparkles, X, MessageSquare, BrainCircuit, Search, LayoutTemplate, Image as ImageIcon, BarChart2, BookOpen, Loader2, Copy, Check } from 'lucide-react';
import { Message, User } from '../types';
import { sendMessageStreamToGemini, SearchMode } from '../services/geminiService';
import Logo from './Logo';

interface ChatInterfaceProps {
  user: User;
}

const SUGGESTIONS = [
  {
    id: 1,
    label: 'Generate Image',
    icon: <ImageIcon size={16} />,
    prompt: 'Create a surreal landscape with floating islands and waterfalls in a nebula.',
    color: 'text-purple-400'
  },
  {
    id: 2,
    label: 'Analyze Data',
    icon: <BarChart2 size={16} />,
    prompt: 'Help me interpret this dataset about global renewable energy trends.',
    color: 'text-blue-400'
  },
  {
    id: 3,
    label: 'Write Story',
    icon: <BookOpen size={16} />,
    prompt: 'Write a cyberpunk detective noir story set in Neo-Tokyo.',
    color: 'text-pink-400'
  }
];

// Helper component for the typing effect
const Typewriter: React.FC<{ text: string; showCursor?: boolean }> = ({ text, showCursor }) => {
  const [displayedText, setDisplayedText] = useState(text);

  useEffect(() => {
    // If text is reset or same, sync immediately
    if (text.length <= displayedText.length) {
        if (text !== displayedText) setDisplayedText(text);
        return;
    }

    const interval = setInterval(() => {
      setDisplayedText((current) => {
        if (current.length < text.length) {
          // Type speed logic: accelerate if lagging significantly, otherwise maintain smooth pace
          const diff = text.length - current.length;
          const step = diff > 50 ? 5 : diff > 20 ? 2 : 1;
          return text.slice(0, current.length + step);
        }
        clearInterval(interval);
        return current;
      });
    }, 15); // ~15ms per character for a smooth, fast typing feel

    return () => clearInterval(interval);
  }, [text]);

  return (
    <>
      {displayedText}
      {showCursor && (
        <span className="inline-block w-1.5 h-4 ml-1 bg-pantane-pink animate-pulse align-middle" />
      )}
    </>
  );
};

// Helper component for Copy Button
const CopyButton: React.FC<{ text: string }> = ({ text }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <button 
      onClick={handleCopy}
      className="p-1.5 rounded-lg text-blue-200/40 hover:text-white hover:bg-white/10 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
      title="Copy response"
    >
      {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
    </button>
  );
};

// Enhanced Deep Thinking Indicator
const DeepThinkingIndicator = () => {
  const [textIndex, setTextIndex] = useState(0);
  const steps = [
    "Accessing neural pathways...",
    "Deep web exploration...",
    "Analyzing semantic layers...",
    "Formulating response..."
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setTextIndex((prev) => (prev + 1) % steps.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col sm:flex-row items-center gap-5 py-5 px-6 rounded-2xl bg-white/5 border border-blue-400/20 backdrop-blur-sm animate-fade-in select-none w-fit shadow-[0_0_20px_rgba(37,99,235,0.1)]">
       {/* Animated Graphic */}
       <div className="relative w-14 h-14 flex-shrink-0 flex items-center justify-center">
          {/* Static Ring */}
          <div className="absolute inset-0 border border-blue-500/20 rounded-full"></div>
          
          {/* Spinning Ring 1 */}
          <div className="absolute inset-0 border-2 border-t-cyan-400 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
          
          {/* Spinning Ring 2 (Reverse) */}
          <div 
             className="absolute inset-1 border-2 border-b-purple-400 border-t-transparent border-r-transparent border-l-transparent rounded-full animate-spin" 
             style={{ animationDuration: '2s', animationDirection: 'reverse' }}
          ></div>
          
          {/* Center Glow */}
          <div className="absolute inset-0 bg-blue-500/10 rounded-full animate-pulse"></div>

          {/* Icon */}
          <BrainCircuit size={24} className="relative z-10 text-cyan-200 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]" />
       </div>

       {/* Text Content */}
       <div className="flex flex-col items-center sm:items-start">
          <span className="text-blue-50 font-medium text-sm tracking-wide min-w-[180px] text-center sm:text-left transition-all duration-300">
             {steps[textIndex]}
          </span>
          <div className="flex items-center gap-2 mt-1.5">
             <span className="text-[10px] uppercase tracking-[0.2em] text-cyan-400/70 font-bold">Deep Reasoning</span>
             <div className="flex gap-1">
                <span className="w-1 h-1 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-1 h-1 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-1 h-1 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
             </div>
          </div>
       </div>
    </div>
  );
};

const ChatInterface: React.FC<ChatInterfaceProps> = ({ user }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  
  // Feature states
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [searchMode, setSearchMode] = useState<SearchMode>('none');
  const [isListening, setIsListening] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const templatesButtonRef = useRef<HTMLButtonElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        showSuggestions && 
        dropdownRef.current && 
        !dropdownRef.current.contains(event.target as Node) &&
        !templatesButtonRef.current?.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showSuggestions]);

  // --- Handlers ---

  const handleSend = async () => {
    if ((!input.trim() && !attachedImage) || isTyping) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: input, 
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    const currentImage = attachedImage;
    setAttachedImage(null);
    setShowSuggestions(false);
    setIsTyping(true);

    try {
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      // Create placeholder message for AI
      const botMsgId = (Date.now() + 1).toString();
      setMessages(prev => [...prev, {
        id: botMsgId,
        role: 'model',
        text: '',
        timestamp: Date.now(),
        isDeepSearch: searchMode === 'deep'
      }]);

      const stream = sendMessageStreamToGemini(userMessage.text, history, {
        image: currentImage || undefined,
        searchMode: searchMode
      });

      for await (const chunk of stream) {
        setMessages(prev => prev.map(msg => 
          msg.id === botMsgId 
            ? { ...msg, text: chunk.text, images: chunk.images }
            : msg
        ));
      }

    } catch (error) {
      console.error(error);
      const errorMessage: Message = {
        id: (Date.now() + 2).toString(),
        role: 'model',
        text: "Sorry, I encountered an error connecting to the server.",
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // --- Feature Logic ---

  const handlePaperclipClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAttachedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const clearAttachment = () => {
    setAttachedImage(null);
  };

  const toggleSearchMode = (mode: SearchMode) => {
    setSearchMode(prev => prev === mode ? 'none' : mode);
  };

  const handleSuggestionClick = (prompt: string) => {
    setInput(prompt);
    setShowSuggestions(false);
  };

  const toggleListening = () => {
    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => setIsListening(true);
      
      recognition.onresult = (event: any) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          setInput((prev) => (prev ? prev + ' ' + finalTranscript : finalTranscript));
        }
      };

      recognition.onerror = (event: any) => {
        console.error("Speech recognition error:", event.error || "Unknown");
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
        recognitionRef.current = null;
      };

      try {
        recognition.start();
      } catch (e) {
        console.error("Failed to start speech recognition", e);
        setIsListening(false);
      }
    } else {
      alert("Voice input is not supported in this browser.");
    }
  };

  const isEmpty = messages.length === 0;
  const hasContent = input.length > 0 || attachedImage !== null;

  return (
    <div className="relative h-screen w-full flex flex-col overflow-hidden bg-gradient-to-br from-blue-950 via-blue-900 to-cyan-900 text-white font-sans">
      
      {/* Background Decor */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-600/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-cyan-500/10 blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="absolute top-0 w-full p-6 flex justify-between items-center z-10">
        <div className="text-white/80 font-marker text-xl tracking-wider opacity-80">
          PantaneA1
        </div>
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-pantane-pink to-purple-500 flex items-center justify-center text-xs font-bold">
            {user.username[0].toUpperCase()}
          </div>
        </div>
      </header>

      {/* Chat Area */}
      <main className={`flex-1 overflow-y-auto no-scrollbar relative z-0 transition-all duration-500 ${isEmpty ? 'flex flex-col items-center justify-center pb-40' : 'pt-24 pb-32 px-4'}`}>
        
        {isEmpty ? (
          <div className="text-center animate-fade-in flex flex-col items-center w-full max-w-4xl px-4">
            <div className="mb-6 opacity-90">
                <Logo size="lg" />
            </div>
            <p className="text-lg text-blue-200/60 font-light mb-12">
              How can I help you today?
            </p>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto w-full space-y-8">
            {messages.map((msg, index) => (
              <div 
                key={msg.id} 
                className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[80%] rounded-2xl p-4 group ${
                  msg.role === 'user' 
                    ? 'bg-white/10 backdrop-blur-sm border border-white/10 text-white rounded-br-none' 
                    : 'text-blue-50'
                }`}>
                  {msg.role === 'model' && (
                     <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2 opacity-50 text-xs uppercase tracking-wider font-bold">
                           <Sparkles size={12} /> PantaneA1
                        </div>
                        {msg.text && !msg.isDeepSearch && (
                          <CopyButton text={msg.text} />
                        )}
                     </div>
                  )}
                  <div className="whitespace-pre-wrap leading-relaxed">
                    {msg.role === 'model' ? (
                      <>
                         {msg.text === '' && msg.isDeepSearch ? (
                            <DeepThinkingIndicator />
                         ) : (
                            <Typewriter 
                              text={msg.text} 
                              showCursor={isTyping && index === messages.length - 1} 
                            />
                         )}
                      </>
                    ) : (
                      msg.text
                    )}
                  </div>
                  
                  {/* Generated Images */}
                  {msg.images && msg.images.length > 0 && (
                    <div className="mt-4 grid grid-cols-1 gap-2">
                      {msg.images.map((img, i) => (
                        <div key={i} className="rounded-xl overflow-hidden border border-white/20">
                           <img src={img} alt="Generated by AI" className="w-full h-auto object-cover" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </main>

      {/* Input Area */}
      <div className={`absolute w-full transition-all duration-500 ease-in-out px-4 flex justify-center z-20 ${isEmpty ? 'top-1/2 mt-16' : 'bottom-8'}`}>
        <div className={`w-full max-w-2xl relative group transition-all duration-300 ${isTyping ? 'opacity-90 pointer-events-none' : 'opacity-100'}`}>
          
          {/* Glass Input Container */}
          <div className={`glass-panel rounded-[2rem] p-2 flex flex-col gap-2 transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-white/10 shadow-2xl shadow-blue-900/50 ${hasContent ? 'bg-white/10 shadow-blue-500/10' : ''}`}>
            
            {/* Suggestions Dropdown */}
            {showSuggestions && (
               <div ref={dropdownRef} className="absolute bottom-full left-0 mb-4 ml-2 w-64 bg-slate-900/90 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50 animate-fade-in">
                  <div className="p-2 space-y-1">
                     <div className="px-3 py-2 text-xs font-bold text-white/40 uppercase tracking-widest">Templates</div>
                     {SUGGESTIONS.map((s) => (
                        <button
                           key={s.id}
                           onClick={() => handleSuggestionClick(s.prompt)}
                           className="w-full text-left px-3 py-3 rounded-xl hover:bg-white/10 transition-colors flex items-center gap-3 group"
                        >
                           <div className={`p-2 rounded-lg bg-white/5 group-hover:bg-white/10 ${s.color}`}>
                              {s.icon}
                           </div>
                           <span className="text-sm text-white/80 group-hover:text-white font-medium">{s.label}</span>
                        </button>
                     ))}
                  </div>
               </div>
            )}

            {/* Image Preview Area */}
            {attachedImage && (
               <div className="px-6 pt-4 pb-2">
                 <div className="relative inline-block">
                    <img src={attachedImage} alt="Attachment" className="h-16 w-16 object-cover rounded-xl border border-white/20" />
                    <button 
                      onClick={clearAttachment}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600 transition-colors"
                    >
                      <X size={12} />
                    </button>
                 </div>
               </div>
            )}

            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything..."
              className={`w-full bg-transparent text-white placeholder-blue-200/40 px-6 py-3 outline-none resize-none no-scrollbar text-lg font-light transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${hasContent ? 'h-[100px]' : 'h-[60px]'}`}
            />
            
            <div className="flex items-center justify-between px-2 pb-1">
              {/* Left Actions */}
              <div className="flex items-center gap-2">
                 <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    hidden 
                    accept="image/*" 
                 />
                 
                 <button 
                    ref={templatesButtonRef}
                    onClick={() => setShowSuggestions(!showSuggestions)}
                    className={`p-2 rounded-full transition-colors ${showSuggestions ? 'text-pantane-pink bg-pantane-pink/10' : 'text-blue-200/60 hover:text-white hover:bg-white/10'}`}
                    title="Choose Template"
                 >
                    <LayoutTemplate size={20} />
                 </button>

                 <button 
                    onClick={handlePaperclipClick}
                    className={`p-2 rounded-full transition-colors ${attachedImage ? 'text-pantane-pink bg-pantane-pink/10' : 'text-blue-200/60 hover:text-white hover:bg-white/10'}`}
                    title="Attach Image"
                 >
                    <Paperclip size={20} />
                 </button>
                 
                 <div className="h-6 w-[1px] bg-white/10 mx-1"></div>

                 {/* Search Toggle Group */}
                 <div className="flex items-center p-1 bg-white/5 rounded-full border border-white/10 backdrop-blur-md">
                   <button 
                      onClick={() => toggleSearchMode('deep')}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs transition-all duration-300 ${
                         searchMode === 'deep' 
                         ? 'bg-blue-500/80 text-white shadow-[0_0_15px_rgba(59,130,246,0.5)] border border-blue-400/30' 
                         : 'text-blue-200/40 hover:text-white'
                      }`}
                      title="Enables deep thinking and internet search"
                   >
                      <BrainCircuit size={12} />
                      Deep Search
                   </button>
                   <button 
                      onClick={() => toggleSearchMode('standard')}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs transition-all duration-300 ${
                         searchMode === 'standard' 
                         ? 'bg-white/20 text-white border border-white/20' 
                         : 'text-blue-200/40 hover:text-white'
                      }`}
                      title="Enables standard internet search"
                   >
                      <Search size={12} />
                      Search
                   </button>
                 </div>
              </div>

              {/* Right Actions */}
              <div className="flex items-center gap-2">
                 <button 
                    onClick={toggleListening}
                    className={`p-2 rounded-full transition-all duration-300 ${
                        isListening 
                        ? 'bg-red-500/20 text-red-400 animate-pulse ring-1 ring-red-500' 
                        : 'text-blue-200/60 hover:text-white hover:bg-white/10'
                    }`}
                 >
                    <Mic size={20} />
                 </button>
                 <button 
                    onClick={handleSend}
                    disabled={(!input.trim() && !attachedImage)}
                    className={`p-3 rounded-full transition-all duration-300 ${
                        input.trim() || attachedImage
                        ? 'bg-pantane-pink text-white shadow-lg hover:scale-110 shadow-pantane-pink/40' 
                        : 'bg-white/5 text-white/20'
                    }`}
                 >
                   {(input.trim() || attachedImage) ? <ArrowUp size={20} strokeWidth={3} /> : <ArrowUp size={20} />}
                 </button>
              </div>
            </div>
          </div>
          
          {/* Footer Text */}
          {isEmpty && (
            <div className={`text-center mt-12 text-blue-200/30 text-xs tracking-widest uppercase transition-opacity duration-300 ${hasContent ? 'opacity-0' : 'opacity-100'}`}>
              Limitless AI
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default ChatInterface;