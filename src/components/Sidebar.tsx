import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useChatStore } from '../store/chatStore';
import { useChatManager } from '../hooks/useChatManager';
import { 
  Plus, 
  MessageSquare, 
  Trash2, 
  Edit3, 
  Search,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Button } from './ui/button';
import { ScrollArea } from './ui/scroll-area';
import { Input } from './ui/input';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { cn } from '../lib/utils';
import { formatDistanceToNow } from 'date-fns';

export const Sidebar = () => {
  const { user, logout } = useAuth();
  const { sessions, activeSessionId, setActiveSessionId } = useChatStore();
  const { createNewSession, deleteChatSession, renameChatSession } = useChatManager();
  const [isCollapsed, setIsCollapsed] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');

  const filteredSessions = sessions.filter(s => 
    s.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className={cn(
      "relative h-full glass-dark flex flex-col transition-all duration-300 border-r border-white/10",
      isCollapsed ? "w-16" : "w-72"
    )}>
      {/* Toggle Button */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute -right-3 top-1/2 -translate-y-1/2 z-50 rounded-full h-6 w-6 bg-background border border-white/10"
        onClick={() => setIsCollapsed(!isCollapsed)}
      >
        {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </Button>

      {/* Header */}
      <div className={cn("p-4 flex items-center gap-3", isCollapsed && "justify-center")}>
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center neon-blue">
          <span className="text-white font-bold text-lg">N</span>
        </div>
        {!isCollapsed && (
          <span className="font-display font-bold text-xl tracking-tight text-white">Nova</span>
        )}
      </div>

      {/* New Chat Button */}
      <div className="px-3 pb-4">
        <Button 
          onClick={() => createNewSession()}
          className="w-full justify-start gap-2 bg-white/5 hover:bg-white/10 border border-white/10 transition-all rounded-xl h-11"
        >
          <Plus size={18} />
          {!isCollapsed && <span>New Chat</span>}
        </Button>
      </div>

      {/* Search */}
      {!isCollapsed && (
        <div className="px-3 pb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={14} />
            <Input 
              placeholder="Search conversations..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9 bg-white/5 border-white/5 focus-visible:ring-blue-500/50"
            />
          </div>
        </div>
      )}

      {/* Sessions List */}
      <ScrollArea className="flex-1 px-3">
        <div className="space-y-1">
          {filteredSessions.map((session) => (
            <div
              key={session.id}
              onClick={() => setActiveSessionId(session.id)}
              className={cn(
                "group relative flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-200",
                activeSessionId === session.id 
                  ? "bg-white/10 text-white border border-white/10" 
                  : "text-muted-foreground hover:bg-white/5 hover:text-white"
              )}
            >
              <MessageSquare size={16} className={cn(
                "shrink-0",
                activeSessionId === session.id ? "text-blue-400" : ""
              )} />
              {!isCollapsed && (
                <div className="flex-1 min-w-0 overflow-hidden">
                  <p className="text-sm font-medium truncate leading-none mb-1">
                    {session.title}
                  </p>
                  <p className="text-[10px] opacity-40 uppercase tracking-tighter">
                    {formatDistanceToNow(session.updatedAt || session.createdAt)} ago
                  </p>
                </div>
              )}

              {/* Session Actions */}
              {!isCollapsed && activeSessionId === session.id && (
                <div className="flex gap-1">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => {
                      e.stopPropagation();
                      const newTitle = prompt("Rename chat:", session.title);
                      if (newTitle) renameChatSession(session.id, newTitle);
                    }}
                  >
                    <Edit3 size={12} />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-400"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm("Delete this chat?")) deleteChatSession(session.id);
                    }}
                  >
                    <Trash2 size={12} />
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      </ScrollArea>

      {/* Footer / Profile */}
      <div className="p-4 mt-auto border-t border-white/5">
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button variant="ghost" className={cn(
              "w-full h-12 flex items-center gap-3 p-1 rounded-xl hover:bg-white/5",
              isCollapsed && "justify-center"
            )}>
              <Avatar className="w-8 h-8 rounded-lg">
                <AvatarImage src={user?.photoURL || ''} />
                <AvatarFallback className="bg-blue-600/20 text-blue-400 text-xs">
                  {user?.displayName?.charAt(0) || 'U'}
                </AvatarFallback>
              </Avatar>
              {!isCollapsed && (
                <div className="flex-1 text-left min-w-0">
                  <p className="text-sm font-medium text-white truncate">{user?.displayName}</p>
                  <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                </div>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 glass border-white/10 text-white">
            <DropdownMenuItem className="gap-2 cursor-pointer focus:bg-white/10">
              <Settings size={16} /> Settings
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={() => logout()}
              className="gap-2 cursor-pointer focus:bg-red-500/10 text-red-400 focus:text-red-400"
            >
              <LogOut size={16} /> Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
};
