import React from 'react';
import { Send, Image as ImageIcon, Paperclip, Mic, StopCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { useChatManager } from '../hooks/useChatManager';
import { useChatStore } from '../store/chatStore';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export const MessageInput = () => {
  const [input, setInput] = React.useState('');
  const { sendMessage, stopGenerating } = useChatManager();
  const { isLoading } = useChatStore();
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;
    
    const message = input.trim();
    setInput('');
    sendMessage(message);

    // Reset height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 200)}px`;
  };

  return (
    <div className="p-4 md:p-6 bg-gradient-to-t from-background to-transparent pt-10">
      <div className="max-w-4xl mx-auto">
        <form 
          onSubmit={handleSubmit}
          className={cn(
            "relative glass-dark rounded-3xl p-2 transition-all duration-300",
            "focus-within:border-blue-500/30 focus-within:neon-blue border border-white/10"
          )}
        >
          <div className="flex flex-col gap-2">
            <div className="flex items-end gap-2 pr-2">
              <Textarea
                ref={textareaRef}
                tabIndex={0}
                rows={1}
                value={input}
                onKeyDown={handleKeyDown}
                onChange={handleInput}
                placeholder="Message Nova AI..."
                className="min-h-[44px] w-full resize-none bg-transparent border-0 focus-visible:ring-0 py-3 pl-4 text-slate-200 placeholder:text-muted-foreground"
              />
              <div className="flex items-center gap-1 pb-1">
                <AnimatePresence>
                  {input && (
                    <motion.div
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                    >
                      <Button
                        type="submit"
                        size="icon"
                        disabled={!input.trim() || isLoading}
                        className="rounded-2xl bg-blue-600 hover:bg-blue-500 text-white neon-blue shrink-0 h-10 w-10"
                      >
                        <Send size={18} />
                      </Button>
                    </motion.div>
                  )}
                </AnimatePresence>
                {!input && (
                   <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="rounded-2xl text-muted-foreground hover:text-white shrink-0 h-10 w-10"
                  >
                    <Mic size={18} />
                  </Button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1 pl-2 pb-1">
              <Button type="button" variant="ghost" size="sm" className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-white rounded-lg">
                <Paperclip size={14} /> Attach
              </Button>
              <Button type="button" variant="ghost" size="sm" className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-white rounded-lg">
                <ImageIcon size={14} /> Image
              </Button>
              <div className="ml-auto pr-2">
                <p className="text-[10px] text-muted-foreground">Nova AI Model | context v1.0</p>
              </div>
            </div>
          </div>
          
          {isLoading && (
             <div className="absolute -top-12 left-1/2 -translate-x-1/2">
                <Button 
                   type="button"
                   variant="outline" 
                   size="sm" 
                   onClick={() => stopGenerating()}
                   className="rounded-full bg-background/50 backdrop-blur border-white/10 text-white gap-2"
                >
                   <StopCircle size={14} className="text-red-400" /> Stop Generating
                </Button>
             </div>
          )}
        </form>
        <p className="text-center text-[10px] text-muted-foreground/50 mt-3 uppercase tracking-widest font-medium">
          Nova can make mistakes. Consider checking important information.
        </p>
      </div>
    </div>
  );
};
