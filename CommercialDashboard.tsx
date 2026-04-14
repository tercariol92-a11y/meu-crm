import React, { useState, useEffect, useMemo } from 'react';
import { Lead, Proposta, MotivoPerda } from '../../types';
import { databaseService } from '../../services/databaseService';
import { 
  Users, 
  FileText, 
  CheckCircle2, 
  TrendingUp, 
  DollarSign, 
  XCircle,
  BarChart3,
  PieChart as PieChartIcon,
  ArrowUpRight,
  ArrowDownRight,
  Calendar
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';
import { motion } from 'framer-motion';

interface CommercialDashboardProps {
  userId: string;
}

import { onSnapshot, collection } from 'firebase/firestore';
import { db } from '../../firebase';

export default function CommercialDashboard({ userId }: CommercialDashboardProps) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [quotes, setQuotes] = useState<Proposta[]>([]);
  const [lossReasons, setLossReasons] = useState<MotivoPerda[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    
    // Real-time listeners
    const unsubLeads = onSnapshot(collection(db, 'leads'), (snapshot) => {
      const leadsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Lead));
      setLeads(leadsData);
      setLoading(false);
    }, (error) => {
      console.error('Error listening to leads:', error);
      setLoading(false);
    });

    const unsubQuotes = onSnapshot(collection(db, 'propostas'), (snapshot) => {
      const quotesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Proposta));
      setQuotes(quotesData);
    });

    const unsubReasons = onSnapshot(collection(db, 'motivos_perda'), (snapshot) => {
      const reasonsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MotivoPerda));
      setLossReasons(reasonsData);
    });

    const unsubUsers = onSnapshot(collection(db, 'usuarios'), (snapshot) => {
      const usersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setUsers(usersData);
    });

    return () => {
      unsubLeads();
      unsubQuotes();
      unsubReasons();
      unsubUsers();
    };
  }, []);

  const stats = useMemo(() => {
    const totalLeads = leads.length;
    const leadsThisMonth = leads.filter(l => {
      const date = new Date(l.createdAt!);
      const now = new Date();
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    }).length;

    const closedLeads = leads.filter(l => l.status === 'Fechado');
    const totalSalesValue = closedLeads.reduce((acc, l) => acc + (l.valorEstimado || 0), 0);
    
    const conversionRate = totalLeads > 0 ? (closedLeads.length / totalLeads) * 100 : 0;

    return {
      totalLeads,
      leadsThisMonth,
      closedLeads: closedLeads.length,
      totalSalesValue,
      conversionRate
    };
  }, [leads]);

  const topSellers = useMemo(() => {
    const closedLeads = leads.filter(l => l.status === 'Fechado');
    const sellerStats: Record<string, { name: string, sales: number, value: number }> = {};

    closedLeads.forEach(lead => {
      if (!lead.responsavelId) return;
      const user = users.find(u => u.id === lead.responsavelId);
      const sellerName = user?.nome || 'Desconhecido';
      
      if (!sellerStats[lead.responsavelId]) {
        sellerStats[lead.responsavelId] = {
          name: sellerName,
          sales: 0,
          value: 0
        };
      }
      
      sellerStats[lead.responsavelId].sales += 1;
      sellerStats[lead.responsavelId].value += (lead.valorEstimado || 0);
    });

    return Object.values(sellerStats)
      .sort((a, b) => b.value - a.value)
      .slice(0, 3);
  }, [leads, users]);

  const funnelData = [
    { name: 'Total Leads', value: leads.length },
    { name: 'Em Contato', value: leads.filter(l => ['Em contato', 'Qualificado', 'Proposta enviada', 'Negociação', 'Fechado'].includes(l.status)).length },
    { name: 'Qualificados', value: leads.filter(l => ['Qualificado', 'Proposta enviada', 'Negociação', 'Fechado'].includes(l.status)).length },
    { name: 'Propostas', value: leads.filter(l => ['Proposta enviada', 'Negociação', 'Fechado'].includes(l.status)).length },
    { name: 'Negociação', value: leads.filter(l => ['Negociação', 'Fechado'].includes(l.status)).length },
    { name: 'Fechado', value: leads.filter(l => l.status === 'Fechado').length },
  ];

  const lossReasonsChartData = useMemo(() => {
    if (lossReasons.length === 0) {
      return [
        { name: 'Preço', value: 40 },
        { name: 'Concorrência', value: 30 },
        { name: 'Prazo', value: 20 },
        { name: 'Outros', value: 10 },
      ];
    }
    
    // Count occurrences of each loss reason in leads
    const counts: Record<string, number> = {};
    leads.filter(l => l.status === 'Perdido').forEach(lead => {
      const reasonId = lead.motivoPerdaId;
      const reason = lossReasons.find(r => r.id === reasonId);
      const reasonName = reason?.nome || 'Outros';
      counts[reasonName] = (counts[reasonName] || 0) + 1;
    });

    const data = Object.entries(counts).map(([name, value]) => ({ name, value }));
    return data.length > 0 ? data : [
      { name: 'Preço', value: 40 },
      { name: 'Concorrência', value: 30 },
      { name: 'Prazo', value: 20 },
      { name: 'Outros', value: 10 },
    ];
  }, [leads, lossReasons]);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#4ade80'];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const pendingValue = leads
    .filter(l => !['Fechado', 'Perdido'].includes(l.status))
    .reduce((acc, l) => acc + (l.valorEstimado || 0), 0);

  return (
    <div className="p-6 space-y-6 overflow-y-auto custom-scrollbar h-[calc(100vh-64px)]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tight text-on-surface">Dashboard Comercial</h1>
          <p className="text-sm text-on-surface-variant">Análise detalhada do desempenho de vendas</p>
        </div>
        <div className="flex items-center gap-2 bg-surface-container-low border border-surface-container-high px-4 py-2 rounded-xl">
          <Calendar size={16} className="text-primary" />
          <span className="text-xs font-bold text-on-surface">Março 2026</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Leads do Mês" 
          value={stats.leadsThisMonth} 
          icon={<Users size={20} />} 
          trend="+12%" 
          trendType="up"
        />
        <StatCard 
          title="Propostas Enviadas" 
          value={leads.filter(l => l.status === 'Proposta enviada').length} 
          icon={<FileText size={20} />} 
          trend="+5%" 
          trendType="up"
        />
        <StatCard 
          title="Vendas Fechadas" 
          value={leads.filter(l => l.status === 'Fechado').length} 
          icon={<CheckCircle2 size={20} />} 
          trend="+8%" 
          trendType="up"
        />
        <StatCard 
          title="Taxa de Conversão" 
          value={`${stats.conversionRate.toFixed(1)}%`} 
          icon={<TrendingUp size={20} />} 
          trend="-2%" 
          trendType="down"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-surface-container-low border border-surface-container-high rounded-3xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-black uppercase tracking-widest text-on-surface">Funil de Vendas</h3>
            <BarChart3 size={20} className="text-on-surface-variant" />
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnelData} layout="vertical" margin={{ left: 40 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(0,0,0,0.05)" />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700, fill: 'var(--on-surface-variant)' }}
                />
                <Tooltip 
                  cursor={{ fill: 'rgba(0,0,0,0.02)' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="value" fill="var(--primary)" radius={[0, 8, 8, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pipeline Value */}
        <div className="bg-primary text-white rounded-3xl p-8 shadow-xl shadow-primary/20 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-black/10 rounded-full blur-3xl"></div>
          
          <div className="relative">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80 mb-2">Valor em Negociação</p>
            <h2 className="text-4xl font-black tracking-tighter">
              R$ {pendingValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </h2>
          </div>

          <div className="relative space-y-4">
            <div className="flex items-center justify-between text-xs font-bold border-b border-white/20 pb-2">
              <span className="opacity-80">Ticket Médio</span>
              <span>R$ {(stats.totalSalesValue / (stats.closedLeads || 1)).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex items-center justify-between text-xs font-bold border-b border-white/20 pb-2">
              <span className="opacity-80">Meta Mensal</span>
              <span>R$ 150.000,00</span>
            </div>
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="opacity-80">Atingido</span>
              <span className="bg-white text-primary px-2 py-0.5 rounded-full text-[10px]">
                {((stats.totalSalesValue / 150000) * 100).toFixed(1)}%
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Loss Reasons */}
        <div className="bg-surface-container-low border border-surface-container-high rounded-3xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-black uppercase tracking-widest text-on-surface">Motivos de Perda</h3>
            <PieChartIcon size={20} className="text-on-surface-variant" />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={lossReasonsChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {lossReasonsChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-4">
            {lossReasonsChartData.map((item, i) => (
              <div key={item.name} className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></div>
                <span className="text-[10px] font-bold text-on-surface-variant uppercase">{item.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Sellers */}
        <div className="bg-surface-container-low border border-surface-container-high rounded-3xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-black uppercase tracking-widest text-on-surface">Top Vendedores</h3>
            <TrendingUp size={20} className="text-on-surface-variant" />
          </div>
          <div className="space-y-4">
            {topSellers.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-32 text-on-surface-variant/30">
                <Users size={24} className="mb-2 opacity-20" />
                <p className="text-[10px] font-bold uppercase tracking-widest">Nenhuma venda</p>
              </div>
            ) : (
              topSellers.map((seller, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-2xl bg-surface-container-highest/20">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                      {seller.name?.charAt(0) || '?'}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-on-surface">{seller.name}</p>
                      <p className="text-[10px] text-on-surface-variant">{seller.sales} vendas</p>
                    </div>
                  </div>
                  <p className="text-xs font-black text-primary">R$ {seller.value.toLocaleString('pt-BR')}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, trend, trendType }: { title: string, value: string | number, icon: React.ReactNode, trend: string, trendType: 'up' | 'down' }) {
  return (
    <div className="bg-surface-container-low border border-surface-container-high p-5 rounded-3xl shadow-sm hover:shadow-md transition-all group">
      <div className="flex items-center justify-between mb-4">
        <div className="p-2.5 bg-primary/10 text-primary rounded-2xl group-hover:bg-primary group-hover:text-white transition-all duration-300">
          {icon}
        </div>
        <div className={`flex items-center gap-1 text-[10px] font-black px-2 py-1 rounded-full ${
          trendType === 'up' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
        }`}>
          {trendType === 'up' ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
          {trend}
        </div>
      </div>
      <p className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant mb-1">{title}</p>
      <h3 className="text-2xl font-black tracking-tight text-on-surface">{value}</h3>
    </div>
  );
}
