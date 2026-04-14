import React, { useState, useEffect } from 'react';
import { 
  Wrench, 
  Search, 
  Activity, 
  Calendar, 
  History, 
  Loader2, 
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  ClipboardList
} from 'lucide-react';
import { User, EquipamentoCliente } from '../../types';
import { databaseService } from '../../services/databaseService';
import { motion } from 'framer-motion';

interface CustomerEquipmentListProps {
  user: User;
}

export default function CustomerEquipmentList({ user }: CustomerEquipmentListProps) {
  const [equipment, setEquipment] = useState<EquipamentoCliente[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const loadEquipment = async () => {
      if (!user.clienteId) return;
      try {
        const data = await databaseService.getEquipamentosByCliente(user.clienteId);
        setEquipment(data || []);
      } catch (err) {
        console.error('Error loading equipment:', err);
      } finally {
        setLoading(false);
      }
    };
    loadEquipment();
  }, [user.clienteId]);

  const filteredEquipment = equipment.filter(e => 
    e.modelo?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    e.numeroSerie?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.tipo?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tight text-on-surface">Meus Equipamentos</h1>
          <p className="text-sm text-on-surface-variant font-medium">Consulte a estrutura técnica vinculada à sua conta.</p>
        </div>
      </header>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" size={20} />
        <input
          type="text"
          placeholder="Buscar por modelo, tipo ou número de série..."
          className="w-full pl-12 pr-6 py-4 bg-surface-container-low border border-surface-container-high rounded-[24px] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all shadow-sm"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full p-20 flex justify-center">
            <Loader2 className="animate-spin text-primary" size={48} />
          </div>
        ) : filteredEquipment.length === 0 ? (
          <div className="col-span-full p-20 text-center space-y-4">
            <div className="w-20 h-20 bg-surface-container-highest rounded-[32px] flex items-center justify-center mx-auto text-primary/20">
              <Wrench size={40} />
            </div>
            <h3 className="text-xl font-black uppercase tracking-tight text-on-surface">Nenhum equipamento encontrado</h3>
            <p className="text-sm text-on-surface-variant font-medium">Não encontramos equipamentos vinculados à sua conta.</p>
          </div>
        ) : (
          filteredEquipment.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-surface-container-low p-8 rounded-[40px] border border-surface-container-high shadow-sm hover:shadow-md transition-all group"
            >
              <div className="flex items-start justify-between mb-6">
                <div className={`w-14 h-14 rounded-[24px] flex items-center justify-center shadow-lg ${
                  item.status === 'Em operação' ? 'bg-green-100 text-green-600 shadow-green-600/10' :
                  item.status === 'Em manutenção' ? 'bg-orange-100 text-orange-600 shadow-orange-600/10' :
                  'bg-red-100 text-red-600 shadow-red-600/10'
                }`}>
                  <Activity size={24} />
                </div>
                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                  item.status === 'Em operação' ? 'bg-green-100 text-green-600 border-green-200' :
                  item.status === 'Em manutenção' ? 'bg-orange-100 text-orange-600 border-orange-200' :
                  'bg-red-100 text-red-600 border-red-200'
                }`}>
                  {item.status}
                </span>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-1">{item.tipo}</p>
                  <h3 className="text-xl font-black text-on-surface uppercase tracking-tight leading-tight">{item.modelo}</h3>
                  <p className="text-xs font-bold text-on-surface-variant mt-1">S/N: {item.numeroSerie}</p>
                </div>

                <div className="pt-4 border-t border-surface-container-high space-y-3">
                  <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-on-surface-variant">
                    <div className="flex items-center gap-2">
                      <Calendar size={14} className="text-primary" />
                      <span>Última Manutenção</span>
                    </div>
                    <span className="text-on-surface">{item.dataUltimaManutencao ? new Date(item.dataUltimaManutencao).toLocaleDateString('pt-BR') : '-'}</span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-on-surface-variant">
                    <div className="flex items-center gap-2">
                      <History size={14} className="text-primary" />
                      <span>Próxima Preventiva</span>
                    </div>
                    <span className="text-on-surface">{item.dataProximaPreventiva ? new Date(item.dataProximaPreventiva).toLocaleDateString('pt-BR') : '-'}</span>
                  </div>
                </div>

                <button
                  className="w-full mt-4 py-3 bg-surface-container-highest/30 text-on-surface-variant rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-primary/5 hover:text-primary transition-all flex items-center justify-center gap-2"
                >
                  <ClipboardList size={14} />
                  Histórico de Chamados
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
