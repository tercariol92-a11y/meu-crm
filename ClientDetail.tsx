import { useState, useEffect } from 'react';
import { 
  X, Building2, User, MapPin, Briefcase, 
  Construction, Laptop, CreditCard, FileText,
  History, Plus, Search, Filter, Calendar,
  CheckCircle2, AlertCircle, Trash2, Edit2,
  ChevronRight, ArrowLeft, Settings
} from 'lucide-react';
import { Cliente, EquipamentoCliente, Chamado } from '../../types';
import { databaseService } from '../../services/databaseService';
import { motion, AnimatePresence } from 'motion/react';

interface ClientDetailProps {
  cliente: Cliente;
  onClose: () => void;
  onEdit: () => void;
}

type TabType = 'geral' | 'equipamentos' | 'chamados' | 'financeiro' | 'obs';

export default function ClientDetail({ cliente, onClose, onEdit }: ClientDetailProps) {
  const [activeTab, setActiveTab] = useState<TabType>('geral');
  const [equipamentos, setEquipamentos] = useState<EquipamentoCliente[]>([]);
  const [chamados, setChamados] = useState<Chamado[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddEquip, setShowAddEquip] = useState(false);

  useEffect(() => {
    fetchData();
  }, [cliente.id]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [equipsData, chamadosData] = await Promise.all([
        databaseService.getEquipamentosCliente(cliente.id),
        databaseService.getChamados(cliente.id)
      ]);
      setEquipamentos(equipsData || []);
      setChamados(chamadosData || []);
    } catch (error) {
      console.error('Error fetching client details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteEquip = async (id: string) => {
    if (confirm('Remover este equipamento?')) {
      try {
        await databaseService.deleteEquipamentoCliente(id);
        fetchData();
      } catch (error) {
        console.error('Error deleting equipment:', error);
      }
    }
  };

  const tabs = [
    { id: 'geral', label: 'Dados Gerais', icon: Building2 },
    { id: 'equipamentos', label: 'Equipamentos', icon: Construction },
    { id: 'chamados', label: 'Atendimentos', icon: History },
    { id: 'financeiro', label: 'Financeiro', icon: CreditCard },
    { id: 'obs', label: 'Observações', icon: FileText },
  ];

  const infoItem = (label: string, value: string | number | boolean | undefined, icon?: any) => (
    <div className="space-y-1">
      <p className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant">{label}</p>
      <div className="flex items-center gap-2">
        {icon && <span className="text-primary">{icon}</span>}
        <p className="text-sm font-bold text-on-surface">
          {typeof value === 'boolean' ? (value ? 'Sim' : 'Não') : (value || '---')}
        </p>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[150] bg-surface flex flex-col animate-in fade-in duration-300">
      {/* Header */}
      <div className="px-8 py-6 border-b border-surface-container-high flex justify-between items-center bg-surface-container-low/30">
        <div className="flex items-center gap-6">
          <button onClick={onClose} className="p-2 hover:bg-surface-container-high rounded-xl transition-all text-on-surface-variant">
            <ArrowLeft size={24} />
          </button>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shadow-sm overflow-hidden border border-surface-container-high">
              {cliente.logoUrl ? (
                <img src={cliente.logoUrl} alt={cliente.nomeFantasia} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <Building2 size={28} />
              )}
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-black text-on-surface uppercase tracking-tight">
                  {cliente.nomeFantasia}
                </h2>
                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                  cliente.status === 'Ativo' ? 'bg-success/10 text-success' : 'bg-error/10 text-error'
                }`}>
                  {cliente.status}
                </span>
              </div>
              <p className="text-xs text-on-surface-variant font-bold uppercase tracking-widest">
                {cliente.razaoSocial || 'Razão Social não informada'} • {cliente.cnpj}
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={onEdit}
            className="px-6 py-2.5 bg-surface-container-high text-on-surface text-xs font-black uppercase tracking-widest rounded-xl hover:bg-surface-container-highest transition-all flex items-center gap-2"
          >
            <Edit2 size={18} />
            Editar Cadastro
          </button>
          <button onClick={onClose} className="p-2 hover:bg-surface-container-high rounded-xl transition-all text-on-surface-variant">
            <X size={24} />
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar Tabs */}
        <div className="w-72 bg-surface-container-low/50 border-r border-surface-container-high p-6 flex flex-col gap-2 overflow-y-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
              className={`flex items-center gap-4 px-5 py-4 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${
                activeTab === tab.id 
                  ? 'bg-primary text-white shadow-xl shadow-primary/20 scale-105' 
                  : 'text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              <tab.icon size={20} />
              {tab.label}
              {tab.id === 'equipamentos' && equipamentos.length > 0 && (
                <span className={`ml-auto px-2 py-0.5 rounded-md text-[10px] ${activeTab === tab.id ? 'bg-white/20' : 'bg-primary/10 text-primary'}`}>
                  {equipamentos.length}
                </span>
              )}
              {tab.id === 'chamados' && chamados.length > 0 && (
                <span className={`ml-auto px-2 py-0.5 rounded-md text-[10px] ${activeTab === tab.id ? 'bg-white/20' : 'bg-primary/10 text-primary'}`}>
                  {chamados.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto bg-surface-container-lowest p-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="max-w-5xl mx-auto"
            >
              {activeTab === 'geral' && (
                <div className="space-y-10">
                  <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="md:col-span-3 border-b border-surface-container-high pb-4">
                      <h3 className="text-lg font-black text-primary uppercase tracking-tight flex items-center gap-2">
                        <User size={20} /> Contatos e Responsáveis
                      </h3>
                    </div>
                    {infoItem('Responsável', cliente.responsavelNome)}
                    {infoItem('Cargo', cliente.responsavelCargo)}
                    {infoItem('WhatsApp / Celular', cliente.celularWhatsapp)}
                    {infoItem('E-mail Principal', cliente.emailPrincipal)}
                    {infoItem('E-mail Financeiro', cliente.emailFinanceiro)}
                    {infoItem('E-mail Técnico', cliente.emailTecnico)}
                  </section>

                  <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="md:col-span-3 border-b border-surface-container-high pb-4">
                      <h3 className="text-lg font-black text-primary uppercase tracking-tight flex items-center gap-2">
                        <MapPin size={20} /> Localização
                      </h3>
                    </div>
                    <div className="md:col-span-2">
                      {infoItem('Endereço Completo', `${cliente.rua}, ${cliente.numero} - ${cliente.bairro}`)}
                    </div>
                    {infoItem('Cidade/Estado', `${cliente.cidade} / ${cliente.estado}`)}
                    {infoItem('CEP', cliente.cep)}
                    {infoItem('Complemento', cliente.complemento)}
                  </section>

                  <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="md:col-span-3 border-b border-surface-container-high pb-4">
                      <h3 className="text-lg font-black text-primary uppercase tracking-tight flex items-center gap-2">
                        <Briefcase size={20} /> Informações Comerciais
                      </h3>
                    </div>
                    {infoItem('Vendedor', cliente.vendedorResponsavel)}
                    {infoItem('Segmento', cliente.segmento)}
                    {infoItem('Origem', cliente.origemLead)}
                    {infoItem('Contrato Ativo', cliente.possuiContrato)}
                    {cliente.possuiContrato && (
                      <>
                        {infoItem('Nº Contrato', cliente.contratoNumero)}
                        {infoItem('Valor Mensal', cliente.contratoValorMensal ? `R$ ${cliente.contratoValorMensal.toLocaleString()}` : '---')}
                        {infoItem('Vencimento', cliente.contratoVencimento)}
                      </>
                    )}
                    {infoItem('Suporte Ativo', cliente.suporteAtivo)}
                    {infoItem('SLA', cliente.slaAtendimento)}
                  </section>
                </div>
              )}

              {activeTab === 'equipamentos' && (
                <div className="space-y-8">
                  <div className="flex justify-between items-center border-b border-surface-container-high pb-6">
                    <div>
                      <h3 className="text-xl font-black text-primary uppercase tracking-tight">Ativos Instalados</h3>
                      <p className="text-xs text-on-surface-variant font-bold uppercase tracking-widest mt-1">Gestão de Equipamentos e Estrutura</p>
                    </div>
                    <button 
                      onClick={() => setShowAddEquip(true)}
                      className="bg-primary text-white px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest flex items-center gap-2 hover:scale-105 transition-all shadow-lg shadow-primary/20"
                    >
                      <Plus size={18} />
                      Adicionar Equipamento
                    </button>
                  </div>

                  {loading ? (
                    <div className="py-20 text-center">Carregando equipamentos...</div>
                  ) : equipamentos.length === 0 ? (
                    <div className="py-20 text-center bg-surface-container-low rounded-3xl border-2 border-dashed border-surface-container-high">
                      <Construction size={48} className="mx-auto text-on-surface-variant opacity-20 mb-4" />
                      <p className="text-on-surface-variant font-bold uppercase tracking-widest text-xs">Nenhum equipamento registrado para este cliente.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {equipamentos.map((equip) => (
                        <div key={equip.id} className="bg-surface-container-low border border-surface-container-high rounded-3xl p-6 hover:shadow-xl transition-all group relative">
                          <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                                <Construction size={24} />
                              </div>
                              <div>
                                <h4 className="font-black text-on-surface uppercase tracking-tight">{equip.tipo === 'Outros' ? equip.nome : equip.tipo}</h4>
                                <p className="text-[10px] text-on-surface-variant font-bold uppercase tracking-widest">{equip.marca} {equip.modelo}</p>
                              </div>
                            </div>
                            <button 
                              onClick={() => handleDeleteEquip(equip.id)}
                              className="p-2 text-on-surface-variant hover:text-error transition-colors opacity-0 group-hover:opacity-100"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-surface-container-high/50">
                            {infoItem('Nº de Série', equip.numeroSerie)}
                            {infoItem('Quantidade', equip.quantidade)}
                            {infoItem('Local', equip.localInstalacao)}
                            {infoItem('Status', equip.status)}
                          </div>
                          
                          {equip.observacoesTecnicas && (
                            <div className="mt-4 p-3 bg-surface-container-lowest rounded-xl border border-surface-container-high">
                              <p className="text-[9px] font-black uppercase tracking-widest text-on-surface-variant mb-1">Obs Técnicas</p>
                              <p className="text-xs text-on-surface">{equip.observacoesTecnicas}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'chamados' && (
                <div className="space-y-8">
                  <div className="flex justify-between items-center border-b border-surface-container-high pb-6">
                    <div>
                      <h3 className="text-xl font-black text-primary uppercase tracking-tight">Histórico de Atendimentos</h3>
                      <p className="text-xs text-on-surface-variant font-bold uppercase tracking-widest mt-1">Suporte e Manutenções Realizadas</p>
                    </div>
                    <div className="flex gap-2">
                      <button className="p-2.5 bg-surface-container-low border border-surface-container-high rounded-xl text-on-surface-variant hover:bg-surface-container-high transition-all">
                        <Filter size={18} />
                      </button>
                      <button className="p-2.5 bg-surface-container-low border border-surface-container-high rounded-xl text-on-surface-variant hover:bg-surface-container-high transition-all">
                        <Search size={18} />
                      </button>
                    </div>
                  </div>

                  {loading ? (
                    <div className="py-20 text-center">Carregando histórico...</div>
                  ) : chamados.length === 0 ? (
                    <div className="py-20 text-center bg-surface-container-low rounded-3xl border-2 border-dashed border-surface-container-high">
                      <History size={48} className="mx-auto text-on-surface-variant opacity-20 mb-4" />
                      <p className="text-on-surface-variant font-bold uppercase tracking-widest text-xs">Sem histórico de chamados para este cliente.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {chamados.map((chamado) => (
                        <div key={chamado.id} className="bg-surface-container-low border border-surface-container-high rounded-3xl p-6 hover:border-primary/30 transition-all">
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                            <div className="flex items-center gap-4">
                              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                                chamado.status === 'concluido' ? 'bg-success/10 text-success' : 'bg-primary/10 text-primary'
                              }`}>
                                <History size={24} />
                              </div>
                              <div>
                                <div className="flex items-center gap-3">
                                  <h4 className="font-black text-on-surface uppercase tracking-tight">{chamado.titulo}</h4>
                                  <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-widest ${
                                    chamado.status === 'concluido' ? 'bg-success/10 text-success' : 'bg-primary/10 text-primary'
                                  }`}>
                                    {chamado.status.replace('_', ' ')}
                                  </span>
                                </div>
                                <p className="text-[10px] text-on-surface-variant font-bold uppercase tracking-widest">
                                  Aberto em {new Date(chamado.createdAt!).toLocaleDateString()} • {chamado.tipoAtendimento || 'Atendimento Geral'}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Técnico</p>
                              <p className="text-sm font-bold text-on-surface">{chamado.tecnico?.nome || 'Não atribuído'}</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-surface-container-lowest p-6 rounded-2xl border border-surface-container-high">
                            <div className="space-y-4">
                              <div>
                                <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-1">Descrição do Problema</p>
                                <p className="text-sm text-on-surface leading-relaxed">{chamado.descricao || 'Sem descrição detalhada.'}</p>
                              </div>
                              {chamado.equipamentoCliente && (
                                <div className="flex items-center gap-2 p-2 bg-primary/5 rounded-lg border border-primary/10">
                                  <Construction size={14} className="text-primary" />
                                  <span className="text-[10px] font-bold uppercase tracking-widest text-primary">
                                    Equipamento: {chamado.equipamentoCliente.tipo} ({chamado.equipamentoCliente.numeroSerie})
                                  </span>
                                </div>
                              )}
                            </div>
                            <div className="space-y-4 border-l border-surface-container-high pl-8">
                              <div>
                                <p className="text-[10px] font-black uppercase tracking-widest text-success mb-1">Solução Aplicada</p>
                                <p className="text-sm text-on-surface leading-relaxed">{chamado.solucaoAplicada || 'Aguardando conclusão...'}</p>
                              </div>
                              {chamado.dataFechamento && (
                                <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
                                  Finalizado em: {new Date(chamado.dataFechamento).toLocaleDateString()}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'financeiro' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <section className="space-y-8">
                    <h3 className={sectionTitleClass}><CreditCard size={18} /> Dados de Pagamento</h3>
                    <div className="grid grid-cols-1 gap-6">
                      {infoItem('Forma de Pagamento', cliente.formaPagamento)}
                      {infoItem('Dia de Vencimento', cliente.diaVencimento)}
                      {infoItem('Responsável Financeiro', cliente.financeiroResponsavel)}
                      {infoItem('CPF/CNPJ Pagador', cliente.pagadorCpfCnpj)}
                    </div>
                  </section>
                  <section className="space-y-8">
                    <h3 className={sectionTitleClass}><Settings size={18} /> Dados Bancários</h3>
                    <div className="grid grid-cols-1 gap-6">
                      {infoItem('Banco', cliente.banco)}
                      {infoItem('Chave Pix', cliente.chavePix)}
                      <div className={`p-6 rounded-3xl border flex items-center justify-between ${cliente.inadimplente ? 'bg-error/5 border-error/20' : 'bg-success/5 border-success/20'}`}>
                        <div className="flex items-center gap-3">
                          {cliente.inadimplente ? <AlertCircle className="text-error" /> : <CheckCircle2 className="text-success" />}
                          <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Status Financeiro</p>
                            <p className={`text-sm font-black uppercase tracking-tight ${cliente.inadimplente ? 'text-error' : 'text-success'}`}>
                              {cliente.inadimplente ? 'Inadimplente' : 'Em dia'}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>
                </div>
              )}

              {activeTab === 'obs' && (
                <div className="space-y-10">
                  <section className="space-y-4">
                    <h3 className={sectionTitleClass}><FileText size={18} /> Observações Internas</h3>
                    <div className="bg-surface-container-low p-6 rounded-3xl border border-surface-container-high min-h-[150px]">
                      <p className="text-sm text-on-surface whitespace-pre-wrap">{cliente.observacoesInternas || 'Sem observações internas.'}</p>
                    </div>
                  </section>
                  <section className="space-y-4">
                    <h3 className={sectionTitleClass}><History size={18} /> Histórico Resumido</h3>
                    <div className="bg-surface-container-low p-6 rounded-3xl border border-surface-container-high min-h-[150px]">
                      <p className="text-sm text-on-surface whitespace-pre-wrap">{cliente.historicoResumido || 'Sem histórico registrado.'}</p>
                    </div>
                  </section>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Add Equipment Modal Placeholder */}
      {showAddEquip && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-surface-container-lowest w-full max-w-lg rounded-3xl p-8 shadow-2xl border border-surface-container-high">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-on-surface uppercase tracking-tight">Novo Equipamento</h3>
              <button onClick={() => setShowAddEquip(false)}><X size={24} /></button>
            </div>
            <p className="text-sm text-on-surface-variant mb-6">Esta funcionalidade de cadastro rápido será integrada ao serviço Supabase.</p>
            <div className="flex justify-end gap-4">
              <button onClick={() => setShowAddEquip(false)} className="px-6 py-2 text-xs font-black uppercase tracking-widest">Cancelar</button>
              <button className="px-8 py-2 bg-primary text-white rounded-xl text-xs font-black uppercase tracking-widest">Salvar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const sectionTitleClass = "text-sm font-black text-primary uppercase tracking-tight mb-6 flex items-center gap-2 border-b border-surface-container-high pb-2";
