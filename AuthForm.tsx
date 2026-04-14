import { useState, FormEvent } from 'react';
import { databaseService } from '../services/databaseService';
import { LogIn, UserPlus, Mail, Lock, AlertCircle, Chrome } from 'lucide-react';
import { useCompanyConfig } from '../hooks/useCompanyConfig';

interface AuthFormProps {
  onSuccess: (user: any) => void;
}

export default function AuthForm({ onSuccess }: AuthFormProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nome, setNome] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { companyConfig } = useCompanyConfig();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isLogin) {
        const user = await databaseService.signInWithEmail(email, password);
        if (user) onSuccess(user);
      } else {
        const user = await databaseService.signUpWithEmail(email, password, nome);
        if (user) {
          setError("Conta criada com sucesso!");
          setIsLogin(true);
        }
      }
    } catch (err: any) {
      console.error("Auth error details:", {
        code: err.code,
        message: err.message,
        email: email,
        isLogin: isLogin
      });
      let message = "Ocorreu um erro na autenticação.";
      
      if (err.code === 'auth/invalid-credential') {
        message = "E-mail ou senha incorretos.";
      } else if (err.code === 'auth/user-not-found') {
        message = "Usuário não encontrado.";
      } else if (err.code === 'auth/wrong-password') {
        message = "Senha incorreta.";
      } else if (err.code === 'auth/email-already-in-use') {
        message = "Este e-mail já está em uso.";
      } else if (err.code === 'auth/weak-password') {
        message = "A senha deve ter pelo menos 6 caracteres.";
      } else if (err.code === 'auth/too-many-requests') {
        message = "Muitas tentativas falhas. Tente novamente mais tarde.";
      } else if (err.code === 'auth/popup-closed-by-user') {
        message = "O login com Google foi cancelado.";
      } else if (err.code === 'auth/operation-not-allowed') {
        message = "O provedor de autenticação não está ativado no Console do Firebase. Por favor, ative 'E-mail/Senha' e 'Google' nas configurações de Authentication.";
      } else if (err.message) {
        message = err.message;
      }
      
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const user = await databaseService.signInWithGoogle();
      if (user) onSuccess(user);
    } catch (err: any) {
      console.error("Google login error:", err);
      let message = "Erro ao entrar com Google.";
      
      if (err.code === 'auth/popup-closed-by-user') {
        message = "O login com Google foi cancelado.";
      } else if (err.code === 'auth/unauthorized-domain') {
        message = "Este domínio não está autorizado para login com Google.";
      } else if (err.code === 'auth/operation-not-allowed') {
        message = "O provedor de autenticação não está ativado no Console do Firebase. Por favor, ative 'E-mail/Senha' e 'Google' nas configurações de Authentication.";
      } else if (err.message) {
        message = err.message;
      }
      
      setError(message);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-8 p-8 bg-surface-container-lowest rounded-2xl shadow-xl border border-surface-container-high animate-in fade-in zoom-in duration-300">
      <div className="text-center space-y-4">
        <div className="flex justify-center">
          <img 
            src={companyConfig?.logoUrl || "https://www.mundotechequipamentos.com.br/wp-content/uploads/2022/08/pic-logomarca-mundo-tech-neutra-preta-v1.png"} 
            alt="Logo" 
            className="h-12 w-auto object-contain"
            referrerPolicy="no-referrer"
          />
        </div>
        <p className="text-xs tracking-[0.3em] uppercase font-bold text-on-secondary-container">{companyConfig?.nome || 'MUNDO TECH'}</p>
      </div>

      <div className="flex p-1 bg-surface-container-high rounded-xl">
        <button
          onClick={() => setIsLogin(true)}
          className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${isLogin ? 'bg-primary text-white shadow-md' : 'text-on-surface-variant hover:bg-surface-container-highest'}`}
        >
          Entrar
        </button>
        <button
          onClick={() => setIsLogin(false)}
          className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${!isLogin ? 'bg-primary text-white shadow-md' : 'text-on-surface-variant hover:bg-surface-container-highest'}`}
        >
          Cadastrar
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {!isLogin && (
          <div className="space-y-1 animate-in slide-in-from-top-2">
            <label className="text-[10px] font-black uppercase text-on-surface-variant ml-1">Nome Completo</label>
            <div className="relative">
              <UserPlus className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" size={18} />
              <input
                type="text"
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-surface border border-surface-container-highest rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-sm"
                placeholder="Seu nome completo"
              />
            </div>
          </div>
        )}

        <div className="space-y-1">
          <label className="text-[10px] font-black uppercase text-on-surface-variant ml-1">E-mail</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" size={18} />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-surface border border-surface-container-highest rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-sm"
              placeholder="seu@email.com"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-black uppercase text-on-surface-variant ml-1">Senha</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" size={18} />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-surface border border-surface-container-highest rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-sm"
              placeholder="••••••••"
            />
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 bg-error-container text-on-error-container rounded-lg text-xs font-medium animate-in slide-in-from-top-2">
            <AlertCircle size={14} />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-primary text-white font-black uppercase tracking-widest rounded-xl hover:opacity-90 transition-all shadow-lg shadow-primary/20 disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {loading ? (
            <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              {isLogin ? <LogIn size={18} /> : <UserPlus size={18} />}
              {isLogin ? 'Entrar no Sistema' : 'Criar minha Conta'}
            </>
          )}
        </button>
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-surface-container-highest"></div>
        </div>
        <div className="relative flex justify-center text-[10px] uppercase font-black text-on-surface-variant">
          <span className="bg-surface-container-lowest px-4">Ou continue com</span>
        </div>
      </div>

      <button
        onClick={handleGoogleLogin}
        className="w-full py-3 bg-surface border border-surface-container-highest text-on-surface font-bold rounded-xl hover:bg-surface-container-high transition-all flex items-center justify-center gap-3 shadow-sm"
      >
        <Chrome size={18} className="text-primary" />
        <span className="text-sm">Google Account</span>
      </button>

      <p className="text-center text-[10px] text-on-surface-variant uppercase font-bold tracking-tight">
        Ao entrar, você concorda com nossos <br />
        <span className="text-primary cursor-pointer hover:underline">Termos de Uso</span> e <span className="text-primary cursor-pointer hover:underline">Privacidade</span>.
      </p>
    </div>
  );
}
