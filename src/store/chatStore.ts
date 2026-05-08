import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  createdAt: number;
  attachments?: { name: string; url: string; type: string }[];
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
}

interface ChatState {
  sessions: ChatSession[];
  activeSessionId: string | null;
  messages: Record<string, Message[]>;
  isLoading: boolean;
  isStopping: boolean;
  streamingContent: string;
  
  setSessions: (sessions: ChatSession[]) => void;
  setActiveSessionId: (id: string | null) => void;
  setMessages: (sessionId: string, messages: Message[]) => void;
  addMessage: (sessionId: string, message: Message) => void;
  updateMessage: (sessionId: string, messageId: string, content: string) => void;
  setLoading: (loading: boolean) => void;
  setStopping: (stopping: boolean) => void;
  setStreamingContent: (content: string) => void;
  deleteSession: (sessionId: string) => void;
  renameSession: (sessionId: string, title: string) => void;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set) => ({
      sessions: [],
      activeSessionId: null,
      messages: {},
      isLoading: false,
      isStopping: false,
      streamingContent: '',

      setSessions: (sessions) => set({ sessions }),
      setActiveSessionId: (id) => set({ activeSessionId: id }),
      setMessages: (sessionId, messages) => 
        set((state) => ({ 
          messages: { ...state.messages, [sessionId]: messages } 
        })),
      addMessage: (sessionId, message) =>
        set((state) => ({
          messages: {
            ...state.messages,
            [sessionId]: [...(state.messages[sessionId] || []), message]
          }
        })),
      updateMessage: (sessionId, messageId, content) =>
        set((state) => ({
          messages: {
            ...state.messages,
            [sessionId]: (state.messages[sessionId] || []).map((m) =>
              m.id === messageId ? { ...m, content } : m
            )
          }
        })),
      setLoading: (loading) => set({ isLoading: loading }),
      setStopping: (stopping) => set({ isStopping: stopping }),
      setStreamingContent: (content) => set({ streamingContent: content }),
      deleteSession: (sessionId) =>
        set((state) => ({
          sessions: state.sessions.filter((s) => s.id !== sessionId),
          activeSessionId: state.activeSessionId === sessionId ? null : state.activeSessionId,
          messages: { ...state.messages, [sessionId]: [] }
        })),
      renameSession: (sessionId, title) =>
        set((state) => ({
          sessions: state.sessions.map((s) => s.id === sessionId ? { ...s, title } : s)
        })),
    }),
    {
      name: 'nova-chat-storage',
      partialize: (state) => ({ sessions: state.sessions }),
    }
  )
);
