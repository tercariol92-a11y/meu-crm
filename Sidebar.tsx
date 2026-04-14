import { 
  LayoutDashboard, 
  Users, 
  Filter, 
  Headset, 
  Calendar, 
  Wrench, 
  Construction, 
  BarChart3, 
  Settings,
  LogOut,
  ChevronDown,
  ChevronRight,
  Target,
  UserCheck,
  FileText,
  CalendarDays,
  Sparkles,
  UserPlus,
  Building2,
  Package,
  MessageSquare
} from 'lucide-react';
import { ViewType, User } from '../types';
import { databaseService } from '../services/databaseService';
import { useState } from 'react';
import ConfirmationModal from './ConfirmationModal';
import { useCompanyConfig } from '../hooks/useCompanyConfig';

interface SidebarProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
  user: User;
}

export default function Sidebar({ currentView, onViewChange, user }: SidebarProps) {
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [expandedSections, setExpandedSections] = useState<string[]>([]);
  const { companyConfig } = useCompanyConfig();

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => 
      prev.includes(sectionId) 
        ? prev.filter(id => id !== sectionId) 
        : [...prev, sectionId]
    );
  };

  const handleLogout = async () => {
    try {
      await databaseService.signOut();
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'atendimento', label: 'Atendimento', icon: MessageSquare },
    { id: 'assistencia-tecnica', label: 'Assistência Técnica', icon: Wrench },
    { id: 'gemini-assistant', label: 'Assistente IA', icon: Sparkles },
    { 
      id: 'cadastro', 
      label: 'Cadastro', 
      icon: UserPlus,
      subItems: [
        { id: 'comercial-configuracao-empresa', label: 'Dados da Empresa', icon: Building2 },
        { id: 'comercial-clientes', label: 'Clientes', icon: UserCheck },
        { id: 'comercial-produtos', label: 'Produtos', icon: Package },
        { id: 'comercial-funcionarios', label: 'Usuários', icon: Users },
      ]
    },
    { 
      id: 'comercial', 
      label: 'Comercial', 
      icon: Target,
      subItems: [
        { id: 'comercial-leads', label: 'Leads', icon: Target },
        { id: 'comercial-orcamentos', label: 'Orçamentos', icon: FileText },
        { id: 'comercial-pipeline', label: 'Pipeline de Vendas', icon: Filter },
        { id: 'comercial-motivos-perda', label: 'Motivos de Perda', icon: Filter },
        { id: 'comercial-acoes', label: 'Ações Comerciais', icon: Sparkles },
        { id: 'comercial-agenda', label: 'Agenda Comercial', icon: CalendarDays },
        { id: 'comercial-dashboard', label: 'Dashboard Comercial', icon: BarChart3 },
      ]
    },
    { 
      id: 'suporte', 
      label: 'Suporte', 
      icon: Headset,
      subItems: [
        { id: 'suporte-dashboard', label: 'Dashboard Suporte', icon: BarChart3 },
        { id: 'chamados', label: 'Chamados', icon: Headset },
        { id: 'tecnicos', label: 'Técnicos', icon: Wrench },
        { id: 'unidades', label: 'Unidades', icon: Building2 },
      ]
    },
  ];

  return (
    <aside className="h-screen w-64 fixed left-0 top-0 border-r border-surface-container-high bg-surface-container-low flex flex-col py-6 gap-2 z-50">
      <div className="px-6 mb-8">
        <div className="flex items-center gap-2 mb-1">
          <img 
            src={companyConfig?.logoUrl || "https://www.mundotechequipamentos.com.br/wp-content/uploads/2022/08/pic-logomarca-mundo-tech-neutra-preta-v1.png"} 
            alt="Logo" 
            className="h-8 w-auto object-contain"
            referrerPolicy="no-referrer"
          />
        </div>
        <p className="text-[10px] tracking-[0.2em] uppercase font-semibold text-on-secondary-container">{companyConfig?.nome || 'MUNDO TECH'}</p>
      </div>

      <nav className="flex-1 flex flex-col gap-1 px-3 overflow-y-auto">
        {menuItems.map((item) => {
          if (item.subItems) {
            const isExpanded = expandedSections.includes(item.id) || 
                              currentView.startsWith(item.id + '-') || 
                              (item.id === 'cadastro' && (currentView === 'comercial-clientes' || currentView === 'comercial-produtos' || currentView === 'comercial-funcionarios' || currentView === 'comercial-configuracao-empresa')) ||
                              (item.id === 'suporte' && (currentView === 'suporte-dashboard' || currentView === 'chamados' || currentView === 'tecnicos' || currentView === 'unidades'));
            
            return (
              <div key={item.id} className="flex flex-col gap-1">
                <button
                  onClick={() => toggleSection(item.id)}
                  className={`flex items-center justify-between w-full px-3 py-2.5 transition-all duration-200 group rounded-lg ${
                    isExpanded
                      ? 'bg-primary/5 text-primary'
                      : 'text-on-surface-variant hover:bg-surface-container-high'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <item.icon size={20} />
                    <span className="text-xs tracking-wide uppercase font-semibold">{item.label}</span>
                  </div>
                  {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                </button>
                
                {isExpanded && (
                  <div className="flex flex-col gap-1 ml-4 pl-4 border-l border-surface-container-high animate-in slide-in-from-top-2 duration-200">
                    {item.subItems.map((subItem) => {
                      const isSelected = currentView === subItem.id;
                      return (
                        <button
                          key={subItem.id}
                          onClick={() => onViewChange(subItem.id as ViewType)}
                          className={`flex items-center gap-3 px-3 py-2 transition-all duration-200 group rounded-lg ${
                            isSelected
                              ? 'text-primary font-bold'
                              : 'text-on-surface-variant hover:text-primary'
                          }`}
                        >
                          <subItem.icon size={16} />
                          <span className="text-[11px] tracking-wide uppercase">{subItem.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          const isSelected = currentView === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id as ViewType)}
              className={`flex items-center gap-3 px-3 py-2.5 transition-all duration-200 group rounded-lg ${
                isSelected
                  ? 'bg-primary-fixed text-primary border-r-4 border-primary'
                  : 'text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              <item.icon size={20} />
              <span className="text-xs tracking-wide uppercase font-semibold">{item.label}</span>
            </button>
          );
        })}

        <div className="mt-auto border-t border-surface-container-high pt-4">
          <button
            onClick={() => onViewChange('configuracoes')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 transition-all duration-200 group rounded-lg ${
              currentView === 'configuracoes'
                ? 'bg-primary-fixed text-primary border-r-4 border-primary'
                : 'text-on-surface-variant hover:bg-surface-container-high'
            }`}
          >
            <Settings size={20} />
            <span className="text-xs tracking-wide uppercase font-semibold">Configurações</span>
          </button>
          
          <button
            onClick={() => setShowLogoutConfirm(true)}
            className="w-full flex items-center gap-3 px-3 py-2.5 transition-all duration-200 text-error hover:bg-error/10 rounded-lg"
          >
            <LogOut size={20} />
            <span className="text-xs tracking-wide uppercase font-semibold">Sair</span>
          </button>
        </div>
      </nav>

      <ConfirmationModal 
        isOpen={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={handleLogout}
        title="Sair da Conta"
        message="Deseja realmente sair do sistema?"
        confirmText="Sair"
        cancelText="Voltar"
      />

      <div className="px-6 mt-4">
        <div className="flex items-center gap-3 p-3 rounded-lg bg-surface-container-lowest shadow-sm">
          <img 
            className="w-8 h-8 rounded-full object-cover" 
            src={user.photoURL || 'https://picsum.photos/seed/user/200'} 
            alt={user.displayName || 'Usuário'}
            referrerPolicy="no-referrer"
          />
          <div className="overflow-hidden">
            <p className="text-[10px] font-bold text-primary truncate uppercase tracking-tighter">{user.displayName || 'Usuário'}</p>
            <p className="text-[9px] text-on-surface-variant truncate">{user.email}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
