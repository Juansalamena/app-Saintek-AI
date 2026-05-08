import { useEffect } from 'react';
import { collection, query, where, orderBy, onSnapshot, addDoc, updateDoc, doc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { useChatStore, Message, ChatSession } from '../store/chatStore';
import { geminiService } from '../services/geminiService';

export const useChatManager = () => {
  const { user } = useAuth();
  const { 
    setSessions, 
    setMessages, 
    addMessage, 
    updateMessage, 
    setLoading, 
    setStopping,
    setStreamingContent,
    activeSessionId,
    setActiveSessionId
  } = useChatStore();

  // Fetch sessions
  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'chats'),
      where('userId', '==', user.uid),
      orderBy('updatedAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const sessions = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as ChatSession[];
      setSessions(sessions);
    });

    return () => unsubscribe();
  }, [user]);

  // Fetch messages for active session
  useEffect(() => {
    if (!activeSessionId) return;

    const q = query(
      collection(db, 'chats', activeSessionId, 'messages'),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const messages = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Message[];
      setMessages(activeSessionId, messages);
    });

    return () => unsubscribe();
  }, [activeSessionId]);

  const createNewSession = async (initialMessage?: string) => {
    if (!user) return null;

    const title = initialMessage ? await geminiService.generateTitle(initialMessage) : 'New Chat';
    
    const docRef = await addDoc(collection(db, 'chats'), {
      userId: user.uid,
      title,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    setActiveSessionId(docRef.id);
    return docRef.id;
  };

  const sendMessage = async (content: string, attachments?: any[]) => {
    if (!user) return;
    
    let sessionId = activeSessionId;
    if (!sessionId) {
      sessionId = await createNewSession(content);
    }
    if (!sessionId) return;

    // Add user message
    const userMsg: Omit<Message, 'id'> = {
      role: 'user',
      content,
      createdAt: Date.now(),
      attachments
    };
    
    await addDoc(collection(db, 'chats', sessionId, 'messages'), {
      ...userMsg,
      createdAt: serverTimestamp()
    });

    // Update session timestamp
    await updateDoc(doc(db, 'chats', sessionId), {
      updatedAt: serverTimestamp()
    });

    // AI Response
    setLoading(true);
    setStopping(false);
    setStreamingContent("");
    
    const messages = useChatStore.getState().messages[sessionId] || [];
    const history = messages.map(m => ({
      role: m.role,
      parts: [{ text: m.content }]
    }));

    let fullResponse = "";
    try {
      const stream = geminiService.streamChat(history, content);
      
      for await (const chunk of stream) {
        if (useChatStore.getState().isStopping) break;
        fullResponse += chunk;
        setStreamingContent(fullResponse);
      }

      // Finalize message in FireStore
      if (fullResponse) {
        await addDoc(collection(db, 'chats', sessionId, 'messages'), {
          role: 'model',
          content: fullResponse,
          createdAt: serverTimestamp()
        });
      }

      // If the title is still "New Chat", rename it
      const currentSession = useChatStore.getState().sessions.find(s => s.id === sessionId);
      if (currentSession?.title === 'New Chat') {
        const newTitle = await geminiService.generateTitle(content);
        await updateDoc(doc(db, 'chats', sessionId), { title: newTitle });
      }

    } catch (error) {
      console.error("Chat Error:", error);
    } finally {
      setLoading(false);
      setStopping(false);
      setStreamingContent("");
    }
  };

  const deleteChatSession = async (sessionId: string) => {
    await deleteDoc(doc(db, 'chats', sessionId));
  };

  const renameChatSession = async (sessionId: string, title: string) => {
    await updateDoc(doc(db, 'chats', sessionId), { title });
  };

  const stopGenerating = () => {
    setStopping(true);
  };

  return { sendMessage, createNewSession, deleteChatSession, renameChatSession, stopGenerating };
};
