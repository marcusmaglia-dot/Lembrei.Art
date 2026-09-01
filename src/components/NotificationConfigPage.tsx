import React, { useState } from 'react';
import { KanbanStage, EvolutionNotificationRule, UserRole } from '../types';
import { BellRing, Check, Mail, ShieldAlert, Save } from 'lucide-react';

interface NotificationConfigPageProps {
  userRole: UserRole;
  etapas: KanbanStage[];
  regrasNotificacao: EvolutionNotificationRule[];
  onSalvarRegras: (regras: EvolutionNotificationRule[]) => void;
}

export const NotificationConfigPage: React.FC<NotificationConfigPageProps> = ({
  userRole,
  etapas,
  regrasNotificacao: regrasIniciais,
  onSalvarRegras,
}) => {
  const [regras, setRegras] = useState<EvolutionNotificationRule[]>(() => {
    // Garante que todas as etapas estejam mapeadas
    return etapas.map((etapa) => {
      const encontrada = regrasIniciais.find((r) => r.stageId === etapa.id);
      if (encontrada) return encontrada;
      return {
        stageId: etapa.id,
        stageNome: etapa.nome,
        notifyAdmin: true,
        notifyUser: false,
        notifyCliente: ['Pedido confirmado$$', 'Arquivo enviado Produção', 'Livro Despachado', 'Livro Entregue'].includes(etapa.nome),
      };
    });
  });

  const [sucessoMsg, setSucessoMsg] = useState('');

  const toggleNotificacao = (stageId: string, perfil: 'notifyAdmin' | 'notifyUser' | 'notifyCliente') => {
    setRegras((prev) =>
      prev.map((r) => {
        if (r.stageId === stageId) {
          return { ...r, [perfil]: !r[perfil] };
        }
        return r;
      })
    );
  };

  const handleSalvar = () => {
    onSalvarRegras(regras);
    setSucessoMsg('Configurações de notificações de evolução salvas com sucesso!');
    setTimeout(() => setSucessoMsg(''), 4000);
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md flex items-center justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-xs font-bold uppercase tracking-wider mb-2 border border-indigo-400/30">
            <BellRing className="w-3.5 h-3.5" />
            Automação de E-mails por Etapa
          </div>
          <h2 className="text-2xl font-bold uppercase tracking-tight">Notificação de Evolução</h2>
          <p className="text-xs text-slate-400 mt-1">
            Parametrize quais etapas do Kanban disparam e-mails automáticos para quais perfis (ADMIN, USER, CLIENTE).
          </p>
        </div>
      </div>

      {/* Grid de Parametrização */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
            <Mail className="w-4 h-4 text-indigo-600" />
            Matriz de Disparo Automático por Perfil
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 text-slate-600 font-bold uppercase border-b border-slate-200">
              <tr>
                <th className="p-4">Etapa do Kanban</th>
                <th className="p-4 text-center">Notificar ADMIN (Dono/Gerente)</th>
                <th className="p-4 text-center">Notificar USER (Equipe)</th>
                <th className="p-4 text-center">Notificar CLIENTE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-medium">
              {regras.map((regra) => (
                <tr key={regra.stageId} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 font-bold text-slate-900">{regra.stageNome}</td>
                  <td className="p-4 text-center">
                    <input
                      type="checkbox"
                      checked={regra.notifyAdmin}
                      onChange={() => toggleNotificacao(regra.stageId, 'notifyAdmin')}
                      className="w-5 h-5 rounded text-indigo-600 border-slate-300 focus:ring-indigo-500 cursor-pointer"
                    />
                  </td>
                  <td className="p-4 text-center">
                    <input
                      type="checkbox"
                      checked={regra.notifyUser}
                      onChange={() => toggleNotificacao(regra.stageId, 'notifyUser')}
                      className="w-5 h-5 rounded text-indigo-600 border-slate-300 focus:ring-indigo-500 cursor-pointer"
                    />
                  </td>
                  <td className="p-4 text-center">
                    <input
                      type="checkbox"
                      checked={regra.notifyCliente}
                      onChange={() => toggleNotificacao(regra.stageId, 'notifyCliente')}
                      className="w-5 h-5 rounded text-indigo-600 border-slate-300 focus:ring-indigo-500 cursor-pointer"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          {sucessoMsg ? (
            <span className="text-xs font-bold text-emerald-600">{sucessoMsg}</span>
          ) : (
            <span className="text-xs text-slate-500">
              Alterações aplicadas imediatamente a todas as movimentações do Kanban.
            </span>
          )}

          <button
            onClick={handleSalvar}
            className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider shadow-md transition-all flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>Salvar Configuração de Notificações</span>
          </button>
        </div>
      </div>
    </div>
  );
};
