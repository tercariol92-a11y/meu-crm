export type UserRole = 'admin' | 'tecnico' | 'cliente';

export interface Usuario {
  id: string;
  nome: string;
  email: string;
  role: UserRole;
  clienteId?: string; // Link to the Cliente document for portal users
  createdAt?: string;
  updatedAt?: string;
}

export interface Cliente {
  id: string;
  // 1. Dados da Empresa
  razaoSocial?: string;
  nomeFantasia: string;
  cnpj?: string;
  inscricaoEstadual?: string;
  inscricaoMunicipal?: string;
  tipoPessoa: 'Jurídica' | 'Física';
  status: 'Ativo' | 'Inativo' | 'Bloqueado';
  logoUrl?: string;
  
  // 2. Contato Principal
  responsavelNome?: string;
  responsavelCargo?: string;
  telefoneFixo?: string;
  celularWhatsapp?: string;
  emailPrincipal?: string;
  emailFinanceiro?: string;
  emailTecnico?: string;
  website?: string;
  
  // 3. Endereço
  cep?: string;
  rua?: string;
  numero?: string;
  complemento?: string;
  bairro?: string;
  cidade?: string;
  estado?: string;
  pais: string;
  
  // 4. Dados Comerciais
  origemLead?: string;
  vendedorResponsavel?: string;
  segmento?: string;
  observacoesComerciais?: string;
  possuiContrato: boolean;
  contratoNumero?: string;
  contratoInicio?: string;
  contratoVencimento?: string;
  contratoValorMensal?: number;
  slaAtendimento?: string;
  suporteAtivo: boolean;
  
  // 5. Equipamentos e Estrutura
  usaEquipamento: boolean;
  equipamentoTipo?: string;
  equipamentoMarca?: string;
  equipamentoModelo?: string;
  equipamentoSerie?: string;
  equipamentoQuantidade: number;
  localInstalacao?: string;
  possuiCatraca: boolean;
  possuiFacial: boolean;
  possuiPonto: boolean;
  
  // 6. Software e Integrações
  usaSoftware: boolean;
  softwareNome?: string;
  softwareTipo?: string;
  softwareOrigem?: 'Próprio' | 'Terceiro';
  integraSenior: boolean;
  integraTotvs: boolean;
  integraSecullum: boolean;
  integraOutro?: string;
  observacoesTecnicas?: string;
  
  // 7. Dados Financeiros
  formaPagamento?: string;
  diaVencimento?: number;
  financeiroResponsavel?: string;
  pagadorCpfCnpj?: string;
  banco?: string;
  chavePix?: string;
  inadimplente: boolean;
  
  // 8. Observações Gerais
  observacoesInternas?: string;
  historicoResumido?: string;
  preferenciasAtendimento?: string;
  restricoesTecnicas?: string;

  usuarioId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Unidade {
  id: string;
  clienteId: string;
  nome: string;
  endereco?: string;
  cidade?: string;
  estado?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Tecnico {
  id: string;
  usuarioId: string;
  nome: string;
  fotoUrl?: string;
  especialidade?: string;
  status: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Equipamento {
  id: string;
  unidadeId: string;
  nome: string;
  modelo?: string;
  numeroSerie?: string;
  dataInstalacao?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface EquipamentoCliente {
  id: string;
  clienteId: string;
  unidadeId?: string;
  tipo: 'Placa' | 'Catraca' | 'Relógio de ponto' | 'Facial' | 'Outros';
  nome?: string;
  categoria?: string;
  marca?: string;
  modelo?: string;
  numeroSerie?: string;
  patrimonio?: string;
  quantidade: number;
  localInstalacao?: string;
  observacoesTecnicas?: string;
  dataInstalacao?: string;
  dataProximaPreventiva?: string;
  dataUltimaManutencao?: string;
  tecnicoResponsavelId?: string;
  status: 'Em operação' | 'Em manutenção' | 'Com falha' | 'Parado' | 'Em análise' | 'Aguardando peça' | 'Desativado';
  createdAt?: string;
  updatedAt?: string;
  // Joins
  cliente?: Cliente;
  unidade?: Unidade;
  tecnico?: Tecnico;
}

export interface Produto {
  id: string;
  nome: string;
  descricao?: string;
  categoria: 'Catraca' | 'Facial' | 'Ponto' | 'Software' | 'Outros';
  marca?: string;
  modelo?: string;
  custo?: number;
  margem?: number;
  valorVenda: number;
  codigo?: string;
  codigoBarras?: string;
  ativo: boolean;
  permiteVenda: boolean;
  permiteLocacao?: boolean;
  observacoes?: string;
  imageUrl?: string;
  beneficios?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type ChamadoStatus = 'aberto' | 'em_analise' | 'agendado' | 'em_atendimento' | 'aguardando_cliente' | 'finalizado' | 'cancelado' | 'concluido' | 'aguardando_peca';
export type ChamadoOrigem = 'tecnico' | 'atendimento_interno' | 'portal_do_cliente' | 'whatsapp' | 'telefone';

export interface Chamado {
  id: string;
  protocolo?: string;
  clienteId: string;
  unidadeId: string;
  equipamentoId?: string;
  equipamentoClienteId?: string;
  tecnicoId?: string;
  titulo: string;
  descricao?: string;
  status: ChamadoStatus;
  statusTecnico?: 'a_caminho' | 'no_local' | 'finalizado';
  origem?: ChamadoOrigem;
  abertoPor?: string;
  prioridade: 'baixa' | 'media' | 'alta' | 'critica';
  tipoAtendimento?: 'Remoto' | 'Presencial' | 'Telefone' | 'Corretiva' | 'Preventiva' | 'Instalação' | 'Treinamento' | 'Outro';
  solucaoAplicada?: string;
  observacoesTecnicas?: string;
  checklist?: { item: string; concluido: boolean }[];
  dataInicioAtendimento?: string;
  dataFechamento?: string;
  slaPrazo?: string;
  slaDeadline?: string; // ISO string
  isLate?: boolean;
  reminders?: Reminder[];
  notifications?: Notification[];
  sentToClient?: boolean;
  sentVia?: 'email' | 'whatsapp' | 'both';
  fotos?: string[];
  assinaturaCliente?: string;
  tempoEstimado?: string;
  valorAtendimento?: number;
  localizacao?: {
    lat: number;
    lng: number;
    timestamp?: string;
  };
  createdAt?: string;
  updatedAt?: string;
  // Joins
  cliente?: Cliente;
  unidade?: Unidade;
  tecnico?: Tecnico;
  equipamentoCliente?: EquipamentoCliente;
}

export interface Reminder {
  id: string;
  type: 'abertura' | 'retorno' | 'visita' | 'fechamento';
  dateTime: string;
  responsibleId: string;
  ticketId: string;
  description?: string;
  completed: boolean;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  ticketId?: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  read: boolean;
  createdAt: string;
}

export interface Lead {
  id: string;
  nome: string;
  empresa?: string;
  email?: string;
  telefone?: string;
  whatsapp?: string;
  cidade?: string;
  estado?: string;
  origem?: string;
  interesse?: string;
  responsavelId?: string;
  status: 'Novo' | 'Em contato' | 'Qualificado' | 'Proposta enviada' | 'Negociação' | 'Fechado' | 'Perdido';
  valorEstimado?: number;
  dataFechamento?: string;
  motivoPerdaId?: string;
  observacoes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AcaoComercial {
  id: string;
  leadId?: string;
  clienteId?: string;
  tipo: 'Ligação' | 'Visita' | 'Reunião' | 'Mensagem' | 'Follow-up' | 'Outro';
  titulo?: string;
  descricao: string;
  responsavelId: string;
  data: string;
  dataInicio?: string;
  createdAt?: string;
}

export interface MotivoPerda {
  id: string;
  nome?: string;
  descricao: string;
  ativo: boolean;
  createdAt?: string;
}

export interface AgendaComercial {
  id: string;
  leadId?: string;
  clienteId?: string;
  titulo: string;
  descricao?: string;
  tipo: 'Visita' | 'Ligação' | 'Follow-up' | 'Retorno Proposta' | 'Outro';
  data: string;
  dataHora?: string;
  local?: string;
  status: 'Pendente' | 'Concluído' | 'Cancelado';
  responsavelId: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ItemProposta {
  produtoId: string;
  nome: string;
  quantidade: number;
  valorUnitario: number;
  total: number;
  imageUrl?: string;
  descricao?: string;
  beneficios?: string;
}

export interface Proposta {
  id: string;
  leadId?: string;
  clienteId?: string;
  titulo: string;
  valor: number;
  status: 'Rascunho' | 'Enviado' | 'Aprovado' | 'Recusado' | 'Cancelado';
  itens: ItemProposta[];
  formaPagamento?: string;
  prazoEntrega?: string;
  validadeProposta?: string;
  observacoes?: string;
  solucaoProposta?: string;
  sobreEmpresa?: string;
  diferenciais?: string;
  dataEnvio?: string;
  dataAprovacao?: string;
  vendedorId?: string;
  motivoPerdaId?: string;
  createdAt?: string;
  updatedAt?: string;
  cliente?: Cliente;
  lead?: Lead;
}

export interface Meta {
  id: string;
  mes: number;
  ano: number;
  valorObjetivo: number;
  tipo: 'faturamento' | 'vendas' | 'chamados';
  createdAt?: string;
  updatedAt?: string;
}

export interface User {
  id: string;
  email?: string;
  displayName?: string;
  photoURL?: string;
  role?: UserRole;
  clienteId?: string;
}

export interface ConfiguracaoEmpresa {
  id: string;
  nome: string;
  razaoSocial?: string;
  cnpj?: string;
  logoUrl?: string;
  website?: string;
  email?: string;
  telefone?: string;
  endereco?: string;
  cidade?: string;
  estado?: string;
  sobreEmpresa?: string;
  diferenciais?: string;
  capaUrl?: string;
  updatedAt?: string;
}

export type ViewType = 
  | 'dashboard' 
  | 'comercial-leads' 
  | 'comercial-clientes' 
  | 'crm-clientes'
  | 'clientes'
  | 'comercial-orcamentos' 
  | 'crm-orcamentos'
  | 'comercial-pipeline'
  | 'comercial-motivos-perda'
  | 'comercial-acoes'
  | 'comercial-agenda'
  | 'crm-agenda'
  | 'comercial-dashboard'
  | 'comercial-produtos'
  | 'comercial-configuracao-empresa'
  | 'comercial-funcionarios'
  | 'chamados' 
  | 'tecnicos' 
  | 'equipamentos'
  | 'unidades'
  | 'suporte-dashboard'
  | 'assistencia-tecnica'
  | 'atendimento'
  | 'configuracoes'
  | 'gemini-assistant';

export type ConversationStatus = 
  | 'novo' 
  | 'em_atendimento' 
  | 'aguardando_cliente' 
  | 'aguardando_interno' 
  | 'finalizado' 
  | 'convertido_chamado' 
  | 'convertido_lead';

export interface Conversation {
  id: string;
  contactPhone: string;
  contactName: string;
  leadId?: string;
  clientId?: string;
  unitId?: string;
  equipmentId?: string;
  ticketId?: string;
  channel: 'whatsapp';
  status: ConversationStatus;
  assignedTo?: string;
  lastMessageAt: string;
  lastMessageBody?: string;
  unreadCount: number;
  createdAt: string;
  updatedAt: string;
  // Joins
  client?: Cliente;
  lead?: Lead;
  ticket?: Chamado;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  direction: 'inbound' | 'outbound';
  type: 'text' | 'image' | 'document' | 'audio' | 'template';
  body?: string;
  mediaUrl?: string;
  metaMessageId?: string;
  status: 'sent' | 'delivered' | 'read' | 'failed';
  timestamp: string;
  sender?: string;
}

export interface WhatsAppConfig {
  id: string;
  token: string;
  phoneNumberId: string;
  businessAccountId: string;
  verifyToken: string;
  updatedAt: string;
}

export interface WhatsAppTemplate {
  id: string;
  name: string;
  language: string;
  category: string;
  status: string;
}
