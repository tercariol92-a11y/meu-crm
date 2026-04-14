import { useState, useEffect } from 'react';
import { Proposta, User } from '../../types';
import { databaseService } from '../../services/databaseService';
import { 
  Plus, 
  Search, 
  Filter, 
  FileText, 
  User as UserIcon,
  Calendar,
  DollarSign,
  ChevronRight,
  Send,
  CheckCircle2,
  XCircle,
  Clock,
  TrendingUp,
  PieChart,
  Target,
  Eye,
  Edit2,
  Trash2,
  Download,
  Mail
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import QuoteWizard from './QuoteWizard';
import ProposalViewer from './ProposalViewer';

interface QuotesListProps {
  userId: string;
  onViewChange?: (view: any) => void;
}

export default function QuotesList({ userId, onViewChange }: QuotesListProps) {
  const [quotes, setQuotes] = useState<Proposta[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('Todos');
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [selectedQuote, setSelectedQuote] = useState<Proposta | null>(null);
  const [viewingQuote, setViewingQuote] = useState<Proposta | null>(null);

  useEffect(() => {
    fetchQuotes();
  }, []);

  const fetchQuotes = async () => {
    try {
      const data = await databaseService.getPropostas();
      setQuotes(data || []);
    } catch (error) {
      console.error('Error fetching quotes:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredQuotes = quotes.filter(quote => {
    const matchesSearch = 
      (quote.titulo?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (quote.cliente?.nomeFantasia?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (quote.lead?.nome?.toLowerCase() || '').includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'Todos' || quote.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    totalValue: quotes.reduce((sum, q) => sum + q.valor, 0),
    approvalRate: quotes.length > 0 ? (quotes.filter(q => q.status === 'Aprovado').length / quotes.length) * 100 : 0,
    revenue: quotes.filter(q => q.status === 'Aprovado').reduce((sum, q) => sum + q.valor, 0),
    activeQuotes: quotes.filter(q => q.status === 'Enviado' || q.status === 'Rascunho').length
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Rascunho': return 'bg-gray-100 text-gray-700';
      case 'Enviado': return 'bg-blue-100 text-blue-700';
      case 'Aprovado': return 'bg-green-100 text-green-700';
      case 'Recusado': return 'bg-red-100 text-red-700';
      case 'Cancelado': return 'bg-gray-400 text-white';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Rascunho': return <Clock size={12} />;
      case 'Enviado': return <Send size={12} />;
      case 'Aprovado': return <CheckCircle2 size={12} />;
      case 'Recusado': return <XCircle size={12} />;
      case 'Cancelado': return <XCircle size={12} />;
      default: return <Clock size={12} />;
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este orçamento?')) {
      try {
        await databaseService.deleteProposta(id);
        fetchQuotes();
      } catch (error) {
        console.error('Error deleting quote:', error);
      }
    }
  };

  const handleStatusChange = async (id: string, newStatus: Proposta['status']) => {
    try {
      await databaseService.updateProposta(id, { status: newStatus });
      fetchQuotes();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const handleDownloadPDF = (quote: Proposta) => {
    setViewingQuote(quote);
    setTimeout(() => {
      window.print();
    }, 500);
  };

  const handleSendEmail = (quote: Proposta) => {
    const entityName = quote.cliente?.nomeFantasia || quote.lead?.nome || 'Cliente';
    const entityEmail = quote.cliente?.emailPrincipal || quote.lead?.email || '';
    const subject = encodeURIComponent(`Proposta Comercial: ${quote.titulo}`);
    const body = encodeURIComponent(`Olá ${entityName},\n\nSegue em anexo a proposta comercial referente a ${quote.titulo}.\n\nAtenciosamente,`);
    window.location.href = `mailto:${entityEmail}?subject=${subject}&body=${body}`;
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {onViewChange && (
            <button 
              onClick={() => onViewChange('comercial-dashboard')}
              className="p-2 hover:bg-surface-container-highest rounded-xl transition-colors text-on-surface-variant border border-surface-container-high"
              title="Voltar ao Dashboard"
            >
              <ChevronRight className="rotate-180" size={20} />
            </button>
          )}
          <div>
            <h1 className="text-2xl font-black uppercase tracking-tight text-on-surface">Orçamentos</h1>
            <p className="text-sm text-on-surface-variant">Crie e acompanhe propostas comerciais profissionais</p>
          </div>
        </div>
        <button 
          onClick={() => {
            setSelectedQuote(null);
            setIsWizardOpen(true);
          }}
          className="flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-2xl font-bold uppercase text-xs tracking-widest hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
        >
          <Plus size={18} />
          Novo Orçamento
        </button>
      </div>

      {/* Dashboard Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-surface-container-low p-6 rounded-3xl border border-surface-container-high shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <div className="p-2 bg-blue-100 text-blue-600 rounded-xl">
              <DollarSign size={20} />
            </div>
            <TrendingUp size={16} className="text-green-500" />
          </div>
          <p className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Valor em Propostas</p>
          <p className="text-2xl font-black text-on-surface">R$ {stats.totalValue.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}</p>
        </div>

        <div className="bg-surface-container-low p-6 rounded-3xl border border-surface-container-high shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <div className="p-2 bg-green-100 text-green-600 rounded-xl">
              <CheckCircle2 size={20} />
            </div>
            <PieChart size={16} className="text-primary" />
          </div>
          <p className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Taxa de Aprovação</p>
          <p className="text-2xl font-black text-on-surface">{stats.approvalRate.toFixed(1)}%</p>
        </div>

        <div className="bg-surface-container-low p-6 rounded-3xl border border-surface-container-high shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <div className="p-2 bg-primary/10 text-primary rounded-xl">
              <TrendingUp size={20} />
            </div>
            <Target size={16} className="text-primary" />
          </div>
          <p className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Receita Gerada</p>
          <p className="text-2xl font-black text-on-surface">R$ {stats.revenue.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}</p>
        </div>

        <div className="bg-surface-container-low p-6 rounded-3xl border border-surface-container-high shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <div className="p-2 bg-orange-100 text-orange-600 rounded-xl">
              <Clock size={20} />
            </div>
            <TrendingUp size={16} className="text-orange-500" />
          </div>
          <p className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Propostas Ativas</p>
          <p className="text-2xl font-black text-on-surface">{stats.activeQuotes}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" size={18} />
          <input
            type="text"
            placeholder="Buscar por título ou cliente..."
            className="w-full pl-10 pr-4 py-3 bg-surface-container-low border border-surface-container-high rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={18} className="text-on-surface-variant" />
          <select
            className="flex-1 bg-surface-container-low border border-surface-container-high rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="Todos">Todos os Status</option>
            <option value="Rascunho">Rascunho</option>
            <option value="Enviado">Enviado</option>
            <option value="Aprovado">Aprovado</option>
            <option value="Recusado">Recusado</option>
            <option value="Cancelado">Cancelado</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-surface-container-low rounded-3xl border border-surface-container-high overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-highest/30 border-b border-surface-container-high">
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Orçamento</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Cliente/Lead</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Valor</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Status</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-on-surface-variant text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-high">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                  </td>
                </tr>
              ) : filteredQuotes.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-on-surface-variant italic">
                    Nenhum orçamento encontrado.
                  </td>
                </tr>
              ) : (
                filteredQuotes.map((quote) => (
                  <tr key={quote.id} className="hover:bg-surface-container-highest/20 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                          <FileText size={20} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-on-surface">{quote.titulo}</p>
                          <p className="text-[10px] text-on-surface-variant uppercase tracking-wider">Criado em: {new Date(quote.createdAt!).toLocaleDateString('pt-BR')}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2 text-on-surface-variant">
                          <UserIcon size={14} />
                          <span className="text-sm">{quote.cliente?.nomeFantasia || quote.lead?.nome || '-'}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1 text-sm font-bold text-primary">
                        <span>R$</span>
                        <span>{quote.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-2">
                        <span className={`flex items-center gap-1.5 w-fit px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${getStatusColor(quote.status)}`}>
                          {getStatusIcon(quote.status)}
                          {quote.status}
                        </span>
                        {quote.status === 'Enviado' && (
                          <div className="flex items-center gap-1">
                            <button 
                              onClick={() => handleStatusChange(quote.id, 'Aprovado')}
                              className="p-1 hover:bg-green-100 text-green-600 rounded transition-colors"
                              title="Aprovar"
                            >
                              <CheckCircle2 size={14} />
                            </button>
                            <button 
                              onClick={() => handleStatusChange(quote.id, 'Recusado')}
                              className="p-1 hover:bg-red-100 text-red-600 rounded transition-colors"
                              title="Recusar"
                            >
                              <XCircle size={14} />
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => setViewingQuote(quote)}
                          className="p-2 hover:bg-surface-container-highest text-primary rounded-lg transition-colors"
                          title="Visualizar Proposta"
                        >
                          <Eye size={18} />
                        </button>
                        <button 
                          onClick={() => handleDownloadPDF(quote)}
                          className="p-2 hover:bg-surface-container-highest text-on-surface-variant rounded-lg transition-colors"
                          title="Baixar PDF"
                        >
                          <Download size={18} />
                        </button>
                        <button 
                          onClick={() => handleSendEmail(quote)}
                          className="p-2 hover:bg-surface-container-highest text-on-surface-variant rounded-lg transition-colors"
                          title="Enviar por E-mail"
                        >
                          <Mail size={18} />
                        </button>
                        <button 
                          onClick={() => {
                            setSelectedQuote(quote);
                            setIsWizardOpen(true);
                          }}
                          className="p-2 hover:bg-surface-container-highest text-on-surface-variant rounded-lg transition-colors"
                          title="Editar"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button 
                          onClick={() => handleDelete(quote.id)}
                          className="p-2 hover:bg-red-50 text-red-500 rounded-lg transition-colors"
                          title="Excluir"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {isWizardOpen && (
          <QuoteWizard 
            userId={userId}
            onClose={() => setIsWizardOpen(false)}
            onSave={fetchQuotes}
            initialData={selectedQuote || undefined}
          />
        )}
        {viewingQuote && (
          <ProposalViewer 
            quote={viewingQuote}
            onClose={() => setViewingQuote(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

