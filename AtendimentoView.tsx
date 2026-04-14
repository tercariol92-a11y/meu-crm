import { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  Send, 
  Paperclip, 
  MoreVertical, 
  User, 
  Building2, 
  Target, 
  Headset, 
  Wrench, 
  Plus, 
  Link as LinkIcon,
  Check,
  CheckCheck,
  Clock,
  AlertCircle,
  Image as ImageIcon,
  FileText,
  MessageSquare,
  Phone,
  ChevronRight,
  Filter,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { databaseService } from '../../services/databaseService';
import { Conversation, ChatMessage, User as AppUser, ConversationStatus } from '../../types';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface AtendimentoViewProps {
  user: AppUser;
}

export default function AtendimentoView({ user }: AtendimentoViewProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  const selectedConversation = conversations.find(c => c.id === selectedId);

  useEffect(() => {
    const unsubscribe = databaseService.onConversationsChange((data) => {
      setConversations(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (selectedId) {
      const unsubscribe = databaseService.onMessagesChange(selectedId, (data) => {
        setMessages(data);
      });
      return () => unsubscribe();
    } else {
      setMessages([]);
    }
  }, [selectedId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!selectedId || !newMessage.trim()) return;

    const body = newMessage;
    setNewMessage('');

    try {
      await databaseService.sendMessage(selectedId, {
        conversationId: selectedId,
        direction: 'outbound',
        type: 'text',
        body,
        sender: user.displayName || user.email
      });
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const getStatusBadge = (status: ConversationStatus) => {
    const configs: Record<ConversationStatus, { label: string, color: string }> = {
      novo: { label: 'Novo', color: 'bg-primary/10 text-primary' },
      em_atendimento: { label: 'Em Atendimento', color: 'bg-blue-100 text-blue-700' },
      aguardando_cliente: { label: 'Aguardando Cliente', color: 'bg-warning/10 text-warning' },
      aguardando_interno: { label: 'Aguardando Interno', color: 'bg-purple-100 text-purple-700' },
      finalizado: { label: 'Finalizado', color: 'bg-success/10 text-success' },
      convertido_chamado: { label: 'Chamado Aberto', color: 'bg-error/10 text-error' },
      convertido_lead: { label: 'Lead Criado', color: 'bg-secondary/10 text-secondary' },
    };

    const config = configs[status] || configs.novo;
    return (
      <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest ${config.color}`}>
        {config.label}
      </span>
    );
  };

  const filteredConversations = conversations.filter(c => 
    c.contactName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.contactPhone.includes(searchTerm)
  );

  return (
    <div className="h-[calc(100vh-64px)] flex bg-surface overflow-hidden">
      {/* Coluna 1: Lista de Conversas */}
      <div className="w-80 border-r border-surface-container-high flex flex-col bg-surface-container-lowest">
        <div className="p-4 border-b border-surface-container-high">
          <h2 className="text-lg font-black uppercase tracking-tighter mb-4 flex items-center gap-2">
            <MessageSquare size={20} className="text-primary" />
            Atendimento
          </h2>
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant group-focus-within:text-primary transition-colors" size={16} />
            <input 
              type="text" 
              placeholder="Buscar conversas..."
              className="w-full bg-surface-container-low border border-surface-container-high rounded-xl pl-10 pr-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
            </div>
          ) : filteredConversations.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-xs text-on-surface-variant font-medium">Nenhuma conversa encontrada.</p>
            </div>
          ) : (
            filteredConversations.map(conv => (
              <button
                key={conv.id}
                onClick={() => setSelectedId(conv.id)}
                className={`w-full p-4 flex items-start gap-3 border-b border-surface-container-high transition-all hover:bg-surface-container-low text-left ${selectedId === conv.id ? 'bg-primary/5 border-l-4 border-l-primary' : ''}`}
              >
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <User size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="text-xs font-bold text-on-surface truncate uppercase tracking-tight">{conv.contactName}</h3>
                    <span className="text-[9px] text-on-surface-variant whitespace-nowrap">
                      {conv.lastMessageAt ? format(new Date(conv.lastMessageAt), 'HH:mm', { locale: ptBR }) : ''}
                    </span>
                  </div>
                  <p className="text-[10px] text-on-surface-variant truncate mb-2">{conv.lastMessageBody || 'Sem mensagens'}</p>
                  <div className="flex items-center justify-between">
                    {getStatusBadge(conv.status)}
                    {conv.unreadCount > 0 && (
                      <span className="bg-primary text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                        {conv.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Coluna 2: Janela de Conversa */}
      <div className="flex-1 flex flex-col bg-surface relative">
        {selectedConversation ? (
          <>
            {/* Header da Conversa */}
            <div className="h-16 border-b border-surface-container-high px-6 flex items-center justify-between bg-surface-container-lowest">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <User size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-black text-on-surface uppercase tracking-tight">{selectedConversation.contactName}</h3>
                  <p className="text-[10px] text-on-surface-variant font-medium">{selectedConversation.contactPhone}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-2 hover:bg-surface-container-high rounded-lg text-on-surface-variant transition-colors">
                  <Phone size={18} />
                </button>
                <button className="p-2 hover:bg-surface-container-high rounded-lg text-on-surface-variant transition-colors">
                  <MoreVertical size={18} />
                </button>
              </div>
            </div>

            {/* Mensagens */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-6 space-y-4 bg-[url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png')] bg-repeat opacity-90"
            >
              {messages.map((msg, idx) => (
                <div 
                  key={msg.id || idx}
                  className={`flex ${msg.direction === 'outbound' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[70%] rounded-2xl p-3 shadow-sm relative group ${
                    msg.direction === 'outbound' 
                      ? 'bg-primary text-white rounded-tr-none' 
                      : 'bg-white text-on-surface rounded-tl-none'
                  }`}>
                    <p className="text-xs leading-relaxed">{msg.body}</p>
                    <div className={`flex items-center justify-end gap-1 mt-1 ${msg.direction === 'outbound' ? 'text-white/60' : 'text-on-surface-variant'}`}>
                      <span className="text-[9px]">
                        {msg.timestamp ? format(new Date(msg.timestamp), 'HH:mm', { locale: ptBR }) : ''}
                      </span>
                      {msg.direction === 'outbound' && (
                        msg.status === 'read' ? <CheckCheck size={12} className="text-blue-300" /> :
                        msg.status === 'delivered' ? <CheckCheck size={12} /> :
                        <Check size={12} />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Input de Mensagem */}
            <div className="p-4 bg-surface-container-lowest border-t border-surface-container-high">
              <form 
                onSubmit={handleSendMessage}
                className="flex items-center gap-2 bg-surface-container-low rounded-2xl p-2 border border-surface-container-high focus-within:border-primary transition-all"
              >
                <button type="button" className="p-2 text-on-surface-variant hover:text-primary transition-colors">
                  <Paperclip size={20} />
                </button>
                <input 
                  type="text" 
                  placeholder="Digite sua mensagem..."
                  className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-2"
                  value={newMessage}
                  onChange={e => setNewMessage(e.target.value)}
                />
                <button 
                  type="submit"
                  disabled={!newMessage.trim()}
                  className="p-2 bg-primary text-white rounded-xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100"
                >
                  <Send size={20} />
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-on-surface-variant p-8 text-center">
            <div className="w-20 h-20 rounded-full bg-surface-container-high flex items-center justify-center mb-4">
              <MessageSquare size={40} />
            </div>
            <h3 className="text-lg font-black uppercase tracking-tighter mb-2">Selecione um atendimento</h3>
            <p className="text-xs max-w-xs font-medium">Escolha uma conversa na lista lateral para visualizar o histórico e responder ao cliente.</p>
          </div>
        )}
      </div>

      {/* Coluna 3: Painel Lateral de Contexto */}
      <AnimatePresence>
        {selectedConversation && (
          <motion.div 
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 320, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="border-l border-surface-container-high bg-surface-container-lowest flex flex-col overflow-hidden"
          >
            <div className="p-6 space-y-8 overflow-y-auto flex-1">
              {/* Cliente Vinculado */}
              <section>
                <h4 className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant mb-4 flex items-center gap-2">
                  <Building2 size={14} />
                  Cliente Vinculado
                </h4>
                {selectedConversation.client ? (
                  <div className="p-4 bg-surface-container-low rounded-2xl border border-surface-container-high group hover:border-primary transition-all cursor-pointer">
                    <p className="text-xs font-black uppercase tracking-tight text-primary mb-1">{selectedConversation.client.nomeFantasia}</p>
                    <p className="text-[10px] text-on-surface-variant">{selectedConversation.client.cnpj}</p>
                  </div>
                ) : (
                  <button className="w-full p-4 border-2 border-dashed border-surface-container-high rounded-2xl text-on-surface-variant hover:border-primary hover:text-primary transition-all flex flex-col items-center gap-2">
                    <Plus size={20} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Vincular Cliente</span>
                  </button>
                )}
              </section>

              {/* Lead/Oportunidade */}
              <section>
                <h4 className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant mb-4 flex items-center gap-2">
                  <Target size={14} />
                  Lead / Oportunidade
                </h4>
                {selectedConversation.lead ? (
                  <div className="p-4 bg-surface-container-low rounded-2xl border border-surface-container-high">
                    <p className="text-xs font-black uppercase tracking-tight text-secondary mb-1">{selectedConversation.lead.nome}</p>
                    <p className="text-[10px] text-on-surface-variant">{selectedConversation.lead.status}</p>
                  </div>
                ) : (
                  <button className="w-full p-4 border-2 border-dashed border-surface-container-high rounded-2xl text-on-surface-variant hover:border-secondary hover:text-secondary transition-all flex flex-col items-center gap-2">
                    <Target size={20} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Criar Lead</span>
                  </button>
                )}
              </section>

              {/* Chamado Técnico */}
              <section>
                <h4 className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant mb-4 flex items-center gap-2">
                  <Headset size={14} />
                  Chamado Vinculado
                </h4>
                {selectedConversation.ticket ? (
                  <div className="p-4 bg-surface-container-low rounded-2xl border border-surface-container-high">
                    <p className="text-xs font-black uppercase tracking-tight text-error mb-1">#{selectedConversation.ticket.id.slice(-6)}</p>
                    <p className="text-[10px] text-on-surface-variant truncate">{selectedConversation.ticket.titulo}</p>
                  </div>
                ) : (
                  <button className="w-full p-4 border-2 border-dashed border-surface-container-high rounded-2xl text-on-surface-variant hover:border-error hover:text-error transition-all flex flex-col items-center gap-2">
                    <Plus size={20} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Abrir Chamado</span>
                  </button>
                )}
              </section>

              {/* Ações Rápidas */}
              <section>
                <h4 className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant mb-4">Ações Rápidas</h4>
                <div className="grid grid-cols-2 gap-2">
                  <button className="flex flex-col items-center gap-2 p-3 bg-surface-container-low rounded-xl hover:bg-primary/10 hover:text-primary transition-all text-on-surface-variant">
                    <LinkIcon size={16} />
                    <span className="text-[9px] font-black uppercase tracking-tighter">Vincular</span>
                  </button>
                  <button className="flex flex-col items-center gap-2 p-3 bg-surface-container-low rounded-xl hover:bg-success/10 hover:text-success transition-all text-on-surface-variant">
                    <Check size={16} />
                    <span className="text-[9px] font-black uppercase tracking-tighter">Finalizar</span>
                  </button>
                </div>
              </section>
            </div>

            <div className="p-4 border-t border-surface-container-high bg-surface-container-low">
              <button className="w-full py-3 bg-primary text-white rounded-xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 hover:shadow-lg transition-all active:scale-95">
                <ArrowRight size={16} />
                Avançar Etapa
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
