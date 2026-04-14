import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  PlusCircle, 
  ClipboardList, 
  History, 
  Wrench, 
  User, 
  LogOut,
  ChevronRight,
  Headset
} from 'lucide-react';
import { User as UserType, Cliente } from '../../types';
import { databaseService } from '../../services/databaseService';
import { PortalView } from './CustomerPortal';
import { motion, AnimatePresence } from 'framer-motion';

interface CustomerSidebarProps {
  currentView: PortalView;
  onViewChange: (view: PortalView) => void;
  user: UserType;
  clienteData?: Cliente;
}

export default function CustomerSidebar({ currentView, onViewChange, user, clienteData }: CustomerSidebarProps) {
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Início', icon: LayoutDashboard },
    { id: 'novo-chamado', label: 'Abrir Chamado', icon: PlusCircle },
    { id: 'meus-chamados', label: 'Meus Chamados', icon: ClipboardList },
    { id: 'historico', label: 'Histórico', icon: History },
    { id: 'equipamentos', label: 'Equipamentos', icon: Wrench },
    { id: 'perfil', label: 'Perfil', icon: User },
  ];

  const handleLogout = async () => {
    try {
      await databaseService.signOut();
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <aside className="h-screen w-64 fixed left-0 top-0 border-r border-surface-container-high bg-surface-container-low flex flex-col py-8 gap-4 z-50">
      <div className="px-6 mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-2xl bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/20">
            <Headset size={24} />
          </div>
          <div>
            <h1 className="text-sm font-black uppercase tracking-tight text-on-surface">Portal do Cliente</h1>
            <p className="text-[10px] tracking-widest uppercase font-bold text-primary">Mundo Tech</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 flex flex-col gap-1 px-3">
        {menuItems.map((item) => {
          const isSelected = currentView === item.id || (currentView === 'detalhe-chamado' && item.id === 'meus-chamados');
          
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id as PortalView)}
              className={`flex items-center justify-between px-4 py-3.5 transition-all duration-200 group rounded-2xl ${
                isSelected
                  ? 'bg-primary text-white shadow-lg shadow-primary/20'
                  : 'text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              <div className="flex items-center gap-3">
                <item.icon size={20} className={isSelected ? 'text-white' : 'text-primary'} />
                <span className="text-xs tracking-wide uppercase font-black">{item.label}</span>
              </div>
              {isSelected && <ChevronRight size={16} />}
            </button>
          );
        })}

        <div className="mt-auto border-t border-surface-container-high pt-6 space-y-2">
          <button
            onClick={() => setShowLogoutConfirm(true)}
            className="w-full flex items-center gap-3 px-4 py-3.5 transition-all duration-200 text-error hover:bg-error/10 rounded-2xl"
          >
            <LogOut size={20} />
            <span className="text-xs tracking-wide uppercase font-black">Sair</span>
          </button>
        </div>
      </nav>

      <div className="px-6 mt-4">
        <div className="flex items-center gap-3 p-4 rounded-3xl bg-surface-container-lowest shadow-sm border border-surface-container-high">
          <div className="w-10 h-10 rounded-2xl bg-surface-container-highest overflow-hidden flex items-center justify-center text-primary font-bold border border-surface-container-high shrink-0">
            {clienteData?.nomeFantasia?.charAt(0) || user.displayName?.charAt(0) || 'C'}
          </div>
          <div className="overflow-hidden">
            <p className="text-[10px] font-black text-primary truncate uppercase tracking-tighter">
              {clienteData?.nomeFantasia || 'Cliente'}
            </p>
            <p className="text-[9px] text-on-surface-variant truncate font-medium">{user.email}</p>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showLogoutConfirm && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLogoutConfirm(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm bg-surface-container-low p-8 rounded-[32px] shadow-2xl z-[110] text-center"
            >
              <div className="w-16 h-16 bg-error/10 text-error rounded-3xl flex items-center justify-center mx-auto mb-6">
                <LogOut size={32} />
              </div>
              <h3 className="text-xl font-black uppercase tracking-tight text-on-surface mb-2">Sair do Portal?</h3>
              <p className="text-sm text-on-surface-variant mb-8 font-medium">Deseja realmente encerrar sua sessão no portal?</p>
              <div className="flex flex-col gap-2">
                <button
                  onClick={handleLogout}
                  className="w-full py-3 bg-error text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-error/90 transition-all shadow-lg shadow-error/20"
                >
                  Sair Agora
                </button>
                <button
                  onClick={() => setShowLogoutConfirm(false)}
                  className="w-full py-3 bg-surface-container-high text-on-surface rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-surface-container-highest transition-all"
                >
                  Cancelar
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </aside>
  );
}
