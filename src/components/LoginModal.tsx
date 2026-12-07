import React, { useEffect, useState } from 'react';
import { X, ShieldCheck, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface LoginModalProps {
  isOpen: boolean;
  onFechar: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onFechar }) => {
  const { signInWithGoogle, isAuthenticated, isConfigured, authError, clearAuthError } = useAuth();
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && isAuthenticated) {
      onFechar();
    }
  }, [isOpen, isAuthenticated, onFechar]);

  if (!isOpen) return null;

  const displayError = localError || authError;

  const handleGoogleLogin = async () => {
    setLocalError(null);
    clearAuthError();
    setLoading(true);

    try {
      await signInWithGoogle();
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Falha ao iniciar login com o Google.');
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        <div className="bg-slate-900 p-6 text-white flex justify-between items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-[10px] font-bold uppercase tracking-wider mb-1 border border-indigo-400/30">
              <ShieldCheck className="w-3 h-3" />
              Autenticação Segura
            </div>
            <h3 className="text-xl font-bold uppercase tracking-tight">Entrar com Google</h3>
          </div>
          <button
            type="button"
            onClick={onFechar}
            disabled={loading}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors disabled:opacity-50"
            aria-label="Fechar modal de login"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-xs">
          <p className="text-slate-600 leading-relaxed">
            Use sua conta Google para acessar a plataforma. Clientes entram com o perfil padrão e contas pré-autorizadas da equipe (
            <span className="font-semibold text-slate-800">SUPER USER</span>,{' '}
            <span className="font-semibold text-slate-800">ADMIN</span> ou{' '}
            <span className="font-semibold text-slate-800">USER</span>) acessam o painel do tenant automaticamente.
          </p>

          {!isConfigured && (
            <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl font-medium flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                Configure <code className="font-mono font-bold">VITE_SUPABASE_URL</code> e{' '}
                <code className="font-mono font-bold">VITE_SUPABASE_ANON_KEY</code> no ambiente para ativar o Google OAuth.
              </span>
            </div>
          )}

          {displayError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl font-medium flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <span>{displayError}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading || !isConfigured}
            className="w-full py-3 px-4 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl text-slate-800 font-bold text-xs sm:text-sm flex items-center justify-center gap-3 shadow-sm transition-all disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                <span>Redirecionando para o Google...</span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span>Continuar com Google</span>
              </>
            )}
          </button>

          <p className="text-[11px] text-slate-500 text-center leading-relaxed pt-1">
            Ao continuar, você concorda com nossos{' '}
            <a href="/terms" className="text-indigo-600 hover:text-indigo-500 underline underline-offset-2 font-medium">
              Termos de Serviço
            </a>{' '}
            e{' '}
            <a href="/policy" className="text-indigo-600 hover:text-indigo-500 underline underline-offset-2 font-medium">
              Política de Privacidade
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
};
