import React, { useState, useEffect } from 'react';
import { User, Chamado, EquipamentoCliente, Unidade } from '../../types';
import { databaseService } from '../../services/databaseService';
import CustomerSidebar from './CustomerSidebar';
import CustomerDashboard from './CustomerDashboard';
import CustomerTicketForm from './CustomerTicketForm';
import CustomerTicketList from './CustomerTicketList';
import CustomerTicketDetail from './CustomerTicketDetail';
import CustomerEquipmentList from './CustomerEquipmentList';
import CustomerHistory from './CustomerHistory';
import CustomerProfile from './CustomerProfile';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, AlertCircle } from 'lucide-react';

interface CustomerPortalProps {
  user: User;
}

export type PortalView = 
  | 'dashboard' 
  | 'novo-chamado' 
  | 'meus-chamados' 
  | 'historico' 
  | 'equipamentos' 
  | 'perfil'
  | 'detalhe-chamado';

export default function CustomerPortal({ user }: CustomerPortalProps) {
  const [currentView, setCurrentView] = useState<PortalView>('dashboard');
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [clienteData, setClienteData] = useState<any>(null);

  useEffect(() => {
    const loadClienteData = async () => {
      if (!user.clienteId) {
        setError('Vínculo com cliente não encontrado. Entre em contato com o suporte.');
        setLoading(false);
        return;
      }

      try {
        const data = await databaseService.getClienteById(user.clienteId);
        if (!data) {
          setError('Dados do cliente não encontrados.');
        } else {
          setClienteData(data);
        }
      } catch (err) {
        console.error('Error loading cliente data:', err);
        setError('Erro ao carregar dados do portal.');
      } finally {
        setLoading(false);
      }
    };

    loadClienteData();
  }, [user.clienteId]);

  const handleViewTicket = (id: string) => {
    setSelectedTicketId(id);
    setCurrentView('detalhe-chamado');
  };

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <CustomerDashboard user={user} onNavigate={setCurrentView} onViewTicket={handleViewTicket} />;
      case 'novo-chamado':
        return <CustomerTicketForm user={user} onCancel={() => setCurrentView('meus-chamados')} onSuccess={() => setCurrentView('meus-chamados')} />;
      case 'meus-chamados':
        return <CustomerTicketList user={user} onViewTicket={handleViewTicket} />;
      case 'historico':
        return <CustomerHistory user={user} onViewTicket={handleViewTicket} />;
      case 'equipamentos':
        return <CustomerEquipmentList user={user} />;
      case 'perfil':
        return <CustomerProfile user={user} clienteData={clienteData} />;
      case 'detalhe-chamado':
        return selectedTicketId ? (
          <CustomerTicketDetail 
            ticketId={selectedTicketId} 
            onBack={() => setCurrentView('meus-chamados')} 
          />
        ) : <CustomerTicketList user={user} onViewTicket={handleViewTicket} />;
      default:
        return <CustomerDashboard user={user} onNavigate={setCurrentView} onViewTicket={handleViewTicket} />;
    }
  };

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-surface-container-lowest">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="animate-spin text-primary" size={40} />
          <p className="text-sm font-medium text-on-surface-variant">Carregando Portal do Cliente...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-surface-container-lowest p-6">
        <div className="max-w-md w-full bg-error/5 border border-error/20 p-8 rounded-3xl text-center space-y-4">
          <AlertCircle className="mx-auto text-error" size={48} />
          <h2 className="text-xl font-black text-error uppercase tracking-tight">Acesso Restrito</h2>
          <p className="text-sm text-on-surface-variant">{error}</p>
          <button 
            onClick={() => databaseService.signOut()}
            className="px-6 py-2 bg-error text-white rounded-xl font-bold text-xs uppercase tracking-widest"
          >
            Sair do Sistema
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-container-lowest flex">
      <CustomerSidebar 
        currentView={currentView} 
        onViewChange={(view) => {
          setCurrentView(view);
          setSelectedTicketId(null);
        }} 
        user={user}
        clienteData={clienteData}
      />
      
      <main className="flex-1 ml-64 p-8 overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView + (selectedTicketId || '')}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
