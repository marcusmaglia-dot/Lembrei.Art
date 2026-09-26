import React, { useState } from 'react';
import { X, Lock, Mail, UserCheck } from 'lucide-react';
import { UserRole } from '../types';

interface LoginModalProps {
  isOpen: boolean;
  usuariosSistema?: UserAccount[];
  onFechar: () => void;
  onLoginSucesso: (role: UserRole, email: string) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, usuariosSistema = [], onFechar, onLoginSucesso }) => {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');

  if (!isOpen) return null;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');

    const emailTrim = email.trim().toLowerCase();

    // 1. Verifica contas padrão de sistema
    if (emailTrim === 'super@artdb.com' && senha === 'admin123') {
      onLoginSucesso('SUPER USER', emailTrim);
      onFechar();
      return;
    } else if (emailTrim === 'admin@artdb.com' && senha === 'admin123') {
      onLoginSucesso('ADMIN', emailTrim);
      onFechar();
      return;
    } else if (emailTrim === 'user@artdb.com' && senha === 'user123') {
      onLoginSucesso('USER', emailTrim);
      onFechar();
      return;
    }

    // 2. Verifica se a conta Google foi cadastrada pelo Administrador em usuariosSistema
    const usuarioCadastrado = usuariosSistema.find((u) => u.email.toLowerCase() === emailTrim);
    if (usuarioCadastrado) {
      onLoginSucesso(usuarioCadastrado.role, usuarioCadastrado.email);
      onFechar();
      return;
    }

    // 3. Fallback de correspondência por sub-string de perfil
    if (emailTrim.includes('admin')) {
      onLoginSucesso('ADMIN', emailTrim);
      onFechar();
    } else if (emailTrim.includes('user')) {
      onLoginSucesso('USER', emailTrim);
      onFechar();
    } else {
      setErro('Acesso não autorizado. Solicite o cadastro da sua conta Google ao Administrador.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        <div className="bg-slate-900 p-6 text-white flex justify-between items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-[10px] font-bold uppercase tracking-wider mb-1 border border-indigo-400/30">
              <Lock className="w-3 h-3" />
              Área Restrita
            </div>
            <h3 className="text-xl font-bold uppercase tracking-tight">Acesso ao Sistema</h3>
          </div>
          <button onClick={onFechar} className="w-8 h-8 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleLogin} className="p-6 space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">E-mail de Acesso</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="email"
                required
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-semibold focus:border-indigo-600 outline-none"
                placeholder="seuemail@artdb.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Senha</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="password"
                required
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-semibold focus:border-indigo-600 outline-none"
                placeholder="••••••••"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
              />
            </div>
          </div>

          {erro && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg font-medium">
              {erro}
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-2"
            >
              <UserCheck className="w-4 h-4" />
              Entrar na Área Administrativa
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
