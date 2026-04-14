import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import AuthForm from './components/AuthForm';
import TopBar from './components/TopBar';
import FloatingActionMenu from './components/FloatingActionMenu';
import { ViewType, User, UserRole } from './types';
import { LayoutDashboard, Users, Menu, X, Settings, MessageSquare } from 'lucide-react';
import { databaseService } from './services/databaseService';
import { auth, onAuthStateChanged } from './firebase';
import { useCompanyConfig } from './hooks/useCompanyConfig';

import Dashboard from './components/Dashboard';
import LeadsList from './components/comercial/LeadsList';
import ClientList from './components/crm/ClientList';
import QuotesList from './components/comercial/QuotesList';
import SalesPipeline from './components/comercial/SalesPipeline';
import CommercialDashboard from './components/comercial/CommercialDashboard';
import AgendaComercialView from './components/comercial/AgendaComercial';
import CommercialActionsView from './components/comercial/CommercialActions';
import LossReasonsView from './components/comercial/LossReasons';
import ProductList from './components/comercial/ProductList';
import EmployeeList from './components/comercial/EmployeeList';
import CompanySettings from './components/comercial/CompanySettings';
import GeminiAssistant from './components/GeminiAssistant';
import SupportView from './components/support/SupportView';
import UnidadeList from './components/support/UnidadeList';
import TecnicoList from './components/support/TecnicoList';
import SettingsView from './components/SettingsView';
import TechnicalAssistanceView from './components/support/TechnicalAssistanceView';
import AtendimentoView from './components/atendimento/AtendimentoView';

import CustomerPortal from './components/portal/CustomerPortal';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const { companyConfig } = useCompanyConfig();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        databaseService.syncProfile(firebaseUser).then((usuario) => {
          setUser({
            id: firebaseUser.uid,
            email: firebaseUser.email || '',
            displayName: usuario?.nome || firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Usuário',
            photoURL: firebaseUser.photoURL || undefined,
            role: usuario?.role as UserRole,
            clienteId: usuario?.clienteId
          });
          setLoading(false);
        }).catch(err => {
          console.error("Error syncing user profile:", err);
          setUser({
            id: firebaseUser.uid,
            email: firebaseUser.email || '',
            displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Usuário',
            photoURL: firebaseUser.photoURL || undefined
          });
          setLoading(false);
        });
      } else {
        setUser(null);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleAction = (actionId: string) => {
    switch (actionId) {
      case 'new-lead':
        setCurrentView('comercial-leads');
        break;
      case 'new-client':
        setCurrentView('comercial-clientes');
        break;
      case 'new-quote':
        setCurrentView('comercial-orcamentos');
        break;
      case 'new-visit':
        setCurrentView('comercial-agenda');
        break;
      case 'new-ticket':
        setCurrentView('chamados');
        break;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center p-4">
        <AuthForm onSuccess={async (u) => {
          try {
            const usuario = await databaseService.getUsuario(u.uid);
            setUser({
              id: u.uid,
              email: u.email || '',
              displayName: usuario?.nome || u.displayName || u.email?.split('@')[0] || 'Usuário',
              photoURL: u.photoURL || undefined,
              role: usuario?.role,
              clienteId: usuario?.clienteId
            });
          } catch (err) {
            setUser({
              id: u.uid,
              email: u.email || '',
              displayName: u.displayName || u.email?.split('@')[0] || 'Usuário',
              photoURL: u.photoURL || undefined
            });
          }
        }} />
      </div>
    );
  }

  if (user.role === 'cliente') {
    return <CustomerPortal user={user} />;
  }

  const renderView = () => {
    if (!user) return null;

    switch (currentView) {
      case 'dashboard':
        return <Dashboard user={user} />;
      case 'comercial-leads':
        return <LeadsList userId={user.id} onViewChange={setCurrentView} />;
      case 'comercial-clientes':
      case 'crm-clientes':
      case 'clientes':
        return <ClientList userId={user.id} onViewChange={setCurrentView} />;
      case 'comercial-orcamentos':
      case 'crm-orcamentos':
        return <QuotesList userId={user.id} onViewChange={setCurrentView} />;
      case 'comercial-pipeline':
        return <SalesPipeline userId={user.id} />;
      case 'comercial-dashboard':
        return <CommercialDashboard userId={user.id} />;
      case 'comercial-agenda':
      case 'crm-agenda':
        return <AgendaComercialView userId={user.id} />;
      case 'comercial-acoes':
        return <CommercialActionsView userId={user.id} />;
      case 'comercial-motivos-perda':
        return <LossReasonsView userId={user.id} />;
      case 'comercial-produtos':
        return <ProductList />;
      case 'comercial-funcionarios':
        return <EmployeeList user={user} />;
      case 'comercial-configuracao-empresa':
        return <CompanySettings />;
      case 'configuracoes':
        return <SettingsView user={user} />;
      case 'suporte-dashboard':
        return <SupportView user={user} mode="dashboard" />;
      case 'chamados':
        return <SupportView user={user} mode="chamados" />;
      case 'unidades':
        return <UnidadeList />;
      case 'assistencia-tecnica':
        return <TechnicalAssistanceView user={user} />;
      case 'atendimento':
        return <AtendimentoView user={user} />;
      case 'tecnicos':
        return <TecnicoList />;
      case 'gemini-assistant':
        return <GeminiAssistant user={user} />;
      default:
        return (
          <div className="flex flex-col items-center justify-center h-[calc(100vh-64px)] text-on-surface-variant">
            <h2 className="text-2xl font-bold uppercase tracking-widest">Em Desenvolvimento</h2>
            <div className="flex flex-col items-center gap-2 mt-2">
              <p className="text-sm">Esta seção ({currentView}) está sendo preparada para o</p>
              <img 
                src={companyConfig?.logoUrl || "https://www.mundotechequipamentos.com.br/wp-content/uploads/2022/08/pic-logomarca-mundo-tech-neutra-preta-v1.png"} 
                alt="Logo" 
                className="h-6 w-auto object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-surface flex">
      {/* Sidebar - Desktop */}
      <div className="hidden lg:block">
        <Sidebar currentView={currentView} onViewChange={(v) => { setCurrentView(v); setIsSidebarOpen(false); }} user={user} />
      </div>

      {/* Sidebar - Mobile Overlay */}
      {isSidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-[100] flex">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsSidebarOpen(false)}></div>
          <div className="relative w-64 h-full animate-in slide-in-from-left duration-300">
            <Sidebar currentView={currentView} onViewChange={(v) => { setCurrentView(v); setIsSidebarOpen(false); }} user={user} />
            <button 
              onClick={() => setIsSidebarOpen(false)}
              className="absolute top-4 right-[-3rem] p-2 bg-primary text-white rounded-lg shadow-lg"
            >
              <X size={24} />
            </button>
          </div>
        </div>
      )}
      
      <main className="flex-1 min-h-screen flex flex-col lg:ml-64">
        <div className="lg:hidden sticky top-0 z-40 bg-surface-container-lowest border-b border-surface-container-high px-4 h-16 flex items-center justify-between">
          <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-primary">
            <Menu size={24} />
          </button>
          <img 
            src={companyConfig?.logoUrl || "https://www.mundotechequipamentos.com.br/wp-content/uploads/2022/08/pic-logomarca-mundo-tech-neutra-preta-v1.png"} 
            alt="Logo" 
            className="h-6 w-auto object-contain"
            referrerPolicy="no-referrer"
          />
          <div className="w-10 h-10"></div> {/* Spacer */}
        </div>

        <div className="hidden lg:block">
          <TopBar user={user} />
        </div>

        <div className="flex-1 pb-20 lg:pb-0">
          {renderView()}
        </div>

        {/* Floating Action Menu */}
        <FloatingActionMenu onAction={handleAction} />

        {/* Mobile Bottom Navigation */}
        <nav className="lg:hidden fixed bottom-0 left-0 w-full h-16 bg-surface-container-lowest border-t border-surface-container-high flex justify-around items-center z-50">
          <button 
            onClick={() => setCurrentView('dashboard')}
            className={`flex flex-col items-center gap-1 flex-1 py-2 ${currentView === 'dashboard' ? 'text-primary' : 'text-on-surface-variant'}`}
          >
            <LayoutDashboard size={20} />
            <span className="text-[10px] font-bold uppercase tracking-tighter">Início</span>
          </button>
          <button 
            onClick={() => setCurrentView('atendimento')}
            className={`flex flex-col items-center gap-1 flex-1 py-2 ${currentView === 'atendimento' ? 'text-primary' : 'text-on-surface-variant'}`}
          >
            <MessageSquare size={20} />
            <span className="text-[10px] font-bold uppercase tracking-tighter">Atendimento</span>
          </button>
          <button 
            onClick={() => setCurrentView('comercial-clientes')}
            className={`flex flex-col items-center gap-1 flex-1 py-2 ${currentView === 'comercial-clientes' ? 'text-primary' : 'text-on-surface-variant'}`}
          >
            <Users size={20} />
            <span className="text-[10px] font-bold uppercase tracking-tighter">Comercial</span>
          </button>
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="flex flex-col items-center gap-1 flex-1 py-2 text-on-surface-variant"
          >
            <Menu size={20} />
            <span className="text-[10px] font-bold uppercase tracking-tighter">Menu</span>
          </button>
        </nav>
      </main>
    </div>
  );
}
