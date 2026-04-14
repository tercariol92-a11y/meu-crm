import React, { useState, useEffect } from 'react';
import { 
  X, 
  Save, 
  Loader2, 
  CheckCircle2, 
  Building2, 
  Wrench, 
  AlertCircle,
  FileText,
  Camera,
  Calendar,
  Clock,
  PlusCircle
} from 'lucide-react';
import { User, Chamado, Unidade, EquipamentoCliente } from '../../types';
import { databaseService } from '../../services/databaseService';
import { motion } from 'framer-motion';

interface CustomerTicketFormProps {
  user: User;
  onCancel: () => void;
  onSuccess: () => void;
}

export default function CustomerTicketForm({ user, onCancel, onSuccess }: CustomerTicketFormProps) {
  const [unidades, setUnidades] = useState<Unidade[]>([]);
  const [equipamentos, setEquipamentos] = useState<EquipamentoCliente[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const [formData, setFormData] = useState<Partial<Chamado>>({
    titulo: '',
    descricao: '',
    prioridade: 'media',
    status: 'aberto',
    tipoAtendimento: 'Remoto',
    clienteId: user.clienteId,
    unidadeId: '',
    equipamentoClienteId: '',
  });

  useEffect(() => {
    const loadFormData = async () => {
      if (!user.clienteId) return;
      try {
        const [unidadesData, equipamentosData] = await Promise.all([
          databaseService.getUnidadesByCliente(user.clienteId),
          databaseService.getEquipamentosByCliente(user.clienteId)
        ]);
        setUnidades(unidadesData || []);
        setEquipamentos(equipamentosData || []);
      } catch (err) {
        console.error('Error loading form data:', err);
      } finally {
        setLoading(false);
      }
    };
    loadFormData();
  }, [user.clienteId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.unidadeId || !formData.titulo) {
      setMessage({ type: 'error', text: 'Preencha os campos obrigatórios.' });
      return;
    }

    setIsSaving(true);
    setMessage(null);

    try {
      await databaseService.createChamado(formData as any);
      setMessage({ type: 'success', text: 'Chamado aberto com sucesso!' });
      setTimeout(() => {
        onSuccess();
      }, 1500);
    } catch (err) {
      console.error('Error creating ticket:', err);
      setMessage({ type: 'error', text: 'Erro ao abrir chamado. Tente novamente.' });
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 flex justify-center">
        <Loader2 className="animate-spin text-primary" size={48} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tight text-on-surface">Novo Chamado</h1>
          <p className="text-sm text-on-surface-variant font-medium">Descreva o problema para que possamos ajudar.</p>
        </div>
        <button
          onClick={onCancel}
          className="p-3 hover:bg-surface-container-high rounded-full transition-colors"
        >
          <X size={24} />
        </button>
      </header>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-surface-container-low p-8 rounded-[40px] border border-surface-container-high shadow-sm space-y-8">
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-primary">
                <FileText size={18} />
                <h3 className="text-xs font-black uppercase tracking-widest">Informações do Chamado</h3>
              </div>
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Título do Problema</label>
                  <input
                    required
                    type="text"
                    className="w-full px-6 py-4 bg-surface-container-highest/30 border border-surface-container-high rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                    value={formData.titulo}
                    onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                    placeholder="Ex: Catraca não libera acesso"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Descrição Detalhada</label>
                  <textarea
                    required
                    rows={6}
                    className="w-full px-6 py-4 bg-surface-container-highest/30 border border-surface-container-high rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all resize-none"
                    value={formData.descricao}
                    onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                    placeholder="Descreva o que está acontecendo, erros exibidos, etc."
                  />
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex items-center gap-2 text-primary">
                <Camera size={18} />
                <h3 className="text-xs font-black uppercase tracking-widest">Anexos (Opcional)</h3>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <button
                  type="button"
                  className="aspect-square rounded-2xl border-2 border-dashed border-surface-container-high flex flex-col items-center justify-center gap-2 text-on-surface-variant hover:border-primary hover:text-primary transition-all group"
                >
                  <PlusCircle size={24} className="group-hover:scale-110 transition-transform" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Adicionar Foto</span>
                </button>
              </div>
            </section>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-surface-container-low p-8 rounded-[40px] border border-surface-container-high shadow-sm space-y-6">
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-primary">
                <Building2 size={18} />
                <h3 className="text-xs font-black uppercase tracking-widest">Localização</h3>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Unidade / Filial</label>
                <select
                  required
                  className="w-full px-6 py-4 bg-surface-container-highest/30 border border-surface-container-high rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all appearance-none"
                  value={formData.unidadeId}
                  onChange={(e) => setFormData({ ...formData, unidadeId: e.target.value })}
                >
                  <option value="">Selecione a unidade</option>
                  {unidades.map(u => (
                    <option key={u.id} value={u.id}>{u.nome}</option>
                  ))}
                </select>
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex items-center gap-2 text-primary">
                <Wrench size={18} />
                <h3 className="text-xs font-black uppercase tracking-widest">Equipamento</h3>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Equipamento com Problema</label>
                <select
                  className="w-full px-6 py-4 bg-surface-container-highest/30 border border-surface-container-high rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all appearance-none"
                  value={formData.equipamentoClienteId}
                  onChange={(e) => setFormData({ ...formData, equipamentoClienteId: e.target.value })}
                >
                  <option value="">Selecione o equipamento (opcional)</option>
                  {equipamentos
                    .filter(e => !formData.unidadeId || e.unidadeId === formData.unidadeId)
                    .map(e => (
                      <option key={e.id} value={e.id}>{e.tipo} - {e.modelo} ({e.numeroSerie})</option>
                    ))}
                </select>
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex items-center gap-2 text-primary">
                <AlertCircle size={18} />
                <h3 className="text-xs font-black uppercase tracking-widest">Prioridade</h3>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['baixa', 'media', 'alta'] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setFormData({ ...formData, prioridade: p })}
                    className={`py-3 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${
                      formData.prioridade === p 
                        ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20' 
                        : 'bg-surface-container-highest/20 border-surface-container-high text-on-surface-variant hover:border-primary/50'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </section>

            {message && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`p-4 rounded-2xl text-xs font-bold flex items-center gap-2 ${
                  message.type === 'success' ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-red-100 text-red-700 border border-red-200'
                }`}
              >
                {message.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                {message.text}
              </motion.div>
            )}

            <button
              type="submit"
              disabled={isSaving}
              className="w-full py-4 bg-primary text-white rounded-[24px] font-black uppercase tracking-widest text-xs hover:bg-primary/90 transition-all shadow-xl shadow-primary/20 disabled:opacity-50 flex items-center justify-center gap-3"
            >
              {isSaving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
              Abrir Chamado
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
