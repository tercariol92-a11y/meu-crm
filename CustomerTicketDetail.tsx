import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  User, 
  Calendar, 
  Wrench, 
  Building2, 
  MessageSquare,
  FileText,
  Loader2,
  Camera,
  Activity,
  ShieldCheck,
  PlusCircle
} from 'lucide-react';
import { Chamado } from '../../types';
import { databaseService } from '../../services/databaseService';
import { motion } from 'framer-motion';

interface CustomerTicketDetailProps {
  ticketId: string;
  onBack: () => void;
}

export default function CustomerTicketDetail({ ticketId, onBack }: CustomerTicketDetailProps) {
  const [ticket, setTicket] = useState<Chamado | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadTicket = async () => {
      try {
        const data = await databaseService.getChamadoById(ticketId);
        setTicket(data || null);
      } catch (err) {
        console.error('Error loading ticket:', err);
      } finally {
        setLoading(false);
      }
    };
    loadTicket();
  }, [ticketId]);

  if (loading) {
    return (
      <div className="p-20 flex justify-center">
        <Loader2 className="animate-spin text-primary" size={48} />
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="p-20 text-center space-y-4">
        <AlertCircle className="mx-auto text-error" size={48} />
        <h3 className="text-xl font-black uppercase tracking-tight text-on-surface">Chamado não encontrado</h3>
        <button onClick={onBack} className="text-primary font-bold uppercase tracking-widest text-xs">Voltar para a lista</button>
      </div>
    );
  }

  const statusColor = 
    ticket.status === 'aberto' ? 'bg-orange-100 text-orange-600 border-orange-200' :
    ticket.status === 'concluido' ? 'bg-green-100 text-green-600 border-green-200' :
    'bg-blue-100 text-blue-600 border-blue-200';

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-3 hover:bg-surface-container-high rounded-full transition-colors"
          >
            <ArrowLeft size={24} />
          </button>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <span className="text-[10px] font-black text-primary uppercase tracking-widest bg-primary/10 px-2 py-0.5 rounded-lg">
                #{ticket.id.slice(-6).toUpperCase()}
              </span>
              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${statusColor}`}>
                {ticket.status.replace('_', ' ')}
              </span>
            </div>
            <h1 className="text-2xl font-black uppercase tracking-tight text-on-surface">{ticket.titulo}</h1>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <section className="bg-surface-container-low p-8 rounded-[40px] border border-surface-container-high shadow-sm space-y-6">
            <div className="flex items-center gap-2 text-primary">
              <FileText size={18} />
              <h3 className="text-xs font-black uppercase tracking-widest">Descrição do Problema</h3>
            </div>
            <p className="text-sm text-on-surface-variant font-medium leading-relaxed whitespace-pre-wrap">
              {ticket.descricao}
            </p>
          </section>

          {ticket.solucaoAplicada && (
            <section className="bg-green-50 border border-green-200 p-8 rounded-[40px] shadow-sm space-y-6">
              <div className="flex items-center gap-2 text-green-600">
                <ShieldCheck size={18} />
                <h3 className="text-xs font-black uppercase tracking-widest">Solução Aplicada</h3>
              </div>
              <p className="text-sm text-on-surface-variant font-medium leading-relaxed whitespace-pre-wrap">
                {ticket.solucaoAplicada}
              </p>
              {ticket.dataFechamento && (
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-green-600/70">
                  <Calendar size={14} />
                  Finalizado em {new Date(ticket.dataFechamento).toLocaleDateString('pt-BR')} às {new Date(ticket.dataFechamento).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                </div>
              )}
            </section>
          )}

          <section className="bg-surface-container-low p-8 rounded-[40px] border border-surface-container-high shadow-sm space-y-6">
            <div className="flex items-center gap-2 text-primary">
              <Activity size={18} />
              <h3 className="text-xs font-black uppercase tracking-widest">Linha do Tempo</h3>
            </div>
            <div className="space-y-8 relative before:absolute before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-surface-container-high">
              <div className="relative pl-12">
                <div className="absolute left-0 top-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center shadow-lg shadow-primary/20">
                  <PlusCircle size={16} />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-black uppercase tracking-widest text-on-surface">Chamado Aberto</p>
                  <p className="text-[10px] font-bold text-on-surface-variant">
                    {ticket.createdAt ? new Date(ticket.createdAt).toLocaleDateString('pt-BR') : '-'} às {ticket.createdAt ? new Date(ticket.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '-'}
                  </p>
                </div>
              </div>

              {ticket.dataInicioAtendimento && (
                <div className="relative pl-12">
                  <div className="absolute left-0 top-0 w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center shadow-lg shadow-blue-500/20">
                    <Clock size={16} />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-black uppercase tracking-widest text-on-surface">Início do Atendimento</p>
                    <p className="text-[10px] font-bold text-on-surface-variant">
                      {new Date(ticket.dataInicioAtendimento).toLocaleDateString('pt-BR')} às {new Date(ticket.dataInicioAtendimento).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              )}

              {ticket.status === 'concluido' && (
                <div className="relative pl-12">
                  <div className="absolute left-0 top-0 w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center shadow-lg shadow-green-500/20">
                    <CheckCircle2 size={16} />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-black uppercase tracking-widest text-on-surface">Chamado Finalizado</p>
                    <p className="text-[10px] font-bold text-on-surface-variant">
                      {ticket.dataFechamento ? new Date(ticket.dataFechamento).toLocaleDateString('pt-BR') : '-'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="space-y-8">
          <section className="bg-surface-container-low p-8 rounded-[40px] border border-surface-container-high shadow-sm space-y-6">
            <div className="flex items-center gap-2 text-primary">
              <User size={18} />
              <h3 className="text-xs font-black uppercase tracking-widest">Técnico Responsável</h3>
            </div>
            {ticket.tecnico ? (
              <div className="flex items-center gap-4 p-4 rounded-3xl bg-surface-container-highest/20 border border-surface-container-high">
                <div className="w-12 h-12 rounded-2xl bg-primary text-white flex items-center justify-center font-black text-lg shadow-lg shadow-primary/20">
                  {ticket.tecnico.nome.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-black text-on-surface uppercase tracking-tight">{ticket.tecnico.nome}</p>
                  <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">{ticket.tecnico.especialidade || 'Técnico Especialista'}</p>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-3xl bg-surface-container-highest/10 border border-dashed border-surface-container-high text-center">
                <p className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Aguardando atribuição</p>
              </div>
            )}
          </section>

          <section className="bg-surface-container-low p-8 rounded-[40px] border border-surface-container-high shadow-sm space-y-6">
            <div className="flex items-center gap-2 text-primary">
              <Activity size={18} />
              <h3 className="text-xs font-black uppercase tracking-widest">Detalhes do Atendimento</h3>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-surface-container-high">
                <div className="flex items-center gap-2 text-on-surface-variant">
                  <Building2 size={14} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Unidade</span>
                </div>
                <span className="text-xs font-bold text-on-surface">{ticket.unidade?.nome || '-'}</span>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-surface-container-high">
                <div className="flex items-center gap-2 text-on-surface-variant">
                  <Wrench size={14} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Equipamento</span>
                </div>
                <span className="text-xs font-bold text-on-surface">{ticket.equipamentoCliente?.modelo || '-'}</span>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-surface-container-high">
                <div className="flex items-center gap-2 text-on-surface-variant">
                  <AlertCircle size={14} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Prioridade</span>
                </div>
                <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-widest border ${
                  ticket.prioridade === 'baixa' ? 'bg-gray-100 text-gray-600 border-gray-200' :
                  ticket.prioridade === 'media' ? 'bg-blue-100 text-blue-600 border-blue-200' :
                  'bg-red-100 text-red-600 border-red-200'
                }`}>
                  {ticket.prioridade}
                </span>
              </div>
              <div className="flex items-center justify-between py-3">
                <div className="flex items-center gap-2 text-on-surface-variant">
                  <Calendar size={14} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Abertura</span>
                </div>
                <span className="text-xs font-bold text-on-surface">
                  {ticket.createdAt ? new Date(ticket.createdAt).toLocaleDateString('pt-BR') : '-'}
                </span>
              </div>
            </div>
          </section>

          <button
            className="w-full py-4 bg-surface-container-low text-primary border border-primary/20 rounded-[24px] font-black uppercase tracking-widest text-xs hover:bg-primary/5 transition-all flex items-center justify-center gap-3"
          >
            <MessageSquare size={20} />
            Enviar Mensagem
          </button>
        </div>
      </div>
    </div>
  );
}
