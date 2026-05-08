import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui/button';
import { motion } from 'motion/react';
import { LogIn, Sparkles, MessageCircle, ShieldCheck, Zap } from 'lucide-react';

export const Login = () => {
  const { login } = useAuth();

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-[120px] animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-[120px] animate-pulse delay-1000" />
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full glass p-8 rounded-[32px] text-center relative z-10"
      >
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mx-auto mb-6 neon-blue">
          <Sparkles className="text-white" size={32} />
        </div>
        
        <h1 className="text-4xl font-display font-bold text-white mb-2 tracking-tight">Saintek AI</h1>
        <p className="text-muted-foreground mb-8">Access the future of conversational intelligence with our premium AI assistant.</p>
        
        <div className="space-y-4 mb-10 text-left">
           <FeatureItem icon={<Zap size={16} className="text-yellow-400" />} text="Lightning fast streaming responses" />
           <FeatureItem icon={<MessageCircle size={16} className="text-blue-400" />} text="Smart context-aware chat history" />
           <FeatureItem icon={<ShieldCheck size={16} className="text-green-400" />} text="Secure premium SaaS infrastructure" />
        </div>

        <Button 
          onClick={() => login()}
          className="w-full h-14 bg-white text-black hover:bg-slate-200 font-bold text-lg rounded-2xl gap-3 transition-transform active:scale-95"
        >
          <LogIn size={20} />
          Sign in with Google
        </Button>
        
        <p className="mt-6 text-[10px] text-muted-foreground uppercase tracking-widest font-bold">
          Powered by Sisfo2k23
        </p>
      </motion.div>
    </div>
  );
};

const FeatureItem = ({ icon, text }: { icon: React.ReactNode; text: string }) => (
  <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
    {icon}
    <span className="text-sm text-slate-300 font-medium">{text}</span>
  </div>
);
