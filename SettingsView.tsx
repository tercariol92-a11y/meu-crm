import React, { useState } from 'react';
import { Building2, Users, Settings as SettingsIcon, ShieldAlert } from 'lucide-react';
import CompanySettings from './comercial/CompanySettings';
import EmployeeList from './comercial/EmployeeList';
import { motion, AnimatePresence } from 'framer-motion';
import { User } from '../types';

type SettingsTab = 'empresa' | 'usuarios';

interface SettingsViewProps {
  user: User;
}

export default function SettingsView({ user }: SettingsViewProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>('empresa');

  const isAdmin = user.role === 'admin';

  const tabs = [
    { id: 'empresa', label: 'Dados da Empresa', icon: Building2 },
    ...(isAdmin ? [{ id: 'usuarios', label: 'Gestão de Usuários', icon: Users }] : []),
  ];

  return (
    <div className="min-h-screen bg-surface">
      <div className="p-8 max-w-6xl mx-auto space-y-8">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-3 text-primary">
            <SettingsIcon size={32} strokeWidth={2.5} />
            <h1 className="text-3xl font-black text-on-surface uppercase tracking-tighter">Configurações do Sistema</h1>
          </div>
          <p className="text-on-surface-variant text-sm ml-11">Gerencie as informações da sua empresa e os acessos dos usuários.</p>
        </div>

        {/* Tabs Navigation */}
        <div className="flex items-center gap-2 p-1.5 bg-surface-container-high rounded-2xl w-fit">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as SettingsTab)}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-surface-container-lowest text-primary shadow-sm'
                  : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-highest/50'
              }`}
            >
              <tab.icon size={18} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="bg-surface-container-lowest rounded-[32px] border border-surface-container-high shadow-sm overflow-hidden min-h-[600px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {activeTab === 'empresa' ? (
                <div className="p-0">
                  <CompanySettings />
                </div>
              ) : isAdmin ? (
                <div className="p-0">
                  <EmployeeList />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-[400px] text-on-surface-variant gap-4">
                  <ShieldAlert size={48} className="opacity-20" />
                  <p className="font-bold uppercase tracking-widest text-sm">Acesso Restrito a Administradores</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
