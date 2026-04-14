import { Proposta, Cliente, Lead, ConfiguracaoEmpresa } from '../../types';
import { 
  Download, 
  Printer, 
  X, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  Building2,
  Mail,
  Phone,
  MapPin,
  Globe,
  ShieldCheck,
  Zap,
  Award,
  Package,
  DollarSign,
  Loader2
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { databaseService } from '../../services/databaseService';

interface ProposalViewerProps {
  quote: Proposta;
  onClose: () => void;
}

export default function ProposalViewer({ quote, onClose }: ProposalViewerProps) {
  const [companyConfig, setCompanyConfig] = useState<ConfiguracaoEmpresa | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCompanyConfig = async () => {
      try {
        const config = await databaseService.getConfiguracaoEmpresa();
        setCompanyConfig(config);
      } catch (error) {
        console.error('Erro ao buscar configuração da empresa:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchCompanyConfig();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const handleSendEmail = () => {
    const subject = encodeURIComponent(`Proposta Comercial: ${quote.titulo} - ${companyName}`);
    const body = encodeURIComponent(`Olá ${entityName},\n\nSegue em anexo a proposta comercial referente a ${quote.titulo}.\n\nVocê também pode visualizar os detalhes no nosso sistema.\n\nAtenciosamente,\n${companyName}`);
    window.location.href = `mailto:${entityEmail}?subject=${subject}&body=${body}`;
  };

  const entity = quote.cliente || quote.lead;
  const entityName = quote.cliente?.nomeFantasia || quote.lead?.nome || 'Cliente não identificado';
  const entityEmail = quote.cliente?.emailPrincipal || quote.lead?.email || '-';
  const entityPhone = quote.cliente?.celularWhatsapp || quote.lead?.whatsapp || '-';

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[60] flex items-center justify-center">
        <Loader2 className="animate-spin text-white" size={48} />
      </div>
    );
  }

  const companyName = companyConfig?.nome || 'MUNDO TECH';
  const companyWebsite = companyConfig?.website || 'www.mundotechequipamentos.com.br';
  const companyLocation = companyConfig?.cidade ? `${companyConfig.cidade}, ${companyConfig.estado || ''}` : 'Brasil';
  const companyLogo = companyConfig?.logoUrl;
  const companyCapa = companyConfig?.capaUrl;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[60] flex items-center justify-center p-4 overflow-y-auto print:p-0 print:bg-white print:block">
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden print:shadow-none print:rounded-none print:w-full print:max-w-none">
        
        {/* Toolbar - Hidden on Print */}
        <div className="px-8 py-4 bg-surface-container-highest border-b border-surface-container-high flex items-center justify-between print:hidden">
          <div className="flex items-center gap-4">
            <h2 className="text-sm font-black uppercase tracking-widest text-on-surface">Visualização da Proposta</h2>
            <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 ${
              quote.status === 'Aprovado' ? 'bg-green-100 text-green-700' :
              quote.status === 'Recusado' ? 'bg-red-100 text-red-700' :
              'bg-blue-100 text-blue-700'
            }`}>
              {quote.status === 'Aprovado' ? <CheckCircle2 size={12} /> : 
               quote.status === 'Recusado' ? <AlertCircle size={12} /> : <Clock size={12} />}
              {quote.status}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={handleSendEmail}
              className="flex items-center gap-2 bg-secondary text-white px-4 py-2 rounded-xl font-bold uppercase text-xs tracking-widest hover:bg-secondary/90 transition-all shadow-lg shadow-secondary/20"
            >
              <Mail size={18} />
              Enviar por E-mail
            </button>
            <button 
              onClick={handlePrint}
              className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-xl font-bold uppercase text-xs tracking-widest hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
            >
              <Download size={18} />
              Baixar PDF / Imprimir
            </button>
            <button 
              onClick={onClose}
              className="flex items-center gap-2 bg-surface-container-highest text-on-surface-variant px-4 py-2 rounded-xl font-bold uppercase text-xs tracking-widest hover:bg-surface-container-high transition-all border border-surface-container-high"
            >
              <X size={18} />
              Sair
            </button>
          </div>
        </div>

        {/* Proposal Content */}
        <div className="flex-1 overflow-y-auto bg-gray-50 p-8 print:p-0 print:bg-white print:overflow-visible">
          <div className="max-w-4xl mx-auto bg-white shadow-xl min-h-[1122px] p-12 space-y-16 print:shadow-none print:p-8">
            
            {/* Page 1: Cover */}
            <section 
              className={`h-[900px] flex flex-col justify-between border-b-8 border-primary pb-16 relative overflow-hidden ${companyCapa ? 'text-white' : ''}`}
            >
              {companyCapa && (
                <div className="absolute inset-0 z-0">
                  <img src={companyCapa} alt="Capa" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-black/40" />
                </div>
              )}
              
              <div className="relative z-10 flex justify-between items-start">
                <div className="space-y-2">
                  {companyLogo ? (
                    <img src={companyLogo} alt={companyName} className={`h-16 w-auto object-contain ${companyCapa ? 'brightness-0 invert' : ''}`} referrerPolicy="no-referrer" />
                  ) : (
                    <div className={`w-48 h-16 rounded-2xl flex items-center justify-center font-black text-xl italic tracking-tighter ${companyCapa ? 'bg-white/20 text-white' : 'bg-primary/10 text-primary'}`}>
                      {companyName}
                    </div>
                  )}
                  <p className={`text-[10px] font-black uppercase tracking-[0.3em] ${companyCapa ? 'text-white/80' : 'text-primary/60'}`}>Soluções em Tecnologia</p>
                </div>
                <div className="text-right space-y-1">
                  <p className={`text-[10px] font-black uppercase tracking-widest ${companyCapa ? 'text-white/80' : 'text-on-surface-variant'}`}>Proposta Comercial</p>
                  <p className={`text-2xl font-black ${companyCapa ? 'text-white' : 'text-primary'}`}>#{quote.id.slice(-6).toUpperCase()}</p>
                  <p className={`text-xs ${companyCapa ? 'text-white/60' : 'text-on-surface-variant'}`}>{new Date(quote.createdAt!).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
                </div>
              </div>

              <div className="relative z-10 space-y-8">
                <div className="space-y-4">
                  <h1 className={`text-6xl font-black leading-none tracking-tighter uppercase ${companyCapa ? 'text-white' : 'text-on-surface'}`}>
                    {quote.titulo}
                  </h1>
                  <div className={`w-24 h-2 ${companyCapa ? 'bg-white' : 'bg-primary'}`} />
                </div>
                
                <div className="space-y-4 pt-8">
                  <p className={`text-xs font-black uppercase tracking-widest ${companyCapa ? 'text-white/80' : 'text-on-surface-variant'}`}>Preparado para:</p>
                  <div className="flex items-center gap-6">
                    <div className={`w-20 h-20 rounded-3xl flex items-center justify-center font-black text-3xl ${companyCapa ? 'bg-white/20 text-white' : 'bg-surface-container-highest text-primary'}`}>
                      {entityName.charAt(0)}
                    </div>
                    <div className="space-y-1">
                      <h2 className={`text-3xl font-black uppercase tracking-tight ${companyCapa ? 'text-white' : 'text-on-surface'}`}>{entityName}</h2>
                      <div className={`flex items-center gap-4 text-sm ${companyCapa ? 'text-white/80' : 'text-on-surface-variant'}`}>
                        <span className="flex items-center gap-1.5"><Mail size={14} /> {entityEmail}</span>
                        <span className="flex items-center gap-1.5"><Phone size={14} /> {entityPhone}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="relative z-10 grid grid-cols-3 gap-12 pt-16">
                <div className="space-y-2">
                  <ShieldCheck className={companyCapa ? 'text-white' : 'text-primary'} size={32} />
                  <h4 className="text-[10px] font-black uppercase tracking-widest">Segurança</h4>
                  <p className={`text-xs ${companyCapa ? 'text-white/80' : 'text-on-surface-variant'}`}>Sistemas robustos e certificados.</p>
                </div>
                <div className="space-y-2">
                  <Zap className={companyCapa ? 'text-white' : 'text-primary'} size={32} />
                  <h4 className="text-[10px] font-black uppercase tracking-widest">Agilidade</h4>
                  <p className={`text-xs ${companyCapa ? 'text-white/80' : 'text-on-surface-variant'}`}>Implementação rápida e eficiente.</p>
                </div>
                <div className="space-y-2">
                  <Award className={companyCapa ? 'text-white' : 'text-primary'} size={32} />
                  <h4 className="text-[10px] font-black uppercase tracking-widest">Qualidade</h4>
                  <p className={`text-xs ${companyCapa ? 'text-white/80' : 'text-on-surface-variant'}`}>Equipamentos de alta performance.</p>
                </div>
              </div>
            </section>

            {/* Page 2: About & Solution */}
            <section className="space-y-12 pt-16">
              <div className="grid grid-cols-2 gap-16">
                <div className="space-y-6">
                  <div className="flex items-center gap-3 text-primary">
                    <Building2 size={24} />
                    <h3 className="text-lg font-black uppercase tracking-widest">Sobre a Empresa</h3>
                  </div>
                  <p className="text-sm text-on-surface-variant leading-relaxed text-justify">
                    {quote.sobreEmpresa || companyConfig?.sobreEmpresa || 'Somos uma empresa dedicada a fornecer as melhores soluções tecnológicas para nossos clientes, focando em inovação, segurança e eficiência operacional.'}
                  </p>
                </div>
                <div className="space-y-6">
                  <div className="flex items-center gap-3 text-primary">
                    <Zap size={24} />
                    <h3 className="text-lg font-black uppercase tracking-widest">Nossos Diferenciais</h3>
                  </div>
                  <p className="text-sm text-on-surface-variant leading-relaxed text-justify">
                    {quote.diferenciais || companyConfig?.diferenciais || 'Nosso compromisso é com o resultado do cliente, oferecendo suporte técnico 24/7, garantia estendida e treinamento especializado para todas as soluções implementadas.'}
                  </p>
                </div>
              </div>

              <div className="p-12 bg-primary/5 rounded-[40px] border border-primary/10 space-y-6">
                <div className="flex items-center gap-3 text-primary">
                  <AlertCircle size={24} />
                  <h3 className="text-lg font-black uppercase tracking-widest">Solução Proposta</h3>
                </div>
                <p className="text-lg font-medium text-on-surface leading-relaxed italic">
                  "{quote.solucaoProposta || 'A solução apresentada visa otimizar os processos atuais, garantindo maior controle e segurança para sua organização.'}"
                </p>
              </div>
            </section>

            {/* Page 3: Products */}
            <section className="space-y-12 pt-16">
              <div className="flex items-center gap-3 text-primary">
                <Package size={24} />
                <h3 className="text-lg font-black uppercase tracking-widest">Produtos e Equipamentos</h3>
              </div>
              
              <div className="space-y-8">
                {quote.itens.map((item, idx) => (
                  <div key={idx} className="flex gap-8 items-start p-6 bg-gray-50 rounded-3xl border border-gray-100">
                    <div className="w-40 h-40 rounded-2xl bg-white border border-gray-200 overflow-hidden flex items-center justify-center shrink-0 shadow-sm">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.nome} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <Package size={48} className="text-gray-200" />
                      )}
                    </div>
                    <div className="flex-1 space-y-4">
                      <div className="flex justify-between items-start">
                        <h4 className="text-xl font-black text-on-surface uppercase tracking-tight">{item.nome}</h4>
                        <span className="px-3 py-1 bg-primary text-white rounded-full text-[10px] font-black uppercase tracking-widest">Qtd: {item.quantidade}</span>
                      </div>
                      <div className="space-y-2">
                        <p className="text-xs text-on-surface-variant leading-relaxed">{item.descricao || 'Descrição detalhada do produto não informada.'}</p>
                        {item.beneficios && (
                          <div className="pt-2">
                            <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-1">Benefícios:</p>
                            <p className="text-xs text-on-surface-variant italic">{item.beneficios}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Page 4: Financials & Terms */}
            <section className="space-y-12 pt-16 pb-16">
              <div className="flex items-center gap-3 text-primary">
                <DollarSign size={24} />
                <h3 className="text-lg font-black uppercase tracking-widest">Investimento e Condições</h3>
              </div>

              <div className="overflow-hidden rounded-3xl border border-gray-200">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Item</th>
                      <th className="px-6 py-4 text-center text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Qtd</th>
                      <th className="px-6 py-4 text-right text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Unitário</th>
                      <th className="px-6 py-4 text-right text-[10px] font-black uppercase tracking-widest text-on-surface-variant">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {quote.itens.map((item, idx) => (
                      <tr key={idx}>
                        <td className="px-6 py-4 text-sm font-bold text-on-surface">{item.nome}</td>
                        <td className="px-6 py-4 text-center text-sm">{item.quantidade}</td>
                        <td className="px-6 py-4 text-right text-sm">R$ {item.valorUnitario.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                        <td className="px-6 py-4 text-right text-sm font-bold">R$ {item.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                      </tr>
                    ))}
                    <tr className="bg-primary/5">
                      <td colSpan={3} className="px-6 py-6 text-right text-sm font-black uppercase tracking-widest text-primary">Total do Investimento</td>
                      <td className="px-6 py-6 text-right text-2xl font-black text-primary">R$ {quote.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="grid grid-cols-2 gap-8">
                <div className="p-8 bg-gray-50 rounded-3xl space-y-4 border border-gray-100">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Condições Comerciais</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                      <span className="text-xs text-on-surface-variant">Forma de Pagamento:</span>
                      <span className="text-xs font-bold text-on-surface">{quote.formaPagamento || 'A combinar'}</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                      <span className="text-xs text-on-surface-variant">Prazo de Entrega:</span>
                      <span className="text-xs font-bold text-on-surface">{quote.prazoEntrega || 'Imediato'}</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                      <span className="text-xs text-on-surface-variant">Validade da Proposta:</span>
                      <span className="text-xs font-bold text-on-surface">{quote.validadeProposta || '10 dias'}</span>
                    </div>
                  </div>
                </div>
                <div className="p-8 bg-gray-50 rounded-3xl space-y-4 border border-gray-100">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Observações</h4>
                  <p className="text-xs text-on-surface-variant leading-relaxed">
                    {quote.observacoes || 'Esta proposta está sujeita a análise de crédito e disponibilidade de estoque. Os valores podem sofrer alterações sem aviso prévio.'}
                  </p>
                </div>
              </div>

              <div className="pt-16 grid grid-cols-2 gap-32">
                <div className="border-t border-on-surface pt-4 text-center">
                  <p className="text-xs font-bold text-on-surface uppercase tracking-widest">{companyName}</p>
                  <p className="text-[10px] text-on-surface-variant uppercase">Departamento Comercial</p>
                </div>
                <div className="border-t border-on-surface pt-4 text-center">
                  <p className="text-xs font-bold text-on-surface uppercase tracking-widest">{entityName}</p>
                  <p className="text-[10px] text-on-surface-variant uppercase">Aceite do Cliente</p>
                </div>
              </div>
            </section>

            {/* Footer Info */}
            <footer className="pt-16 border-t border-gray-100 flex justify-between items-center text-[10px] text-on-surface-variant uppercase tracking-widest font-black">
              <div className="flex items-center gap-6">
                <span className="flex items-center gap-1.5"><Globe size={12} /> {companyWebsite}</span>
                <span className="flex items-center gap-1.5"><MapPin size={12} /> {companyLocation}</span>
              </div>
              <p>© 2026 {companyName} - Todos os direitos reservados</p>
            </footer>
          </div>
        </div>
      </div>
    </div>
  );
}
