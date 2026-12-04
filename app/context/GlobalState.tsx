'use client'; // for Next.js App Router client components

import { createContext, useCallback, useContext, useMemo, useState, ReactNode, useEffect } from 'react';
import { ChatMessage } from '../interface';
import { useLocalStorageValue } from '@/app/hooks/useLocalStorageValue';

// Define the global state type
interface GlobalStateContextType {
  chatMessages: ChatMessage[];
  setChatMessages: (messages: ChatMessage[] | ((prev: ChatMessage[]) => ChatMessage[])) => void;
  addChatMessage: (message: ChatMessage) => void;
  clearChatMessages: () => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

// Create context with proper typing
export const GlobalStateContext = createContext<GlobalStateContextType | undefined>(undefined);

// Provider component
export const GlobalStateProvider = ({ children }: { children: ReactNode }) => {
  const savedMessages = useLocalStorageValue('chatMessages');
  const initialMessages = useMemo<ChatMessage[]>(() => {
    if (!savedMessages) return [];
    try {
      const messages = JSON.parse(savedMessages);
      return Array.isArray(messages) ? messages : [];
    } catch (error) {
      console.error('Error loading chat messages from localStorage:', error);
      return [];
    }
  }, [savedMessages]);
  const [updatedMessages, setUpdatedMessages] = useState<ChatMessage[] | null>(null);
  const chatMessages = updatedMessages ?? initialMessages;
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const setChatMessages = useCallback<GlobalStateContextType['setChatMessages']>((messages) => {
    setUpdatedMessages(previous =>
      typeof messages === 'function' ? messages(previous ?? initialMessages) : messages
    );
  }, [initialMessages]);

  // Add a new message to the chat
  const addChatMessage = (message: ChatMessage) => {
    setChatMessages(prev => [...prev, message]);
  };

  // Clear all chat messages
  const clearChatMessages = () => {
    setChatMessages([]);
  };

  useEffect(() => {
    if (updatedMessages === null) return;
    try {
      if (updatedMessages.length > 0) {
        localStorage.setItem('chatMessages', JSON.stringify(updatedMessages));
      } else {
        localStorage.removeItem('chatMessages');
      }
    } catch (error) {
      console.error('Error saving chat messages to localStorage:', error);
    }
  }, [updatedMessages]);

  const value: GlobalStateContextType = {
    chatMessages,
    setChatMessages,
    addChatMessage,
    clearChatMessages,
    isLoading,
    setIsLoading,
  };

  return (
    <GlobalStateContext.Provider value={value}>
      {children}
    </GlobalStateContext.Provider>
  );
};

// Custom hook with proper return type and error handling
export const useGlobalState = (): GlobalStateContextType => {
  const context = useContext(GlobalStateContext);
  if (!context) {
    throw new Error('useGlobalState must be used within a GlobalStateProvider');
  }
  return context;
};
