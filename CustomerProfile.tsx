import React, { useState } from 'react';
import { 
  User, 
  Mail, 
  Building2, 
  Phone, 
  MapPin, 
  Shield, 
  Save, 
  Loader2, 
  CheckCircle2, 
  AlertCircle,
  Key,
  Globe,
  FileText
} from 'lucide-react';
import { User as UserType, Cliente } from '../../types';
import { databaseService } from '../../services/databaseService';
import { motion } from 'framer-motion';

interface CustomerProfileProps {
  user: UserType;
  clienteData?: Cliente;
}

export default function CustomerProfile({ user, clienteData }: CustomerProfileProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const handleResetPassword = async () => {
    if (!user.email) return;
    try {
      await databaseService.resetUserPassword(user.email);
      setMessage({ type: 'success', text: 'Email de redefinição enviado com sucesso!' });
    } catch (err) {
      console.error('Error resetting password:', err);
      setMessage({ type: 'error', text: 'Erro ao enviar email de redefinição.' });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tight text-on-surface">Meu Perfil</h1>
          <p className="text-sm text-on-surface-variant font-medium">Gerencie suas informações e segurança.</p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <section className="bg-surface-container-low p-8 rounded-[40px] border border-surface-container-high shadow-sm space-y-8">
            <div className="flex items-center gap-2 text-primary">
              <User size={18} />
              <h3 className="text-xs font-black uppercase tracking-widest">Informações do Usuário</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Nome Completo</label>
                <div className="w-full px-6 py-4 bg-surface-container-highest/20 border border-surface-container-high rounded-2xl text-sm font-bold text-on-surface flex items-center gap-3">
                  <User size={16} className="text-primary" />
                  {user.displayName || 'Não informado'}
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Email de Acesso</label>
                <div className="w-full px-6 py-4 bg-surface-container-highest/20 border border-surface-container-high rounded-2xl text-sm font-bold text-on-surface flex items-center gap-3">
                  <Mail size={16} className="text-primary" />
                  {user.email}
                </div>
              </div>
            </div>
          </section>

          <section className="bg-surface-container-low p-8 rounded-[40px] border border-surface-container-high shadow-sm space-y-8">
            <div className="flex items-center gap-2 text-primary">
              <Building2 size={18} />
              <h3 className="text-xs font-black uppercase tracking-widest">Dados da Empresa</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Razão Social / Nome Fantasia</label>
                <div className="w-full px-6 py-4 bg-surface-container-highest/20 border border-surface-container-high rounded-2xl text-sm font-bold text-on-surface flex items-center gap-3">
                  <Building2 size={16} className="text-primary" />
                  {clienteData?.nomeFantasia || 'Não informado'}
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">CNPJ / CPF</label>
                <div className="w-full px-6 py-4 bg-surface-container-highest/20 border border-surface-container-high rounded-2xl text-sm font-bold text-on-surface flex items-center gap-3">
                  <FileText size={16} className="text-primary" />
                  {clienteData?.cnpj || 'Não informado'}
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Telefone / WhatsApp</label>
                <div className="w-full px-6 py-4 bg-surface-container-highest/20 border border-surface-container-high rounded-2xl text-sm font-bold text-on-surface flex items-center gap-3">
                  <Phone size={16} className="text-primary" />
                  {clienteData?.celularWhatsapp || 'Não informado'}
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant ml-1">Cidade / Estado</label>
                <div className="w-full px-6 py-4 bg-surface-container-highest/20 border border-surface-container-high rounded-2xl text-sm font-bold text-on-surface flex items-center gap-3">
                  <MapPin size={16} className="text-primary" />
                  {clienteData?.cidade ? `${clienteData.cidade} - ${clienteData.estado}` : 'Não informado'}
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="space-y-8">
          <section className="bg-surface-container-low p-8 rounded-[40px] border border-surface-container-high shadow-sm space-y-6">
            <div className="flex items-center gap-2 text-primary">
              <Shield size={18} />
              <h3 className="text-xs font-black uppercase tracking-widest">Segurança</h3>
            </div>
            <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest leading-relaxed">
              Para sua segurança, recomendamos a troca periódica de sua senha.
            </p>
            <button
              onClick={handleResetPassword}
              className="w-full py-4 bg-surface-container-highest/30 text-primary border border-primary/20 rounded-[24px] font-black uppercase tracking-widest text-xs hover:bg-primary/5 transition-all flex items-center justify-center gap-3"
            >
              <Key size={20} />
              Redefinir Senha
            </button>
          </section>

          {message && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`p-6 rounded-[32px] text-xs font-bold flex items-center gap-3 ${
                message.type === 'success' ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-red-100 text-red-700 border border-red-200'
              }`}
            >
              {message.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
              {message.text}
            </motion.div>
          )}

          <section className="bg-primary/5 border border-primary/20 p-8 rounded-[40px] space-y-4">
            <div className="flex items-center gap-2 text-primary">
              <Globe size={18} />
              <h3 className="text-xs font-black uppercase tracking-widest">Suporte Mundo Tech</h3>
            </div>
            <p className="text-xs text-on-surface-variant font-medium leading-relaxed">
              Precisa de ajuda com seus dados cadastrais? Entre em contato com nossa central de atendimento.
            </p>
            <div className="pt-2">
              <p className="text-[10px] font-black uppercase tracking-widest text-primary">WhatsApp Suporte</p>
              <p className="text-sm font-black text-on-surface">(11) 99999-9999</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
