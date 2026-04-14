import { useState, useEffect } from 'react';
import { 
  Proposta, 
  Cliente, 
  Lead, 
  Produto, 
  ItemProposta 
} from '../../types';
import { databaseService } from '../../services/databaseService';
import { 
  Search, 
  Plus, 
  Trash2, 
  ChevronRight, 
  ChevronLeft, 
  Check, 
  Package, 
  User, 
  Building2,
  DollarSign,
  Calendar,
  FileText,
  X
} from 'lucide-react';
import { useCompanyConfig } from '../../hooks/useCompanyConfig';
import { motion, AnimatePresence } from 'framer-motion';

interface QuoteWizardProps {
  userId: string;
  onClose: () => void;
  onSave: () => void;
  initialData?: Proposta;
}

export default function QuoteWizard({ userId, onClose, onSave, initialData }: QuoteWizardProps) {
  const { companyConfig } = useCompanyConfig();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  // Step 1: Client/Lead Selection
  const [clients, setClients] = useState<Cliente[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [searchEntity, setSearchEntity] = useState('');
  const [selectedEntity, setSelectedEntity] = useState<{ id: string, type: 'cliente' | 'lead', name: string } | null>(
    initialData ? (initialData.clienteId ? { id: initialData.clienteId, type: 'cliente', name: initialData.cliente?.nomeFantasia || '' } : { id: initialData.leadId!, type: 'lead', name: initialData.lead?.nome || '' }) : null
  );

  // Step 2: Products
  const [products, setProducts] = useState<Produto[]>([]);
  const [searchProduct, setSearchProduct] = useState('');
  const [selectedItems, setSelectedItems] = useState<ItemProposta[]>(initialData?.itens || []);

  // Step 3: Terms
  const [formData, setFormData] = useState({
    titulo: initialData?.titulo || '',
    formaPagamento: initialData?.formaPagamento || '',
    prazoEntrega: initialData?.prazoEntrega || '',
    validadeProposta: initialData?.validadeProposta || '10 dias',
    observacoes: initialData?.observacoes || '',
    solucaoProposta: initialData?.solucaoProposta || '',
    sobreEmpresa: initialData?.sobreEmpresa || '',
    diferenciais: initialData?.diferenciais || ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [clientsData, leadsData, productsData, companyConfig] = await Promise.all([
        databaseService.getClientes(),
        databaseService.getLeads(),
        databaseService.getProdutos(),
        databaseService.getConfiguracaoEmpresa()
      ]);
      setClients(clientsData || []);
      setLeads(leadsData || []);
      setProducts(productsData || []);

      // If creating a new proposal, use company defaults
      if (!initialData) {
        setFormData(prev => ({
          ...prev,
          sobreEmpresa: companyConfig?.sobreEmpresa || 'Somos especialistas em soluções tecnológicas para segurança e controle de acesso.',
          diferenciais: companyConfig?.diferenciais || 'Suporte técnico especializado, equipamentos de última geração e atendimento personalizado.'
        }));
      } else {
        // If editing an existing proposal but fields are empty, fill with company defaults
        setFormData(prev => ({
          ...prev,
          sobreEmpresa: prev.sobreEmpresa || companyConfig?.sobreEmpresa || '',
          diferenciais: prev.diferenciais || companyConfig?.diferenciais || ''
        }));
      }
    } catch (error) {
      console.error('Error fetching wizard data:', error);
    }
  };

  const filteredEntities = [
    ...clients.map(c => ({ id: c.id, type: 'cliente' as const, name: c.nomeFantasia })),
    ...leads.filter(l => l.status !== 'Fechado').map(l => ({ id: l.id, type: 'lead' as const, name: l.nome }))
  ].filter(e => e.name.toLowerCase().includes(searchEntity.toLowerCase()));

  const filteredProducts = products.filter(p => 
    p.nome.toLowerCase().includes(searchProduct.toLowerCase()) ||
    p.modelo?.toLowerCase().includes(searchProduct.toLowerCase())
  );

  const addItem = (product: Produto) => {
    const existing = selectedItems.find(item => item.produtoId === product.id);
    if (existing) {
      setSelectedItems(selectedItems.map(item => 
        item.produtoId === product.id 
          ? { ...item, quantidade: item.quantidade + 1, total: (item.quantidade + 1) * item.valorUnitario }
          : item
      ));
    } else {
      setSelectedItems([...selectedItems, {
        produtoId: product.id,
        nome: product.nome,
        quantidade: 1,
        valorUnitario: product.valorVenda,
        total: product.valorVenda,
        imageUrl: product.imageUrl,
        descricao: product.descricao,
        beneficios: product.beneficios
      }]);
    }
  };

  const removeItem = (productId: string) => {
    setSelectedItems(selectedItems.filter(item => item.produtoId !== productId));
  };

  const updateQuantity = (productId: string, qty: number) => {
    if (qty < 1) return;
    setSelectedItems(selectedItems.map(item => 
      item.produtoId === productId 
        ? { ...item, quantidade: qty, total: qty * item.valorUnitario }
        : item
    ));
  };

  const totalValue = selectedItems.reduce((sum, item) => sum + item.total, 0);

  const handleSave = async () => {
    if (!selectedEntity || selectedItems.length === 0 || !formData.titulo) return;

    setLoading(true);
    try {
      const propostaData: Omit<Proposta, 'id' | 'createdAt' | 'updatedAt'> = {
        titulo: formData.titulo,
        valor: totalValue,
        status: initialData?.status || 'Rascunho',
        itens: selectedItems,
        clienteId: selectedEntity.type === 'cliente' ? selectedEntity.id : undefined,
        leadId: selectedEntity.type === 'lead' ? selectedEntity.id : undefined,
        vendedorId: userId,
        ...formData
      };

      if (initialData?.id) {
        await databaseService.updateProposta(initialData.id, propostaData);
      } else {
        await databaseService.createProposta(propostaData);
      }
      onSave();
      onClose();
    } catch (error) {
      console.error('Error saving quote:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-surface-container-low w-full max-w-4xl max-h-[90vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-surface-container-high"
      >
        {/* Header */}
        <div className="px-8 py-6 border-b border-surface-container-high flex items-center justify-between bg-surface-container-lowest">
          <div>
            <h2 className="text-xl font-black uppercase tracking-tight text-on-surface">
              {initialData ? 'Editar Orçamento' : 'Novo Orçamento'}
            </h2>
            <div className="flex items-center gap-3 mt-1">
              {companyConfig?.logoUrl && (
                <img 
                  src={companyConfig.logoUrl} 
                  alt="Logo" 
                  className="h-4 w-auto object-contain"
                  referrerPolicy="no-referrer"
                />
              )}
              <p className="text-[10px] text-on-surface-variant font-bold uppercase tracking-widest">• {companyConfig?.nome || 'Gestão Comercial'}</p>
            </div>
            <div className="flex items-center gap-4 mt-3">
              {[1, 2, 3].map((s) => (
                <div key={s} className="flex items-center gap-2">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-colors ${
                    step === s ? 'bg-primary text-white' : 
                    step > s ? 'bg-green-500 text-white' : 'bg-surface-container-highest text-on-surface-variant'
                  }`}>
                    {step > s ? <Check size={12} /> : s}
                  </div>
                  <span className={`text-[10px] font-black uppercase tracking-widest ${
                    step === s ? 'text-primary' : 'text-on-surface-variant'
                  }`}>
                    {s === 1 ? 'Cliente' : s === 2 ? 'Produtos' : 'Condições'}
                  </span>
                  {s < 3 && <div className="w-8 h-[1px] bg-surface-container-high" />}
                </div>
              ))}
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="flex items-center gap-2 bg-surface-container-highest text-on-surface-variant px-4 py-2 rounded-xl font-bold uppercase text-xs tracking-widest hover:bg-surface-container-high transition-all border border-surface-container-high"
          >
            <X size={18} />
            Sair
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div 
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-primary">
                    <User size={18} />
                    <h3 className="text-xs font-black uppercase tracking-widest">Selecionar Cliente ou Lead</h3>
                  </div>
                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" size={20} />
                    <input
                      type="text"
                      placeholder="Buscar por nome..."
                      className="w-full pl-12 pr-4 py-4 bg-surface-container-highest/20 border border-surface-container-high rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                      value={searchEntity}
                      onChange={(e) => setSearchEntity(e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                    {filteredEntities.map((entity) => (
                      <button
                        key={`${entity.type}-${entity.id}`}
                        onClick={() => setSelectedEntity(entity)}
                        className={`flex items-center gap-4 p-4 rounded-2xl border transition-all text-left ${
                          selectedEntity?.id === entity.id 
                            ? 'bg-primary/10 border-primary shadow-sm' 
                            : 'bg-surface-container-low border-surface-container-high hover:border-primary/50'
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                          entity.type === 'cliente' ? 'bg-blue-100 text-blue-600' : 'bg-orange-100 text-orange-600'
                        }`}>
                          {entity.type === 'cliente' ? <Building2 size={20} /> : <User size={20} />}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-bold text-on-surface">{entity.name}</p>
                          <p className="text-[10px] font-black uppercase tracking-widest opacity-50">
                            {entity.type === 'cliente' ? 'Cliente' : 'Lead'}
                          </p>
                        </div>
                        {selectedEntity?.id === entity.id && (
                          <div className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center">
                            <Check size={14} />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div 
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Product Search */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-primary">
                      <Package size={18} />
                      <h3 className="text-xs font-black uppercase tracking-widest">Adicionar Produtos</h3>
                    </div>
                    <div className="relative">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" size={18} />
                      <input
                        type="text"
                        placeholder="Buscar produtos..."
                        className="w-full pl-10 pr-4 py-3 bg-surface-container-highest/20 border border-surface-container-high rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                        value={searchProduct}
                        onChange={(e) => setSearchProduct(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
                      {filteredProducts.map((product) => (
                        <button
                          key={product.id}
                          onClick={() => addItem(product)}
                          className="w-full flex items-center gap-3 p-3 rounded-xl border border-surface-container-high hover:border-primary/50 transition-all text-left bg-surface-container-lowest group"
                        >
                          <div className="w-12 h-12 rounded-lg bg-surface-container-highest overflow-hidden flex items-center justify-center text-primary font-bold shrink-0">
                            {product.imageUrl ? (
                              <img src={product.imageUrl} alt={product.nome} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            ) : (
                              product.nome.charAt(0)
                            )}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-bold text-on-surface">{product.nome}</p>
                            <p className="text-[10px] text-primary font-black">R$ {product.valorVenda.toLocaleString('pt-BR')}</p>
                          </div>
                          <div className="p-2 rounded-lg bg-primary/10 text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                            <Plus size={16} />
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Selected Items */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-primary">
                        <FileText size={18} />
                        <h3 className="text-xs font-black uppercase tracking-widest">Itens Selecionados</h3>
                      </div>
                      <span className="text-[10px] font-black text-on-surface-variant uppercase tracking-widest">
                        {selectedItems.length} itens
                      </span>
                    </div>
                    <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
                      {selectedItems.length === 0 ? (
                        <div className="py-12 text-center border-2 border-dashed border-surface-container-high rounded-2xl">
                          <Package size={32} className="mx-auto text-on-surface-variant opacity-20 mb-2" />
                          <p className="text-xs text-on-surface-variant italic">Nenhum item adicionado</p>
                        </div>
                      ) : (
                        selectedItems.map((item) => (
                          <div key={item.produtoId} className="p-4 bg-surface-container-highest/30 rounded-2xl border border-surface-container-high space-y-3">
                            <div className="flex items-center justify-between">
                              <p className="text-sm font-bold text-on-surface">{item.nome}</p>
                              <button onClick={() => removeItem(item.produtoId)} className="text-red-500 hover:bg-red-50 p-1.5 rounded-lg transition-colors">
                                <Trash2 size={16} />
                              </button>
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <button 
                                  onClick={() => updateQuantity(item.produtoId, item.quantidade - 1)}
                                  className="w-8 h-8 rounded-lg bg-surface-container-low border border-surface-container-high flex items-center justify-center text-on-surface hover:bg-surface-container-highest transition-colors"
                                >
                                  -
                                </button>
                                <span className="text-sm font-bold w-8 text-center">{item.quantidade}</span>
                                <button 
                                  onClick={() => updateQuantity(item.produtoId, item.quantidade + 1)}
                                  className="w-8 h-8 rounded-lg bg-surface-container-low border border-surface-container-high flex items-center justify-center text-on-surface hover:bg-surface-container-highest transition-colors"
                                >
                                  +
                                </button>
                              </div>
                              <div className="text-right">
                                <p className="text-[10px] text-on-surface-variant uppercase tracking-widest font-black">Subtotal</p>
                                <p className="text-sm font-bold text-primary">R$ {item.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                    {selectedItems.length > 0 && (
                      <div className="p-4 bg-primary text-white rounded-2xl shadow-lg shadow-primary/20 flex items-center justify-between">
                        <span className="text-xs font-black uppercase tracking-widest">Total Geral</span>
                        <span className="text-xl font-black">R$ {totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div 
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-primary">
                        <FileText size={18} />
                        <h3 className="text-xs font-black uppercase tracking-widest">Informações Gerais</h3>
                      </div>
                      <div className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Título do Orçamento</label>
                          <input
                            type="text"
                            className="w-full px-4 py-3 bg-surface-container-highest/20 border border-surface-container-high rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                            value={formData.titulo}
                            onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                            placeholder="Ex: Proposta de Controle de Acesso - Sede"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Forma de Pagamento</label>
                            <input
                              type="text"
                              className="w-full px-4 py-3 bg-surface-container-highest/20 border border-surface-container-high rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                              value={formData.formaPagamento}
                              onChange={(e) => setFormData({ ...formData, formaPagamento: e.target.value })}
                              placeholder="Ex: 50% entrada + 50% 30 dias"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Prazo de Entrega</label>
                            <input
                              type="text"
                              className="w-full px-4 py-3 bg-surface-container-highest/20 border border-surface-container-high rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                              value={formData.prazoEntrega}
                              onChange={(e) => setFormData({ ...formData, prazoEntrega: e.target.value })}
                              placeholder="Ex: 7 a 10 dias úteis"
                            />
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Solução Proposta (Resumo)</label>
                          <textarea
                            className="w-full px-4 py-3 bg-surface-container-highest/20 border border-surface-container-high rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 min-h-[100px] resize-none"
                            value={formData.solucaoProposta}
                            onChange={(e) => setFormData({ ...formData, solucaoProposta: e.target.value })}
                            placeholder="Descreva brevemente a solução oferecida..."
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-primary">
                        <Building2 size={18} />
                        <h3 className="text-xs font-black uppercase tracking-widest">Conteúdo da Proposta Visual</h3>
                      </div>
                      <div className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Sobre a Empresa</label>
                          <textarea
                            className="w-full px-4 py-3 bg-surface-container-highest/20 border border-surface-container-high rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 min-h-[80px] resize-none"
                            value={formData.sobreEmpresa}
                            onChange={(e) => setFormData({ ...formData, sobreEmpresa: e.target.value })}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Nossos Diferenciais</label>
                          <textarea
                            className="w-full px-4 py-3 bg-surface-container-highest/20 border border-surface-container-high rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 min-h-[80px] resize-none"
                            value={formData.diferenciais}
                            onChange={(e) => setFormData({ ...formData, diferenciais: e.target.value })}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Observações Internas</label>
                          <textarea
                            className="w-full px-4 py-3 bg-surface-container-highest/20 border border-surface-container-high rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 min-h-[80px] resize-none"
                            value={formData.observacoes}
                            onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
                            placeholder="Notas que não aparecem na proposta visual..."
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="px-8 py-6 border-t border-surface-container-high bg-surface-container-lowest flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="flex items-center gap-2 px-6 py-3 rounded-2xl font-bold uppercase text-xs tracking-widest transition-all bg-surface-container-highest text-on-surface hover:bg-surface-container-high border border-surface-container-high"
            >
              <X size={18} />
              Sair
            </button>
            {step > 1 && (
              <button
                onClick={() => setStep(step - 1)}
                className="flex items-center gap-2 px-6 py-3 rounded-2xl font-bold uppercase text-xs tracking-widest transition-all bg-surface-container-highest text-on-surface hover:bg-surface-container-high"
              >
                <ChevronLeft size={18} />
                Voltar
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            {step < 3 ? (
              <button
                onClick={() => setStep(step + 1)}
                disabled={step === 1 && !selectedEntity || step === 2 && selectedItems.length === 0}
                className="flex items-center gap-2 bg-primary text-white px-8 py-3 rounded-2xl font-bold uppercase text-xs tracking-widest hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 disabled:opacity-50 disabled:shadow-none"
              >
                Próximo
                <ChevronRight size={18} />
              </button>
            ) : (
              <button
                onClick={handleSave}
                disabled={loading || !formData.titulo}
                className="flex items-center gap-2 bg-primary text-white px-10 py-3 rounded-2xl font-bold uppercase text-xs tracking-widest hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 disabled:opacity-50 disabled:shadow-none"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Check size={18} />
                )}
                {initialData ? 'Atualizar Orçamento' : 'Finalizar Orçamento'}
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
