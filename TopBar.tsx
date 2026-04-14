import { Bell, Search, User as UserIcon } from 'lucide-react';
import { User } from '../types';

interface TopBarProps {
  user: User;
}

export default function TopBar({ user }: TopBarProps) {
  return (
    <header className="h-20 bg-surface-container-lowest border-b border-surface-container-high px-8 flex items-center justify-between sticky top-0 z-40">
      <div className="flex-1 max-w-xl">
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant group-focus-within:text-primary transition-colors" size={18} />
          <input 
            type="text" 
            placeholder="Pesquisar no sistema..." 
            className="w-full bg-surface-container-low border border-surface-container-high rounded-xl py-2.5 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-6">
        <button className="relative p-2 text-on-surface-variant hover:bg-surface-container-high rounded-xl transition-all">
          <Bell size={22} />
          <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full border-2 border-surface-container-lowest"></span>
        </button>

        <div className="h-8 w-[1px] bg-surface-container-high"></div>

        <div className="flex items-center gap-3 pl-2">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-black text-on-surface uppercase tracking-tighter leading-none mb-1">{user.displayName || 'Usuário'}</p>
            <p className="text-[10px] text-primary font-bold uppercase tracking-widest leading-none">{user.role || 'Cliente'}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20 shadow-sm overflow-hidden">
            {user.photoURL ? (
              <img src={user.photoURL} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <UserIcon size={20} />
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
