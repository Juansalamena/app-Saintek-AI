import React, { useEffect } from 'react';
import { useChatStore, Message } from '../store/chatStore';
import { useAuth } from '../context/AuthContext';
import { useChatManager } from '../hooks/useChatManager';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import 'highlight.js/styles/github-dark.css';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Button } from './ui/button';
import { Copy, RotateCcw, StopCircle, ThumbsUp, ThumbsDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { ScrollArea } from './ui/scroll-area';
import { Skeleton } from './ui/skeleton';

export const ChatInterface = () => {
  const { user } = useAuth();
  const { activeSessionId, messages, isLoading, streamingContent } = useChatStore();
  const scrollRef = React.useRef<HTMLDivElement>(null);
  
  const currentMessages = activeSessionId ? messages[activeSessionId] || [] : [];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [currentMessages, streamingContent]);

  return (
    <div className="relative flex-1 flex flex-col h-full bg-transparent overflow-hidden">
      {!activeSessionId && currentMessages.length === 0 ? (
        <EmptyState />
      ) : (
        <ScrollArea className="flex-1" ref={scrollRef}>
          <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
            {currentMessages.map((msg) => (
              <ChatMessageItem key={msg.id} message={msg} />
            ))}
            
            {/* Streaming Content */}
            {isLoading && streamingContent && (
              <ChatMessageItem 
                message={{
                  id: 'streaming',
                  role: 'model',
                  content: streamingContent,
                  createdAt: Date.now()
                }} 
              />
            )}

            {isLoading && !streamingContent && (
              <div className="flex gap-4 items-start animate-pulse">
                <Avatar className="w-8 h-8 rounded-lg mt-1 border border-blue-500/20">
                  <div className="w-full h-full bg-blue-500/20 flex items-center justify-center">
                    <span className="text-blue-400 font-bold text-[10px]">N</span>
                  </div>
                </Avatar>
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-[250px] bg-white/5" />
                  <Skeleton className="h-4 w-[200px] bg-white/5" />
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      )}
    </div>
  );
};

const ChatMessageItem = ({ message }: { message: Message }) => {
  const { user } = useAuth();
  const isAI = message.role === 'model';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "flex gap-4 items-start w-full",
        isAI ? "" : "flex-row-reverse"
      )}
    >
      <Avatar className={cn(
        "w-9 h-9 rounded-xl shrink-0 mt-1",
        isAI ? "border border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.1)]" : "border border-white/10"
      )}>
        {isAI ? (
          <div className="w-full h-full bg-gradient-to-br from-blue-600/20 to-purple-600/20 flex items-center justify-center">
            <span className="text-blue-400 font-bold text-xs">N</span>
          </div>
        ) : (
          <>
            <AvatarImage src={user?.photoURL || ''} />
            <AvatarFallback className="bg-white/5 text-muted-foreground text-xs">U</AvatarFallback>
          </>
        )}
      </Avatar>

      <div className={cn(
        "flex flex-col gap-2 max-w-[85%]",
        isAI ? "items-start" : "items-end"
      )}>
        <div className={cn(
          "px-4 py-3 rounded-2xl text-sm leading-relaxed",
          isAI 
            ? "glass-dark text-slate-200 border-l-2 border-l-blue-500/30" 
            : "bg-blue-600/90 text-white neon-blue"
        )}>
          <div className="markdown-body prose prose-invert overflow-x-auto">
            <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
              {message.content}
            </ReactMarkdown>
          </div>
        </div>

        {isAI && message.id !== 'streaming' && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-white" onClick={() => navigator.clipboard.writeText(message.content)}>
              <Copy size={12} />
            </Button>
            <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-white">
              <RotateCcw size={12} />
            </Button>
            <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-white">
              <ThumbsUp size={12} />
            </Button>
          </div>
        )}
      </div>
    </motion.div>
  );
};

const EmptyState = () => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-600/20 flex items-center justify-center mb-6 neon-blue border border-white/10"
      >
        <span className="text-blue-400 font-bold text-3xl">N</span>
      </motion.div>
      <h2 className="text-3xl font-display font-bold text-white mb-3 tracking-tight">How can I help you today?</h2>
      <p className="text-muted-foreground max-w-lg mb-8 leading-relaxed">
        Experience the future of conversation with Nova. I can help with coding, writing, research, or just a friendly chat.
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl w-full">
        <SuggestCard title="Code Assistant" desc="Debug or write complex functions in any language." />
        <SuggestCard title="Creative Writing" desc="Draft articles, stories or email with premium style." />
        <SuggestCard title="Data Analysis" desc="Extract insights from your files and data sets." />
      </div>
    </div>
  );
};

const SuggestCard = ({ title, desc }: { title: string; desc: string }) => (
  <button className="text-left p-4 rounded-2xl glass-dark hover:bg-white/5 border border-white/5 hover:border-blue-500/30 transition-all duration-300 group">
    <h3 className="text-white font-medium mb-1 group-hover:text-blue-400 transition-colors">{title}</h3>
    <p className="text-xs text-muted-foreground">{desc}</p>
  </button>
);
