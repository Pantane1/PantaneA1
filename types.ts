export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  images?: string[];
  timestamp: number;
  isDeepSearch?: boolean;
}

export type ViewState = 'login' | 'chat';

export interface User {
  username: string;
}