/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sidebar } from './components/Sidebar';
import { ChatInterface } from './components/ChatInterface';
import { MessageInput } from './components/MessageInput';
import { Login } from './components/Login';
import { useAuth } from './context/AuthContext';
import { Toaster } from './components/ui/sonner';
import { TooltipProvider } from './components/ui/tooltip';

export default function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#020617]">
        <div className="w-12 h-12 rounded-xl border-2 border-blue-500/20 border-t-blue-500 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-[#020617] min-h-screen">
        <Login />
        <Toaster position="top-right" theme="dark" />
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="flex h-screen bg-[#020617] text-slate-200 overflow-hidden font-sans selection:bg-blue-500/30 selection:text-white">
        <Sidebar />
        <main className="flex-1 flex flex-col relative overflow-hidden h-full">
          {/* Background Gradient */}
          <div className="absolute inset-0 bg-[#020617] -z-10" />
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[120px] -z-10 translate-x-1/4 -translate-y-1/4" />
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-[120px] -z-10 -translate-x-1/4 translate-y-1/4" />

          <ChatInterface />
          <MessageInput />
        </main>
        <Toaster position="top-right" theme="dark" />
      </div>
    </TooltipProvider>
  );
}
