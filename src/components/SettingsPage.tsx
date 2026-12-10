import React, { useState } from 'react';
import { UserRole, UserAccount } from '../types';
import { Settings, Mail, Users, Plus, Trash2, CheckCircle2, Lock, AlertCircle, Loader2, Calendar, Clock } from 'lucide-react';

interface SettingsPageProps {
  userRole: UserRole;
  tenantName?: string;
  emailsNotificacao: string[];
  usuariosSistema: UserAccount[];
  loadingUsuarios?: boolean;
  erroUsuarios?: string | null;
  googleCalendarConnected?: boolean;
  googleCalendarEmail?: string | null;
  googleCalendarId?: string | null;
  googleCalendarLoading?: boolean;
  googleCalendarError?: string | null;
  onConectarGoogleAgenda?: () => Promise<void> | void;
  onDesconectarGoogleAgenda?: () => Promise<void> | void;
  onSalvarEmails: (emails: string[]) => void;
  onAdicionarUsuario: (usr: UserAccount) => Promise<{ error?: string | null } | void> | void;
  onRemoverUsuario: (id: string) => Promise<{ error?: string | null } | void> | void;
  diasExpiracaoCarrinho?: number;
  onSalvarDiasExpiracaoCarrinho?: (dias: number) => void;
  onIrParaNotificacoes?: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  userRole,
  tenantName,
  emailsNotificacao,
  usuariosSistema,
  loadingUsuarios = false,
  erroUsuarios = null,
  googleCalendarConnected = false,
  googleCalendarEmail = null,
  googleCalendarId = null,
  googleCalendarLoading = false,
  googleCalendarError = null,
  onConectarGoogleAgenda,
  onDesconectarGoogleAgenda,
  onSalvarEmails,
  onAdicionarUsuario,
  onRemoverUsuario,
  diasExpiracaoCarrinho = 7,
  onSalvarDiasExpiracaoCarrinho,
  onIrParaNotificacoes,
}) => {
  const [novoEmailNotif, setNovoEmailNotif] = useState('');
  const [listaEmails, setListaEmails] = useState<string[]>(emailsNotificacao);
  const [sucessoEmailsMsg, setSucessoEmailsMsg] = useState('');
  const [diasExpiracaoInput, setDiasExpiracaoInput] = useState<number>(diasExpiracaoCarrinho);
  const [sucessoExpiracaoMsg, setSucessoExpiracaoMsg] = useState('');

  // Form novo usuário
  const [nomeUser, setNomeUser] = useState('');
  const [emailUser, setEmailUser] = useState('');
  const [roleUser, setRoleUser] = useState<'ADMIN' | 'USER'>('USER');
  const [salvandoUsuario, setSalvandoUsuario] = useState(false);
  const [usuarioFeedback, setUsuarioFeedback] = useState<{ tipo: 'sucesso' | 'erro'; texto: string } | null>(null);

  const isReadOnly = userRole === 'USER';

  const handleAdicionarEmailNotif = () => {
    if (isReadOnly) return;
    if (!novoEmailNotif.trim() || !novoEmailNotif.includes('@')) return;
    if (!listaEmails.includes(novoEmailNotif.trim())) {
      const novaLista = [...listaEmails, novoEmailNotif.trim()];
      setListaEmails(novaLista);
      onSalvarEmails(novaLista);
    }
    setNovoEmailNotif('');
    setSucessoEmailsMsg('E-mail adicionado!');
    setTimeout(() => setSucessoEmailsMsg(''), 3000);
  };

  const handleRemoverEmailNotif = (email: string) => {
    if (isReadOnly) return;
    const novaLista = listaEmails.filter((e) => e !== email);
    setListaEmails(novaLista);
    onSalvarEmails(novaLista);
  };

  const handleCriarUsuario = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly || salvandoUsuario) return;

    if (!nomeUser.trim() || !emailUser.trim() || !emailUser.includes('@')) return;

    const novo: UserAccount = {
      id: `USR-${Date.now().toString().slice(-5)}`,
      nome: nomeUser.trim(),
      email: emailUser.trim().toLowerCase(),
      role: roleUser,
      status: 'PENDENTE',
    };

    setSalvandoUsuario(true);
    setUsuarioFeedback(null);
    try {
      const result = await onAdicionarUsuario(novo);
      if (result && result.error) {
        setUsuarioFeedback({ tipo: 'erro', texto: result.error });
        return;
      }
      setNomeUser('');
      setEmailUser('');
      setRoleUser('USER');
      setUsuarioFeedback({
        tipo: 'sucesso',
        texto: 'E-mail Google autorizado no tenant. O acesso é ativado automaticamente no login com Google.',
      });
    } finally {
      setSalvandoUsuario(false);
    }
  };

  const handleExcluirUsuario = async (usr: UserAccount) => {
    if (isReadOnly) return;
    setUsuarioFeedback(null);
    const result = await onRemoverUsuario(usr.id);
    if (result && result.error) {
      setUsuarioFeedback({ tipo: 'erro', texto: result.error });
    }
  };

  if (isReadOnly) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <Lock className="w-12 h-12 text-slate-400 mx-auto" />
        <h3 className="text-lg font-bold text-slate-800 uppercase">Acesso Restrito</h3>
        <p className="text-xs text-slate-500">
          Seu perfil (USER) permite visualizar o Dashboard e Pedidos, mas não alterar configurações ou regras do sistema.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Header */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-xs font-bold uppercase tracking-wider mb-2 border border-indigo-400/30">
          <Settings className="w-3.5 h-3.5" />
          Configurações do Sistema (Acesso ADMIN)
        </div>
        <h2 className="text-2xl font-bold uppercase tracking-tight">E-mails de Recebimento & Gestão de Usuários</h2>
      </div>

      {/* Seção 1: E-mails para envio de pedidos */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
          <Mail className="w-4 h-4 text-indigo-600" />
          E-mails de Recebimento de Notificações de Pedidos (Dono, Equipe)
        </h3>

        <div className="flex gap-2">
          <input
            type="email"
            placeholder="dono@lembreiart.com.br"
            className="flex-1 px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-medium text-slate-900 focus:border-indigo-600 outline-none"
            value={novoEmailNotif}
            onChange={(e) => setNovoEmailNotif(e.target.value)}
          />
          <button
            onClick={handleAdicionarEmailNotif}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase rounded-lg shadow-xs flex items-center gap-1"
          >
            <Plus className="w-4 h-4" />
            Adicionar E-mail
          </button>
        </div>

        {sucessoEmailsMsg && (
          <div className="text-xs text-emerald-600 font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{sucessoEmailsMsg}</span>
          </div>
        )}

        <div className="space-y-2 pt-2">
          <span className="text-[11px] font-bold uppercase text-slate-500">E-mails Cadastrados:</span>
          {listaEmails.map((email, idx) => (
            <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800">
              <span className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-indigo-500" />
                {email}
              </span>
              <button
                onClick={() => handleRemoverEmailNotif(email)}
                className="text-slate-400 hover:text-rose-600 p-1 rounded hover:bg-rose-50"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Seção 2: Gerenciamento de Usuários (ADMIN e USER) */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-600" />
            Contas Google Autorizadas no Tenant {tenantName ? `(${tenantName})` : ''}
          </span>
          {loadingUsuarios && <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />}
        </h3>

        <p className="text-xs text-slate-500">
          Cadastre o e-mail Google do colaborador para vinculá-lo automaticamente à cadeia <code className="font-mono">person → user → tenant</code> como <span className="font-semibold">ADMIN</span> ou <span className="font-semibold">USER</span> ao entrar com o Google.
        </p>

        {erroUsuarios && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{erroUsuarios}</span>
          </div>
        )}

        {usuarioFeedback && (
          <div
            className={`p-3 rounded-lg text-xs font-medium flex items-center gap-2 border ${usuarioFeedback.tipo === 'sucesso'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-rose-50 border-rose-200 text-rose-700'
              }`}
          >
            {usuarioFeedback.tipo === 'sucesso' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{usuarioFeedback.texto}</span>
          </div>
        )}

        {/* Form para adicionar usuário */}
        <form onSubmit={handleCriarUsuario} className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Nome do Usuário *</label>
            <input
              type="text"
              required
              placeholder="Ex: Carlos Oliveira"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-semibold focus:border-indigo-600 outline-none"
              value={nomeUser}
              onChange={(e) => setNomeUser(e.target.value)}
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">E-mail Google *</label>
            <input
              type="email"
              required
              placeholder="colaborador@gmail.com"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-semibold focus:border-indigo-600 outline-none"
              value={emailUser}
              onChange={(e) => setEmailUser(e.target.value)}
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Nível de Permissão *</label>
            <select
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-bold focus:border-indigo-600 outline-none"
              value={roleUser}
              onChange={(e) => setRoleUser(e.target.value as 'ADMIN' | 'USER')}
            >
              <option value="USER">USER (Visualiza Dashboard & Pedidos)</option>
              <option value="ADMIN">ADMIN (Acesso Total a Configurações)</option>
            </select>
          </div>

          <div className="sm:col-span-3 pt-1">
            <button
              type="submit"
              disabled={salvandoUsuario}
              className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider shadow-xs flex items-center gap-1.5 disabled:opacity-60"
            >
              {salvandoUsuario ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              <span>{salvandoUsuario ? 'Salvando...' : 'Autorizar Conta Google'}</span>
            </button>
          </div>
        </form>

        {/* Tabela de Usuários */}
        <div className="overflow-x-auto pt-3">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 text-slate-600 font-bold uppercase border-b border-slate-200">
              <tr>
                <th className="p-3">Nome</th>
                <th className="p-3">E-mail Google</th>
                <th className="p-3">Nível Permissão</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-medium">
              {usuariosSistema.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-slate-500">
                    Nenhum usuário interno autorizado ainda.
                  </td>
                </tr>
              ) : (
                usuariosSistema.map((u) => {
                  const cannotDelete = u.role === 'SUPER USER' && userRole !== 'SUPER USER';
                  return (
                    <tr key={u.id} className="hover:bg-slate-50">
                      <td className="p-3 font-bold text-slate-900">{u.nome}</td>
                      <td className="p-3 text-slate-600">{u.email}</td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${u.role === 'SUPER USER'
                              ? 'bg-amber-100 text-amber-800 border border-amber-200'
                              : u.role === 'ADMIN'
                                ? 'bg-purple-100 text-purple-700 border border-purple-200'
                                : 'bg-blue-100 text-blue-700 border border-blue-200'
                            }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${u.status === 'PENDENTE'
                              ? 'bg-slate-100 text-slate-600 border border-slate-200'
                              : 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                            }`}
                        >
                          {u.status === 'PENDENTE' ? 'Aguardando 1º login' : 'Ativo'}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleExcluirUsuario(u)}
                          disabled={cannotDelete}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50 disabled:opacity-30 disabled:cursor-not-allowed"
                          title={cannotDelete ? 'Apenas SUPER USER pode remover SUPER USER' : 'Remover acesso'}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Regras do Kanban / Carrinho */}
      {onSalvarDiasExpiracaoCarrinho && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <Clock className="w-5 h-5 text-amber-600" />
            <div>
              <h3 className="font-bold text-slate-900">Limpeza Automática do Carrinho</h3>
              <p className="text-xs text-slate-500">
                Remove automaticamente pedidos na etapa <strong>Carrinho</strong> após X dias sem movimentação.
                Pedidos em Orçamento ou Pedido confirmado$$ não são afetados.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Dias sem movimentação (0 = desativado)
              </label>
              <input
                type="number"
                min={0}
                max={365}
                value={diasExpiracaoInput}
                onChange={(e) => setDiasExpiracaoInput(Math.max(0, Number(e.target.value) || 0))}
                className="w-36 px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                onSalvarDiasExpiracaoCarrinho(diasExpiracaoInput);
                setSucessoExpiracaoMsg('Regra salva com sucesso!');
                setTimeout(() => setSucessoExpiracaoMsg(''), 3000);
              }}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-800 cursor-pointer"
            >
              Salvar Regra
            </button>
            {sucessoExpiracaoMsg && (
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                {sucessoExpiracaoMsg}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Integração Google Agenda (Tenant Admin) */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-600" />
              Integração Google Agenda (Tenant Admin)
            </h3>
            <p className="text-xs text-slate-500">
              Apenas administradores do tenant ({userRole}) autorizam o escopo <code className="font-mono">calendar</code> na conta Google para gerenciar eventos do sistema.
            </p>
            <div className="pt-1 flex items-center gap-2">
              <span
                className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] border ${googleCalendarConnected
                    ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
                    : 'bg-amber-100 text-amber-800 border-amber-200'
                  }`}
              >
                {googleCalendarConnected ? 'Conectado' : 'Não conectado'}
              </span>
              {googleCalendarConnected && googleCalendarEmail && (
                <span className="text-xs font-medium text-slate-600">{googleCalendarEmail}</span>
              )}
              {googleCalendarConnected && (
                <span
                  className={`px-2 py-0.5 rounded font-mono text-[10px] border ${googleCalendarId
                      ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                >
                  {googleCalendarId ? 'Agenda: Lembrei.ART' : 'Agenda Lembrei.ART pendente'}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {(googleCalendarConnected ? onDesconectarGoogleAgenda : onConectarGoogleAgenda) && (
              <button
                type="button"
                onClick={googleCalendarConnected ? onDesconectarGoogleAgenda : onConectarGoogleAgenda}
                disabled={googleCalendarLoading}
                className={`px-4 py-2 rounded-lg font-bold text-xs uppercase tracking-wider shadow-xs flex items-center gap-1.5 disabled:opacity-60 cursor-pointer ${googleCalendarConnected
                    ? 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                  }`}
              >
                {googleCalendarLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Calendar className="w-4 h-4" />
                )}
                <span>{googleCalendarConnected ? 'Desconectar Agenda' : 'Criar Agenda Google'}</span>
              </button>
            )}
          </div>
        </div>

        {googleCalendarError && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{googleCalendarError}</span>
          </div>
        )}
      </div>
      {/* Acesso às Notificações de Evolução & Etapas */}
      {onIrParaNotificacoes && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Notificações de Evolução & Etapas do Kanban</h3>
            <p className="text-xs text-slate-500">
              Configure alertas por etapa e gerencie etapas customizadas (Pedidos, Financeiro e futuro CRM).
            </p>
          </div>
          <button
            type="button"
            onClick={onIrParaNotificacoes}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase cursor-pointer"
          >
            Abrir Notificações & Etapas
          </button>
        </div>
      )}

      {/* Kanbans por Calendário da Agenda */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Kanban Próprio por Calendário</h3>
            <p className="text-xs text-slate-500">
              Ative um Kanban independente para um calendário da agenda (colunas padrão: <strong>TO DO | DOING | DONE</strong>).
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              alert('Kanban do calendário criado com colunas padrão: TO DO | DOING | DONE.');
            }}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold uppercase cursor-pointer"
          >
            Criar Kanban
          </button>
        </div>
      </div>
    </div>
  );
};
