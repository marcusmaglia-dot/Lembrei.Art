import React, { useState } from 'react';
import {
  LayoutDashboard,
  Ticket,
  MessageSquare,
  SlidersHorizontal,
  Sparkles,
  Download,
  Settings,
  Users,
  User as UserIcon,
  LogOut,
  LogIn,
  Calendar,
  DollarSign,
  List,
  Search,
} from 'lucide-react';
import { UserRole } from '../types';

interface DesktopSidebarProps {
  isAuthenticated: boolean;
  userRole: UserRole;
  userName?: string;
  userEmail?: string;
  abaAtiva: string;
  viewMode?: 'kanban' | 'calendario' | 'financeiro' | 'listas';
  buscaGlobal?: string;
  onChangeBuscaGlobal?: (valor: string) => void;
  onSelectAba: (aba: string) => void;
  onSelectViewMode?: (mode: 'kanban' | 'calendario' | 'financeiro' | 'listas') => void;
  onOpenUpsell?: () => void;
  onOpenInstaller?: () => void;
  onOpenLogin: () => void;
  onSignOut: () => void;
}

export const DesktopSidebar: React.FC<DesktopSidebarProps> = ({
  isAuthenticated,
  userRole,
  userName,
  userEmail,
  abaAtiva,
  viewMode = 'kanban',
  buscaGlobal = '',
  onChangeBuscaGlobal,
  onSelectAba,
  onSelectViewMode,
  onOpenUpsell,
  onOpenInstaller,
  onOpenLogin,
  onSignOut,
}) => {
  const [expanded, setExpanded] = useState(false);

  const isStaff = userRole === 'SUPER USER' || userRole === 'ADMIN' || userRole === 'USER';

  const navItems = isStaff
    ? [
        {
          id: 'view-kanban',
          label: 'Kanban',
          icon: LayoutDashboard,
          active: abaAtiva === 'dashboard' && viewMode === 'kanban',
          action: () => {
            onSelectAba('dashboard');
            onSelectViewMode?.('kanban');
          },
        },
        {
          id: 'view-calendario',
          label: 'Calendário',
          icon: Calendar,
          active: abaAtiva === 'dashboard' && viewMode === 'calendario',
          action: () => {
            onSelectAba('dashboard');
            onSelectViewMode?.('calendario');
          },
        },
        {
          id: 'view-financeiro',
          label: 'Financeiro',
          icon: DollarSign,
          active: abaAtiva === 'dashboard' && viewMode === 'financeiro',
          action: () => {
            onSelectAba('dashboard');
            onSelectViewMode?.('financeiro');
          },
        },
        {
          id: 'view-listas',
          label: 'Listas',
          icon: List,
          active: abaAtiva === 'dashboard' && viewMode === 'listas',
          action: () => {
            onSelectAba('dashboard');
            onSelectViewMode?.('listas');
          },
        },
        { id: 'cupons', label: 'Cupons', icon: Ticket, active: abaAtiva === 'cupons', action: () => onSelectAba('cupons') },
        { id: 'mensagens', label: 'Mensagens', icon: MessageSquare, active: abaAtiva === 'mensagens', action: () => onSelectAba('mensagens') },
        { id: 'regras', label: 'Precificação', icon: SlidersHorizontal, active: abaAtiva === 'regras', action: () => onSelectAba('regras') },
        { id: 'pessoas', label: 'Pessoas', icon: Users, active: abaAtiva === 'pessoas', action: () => onSelectAba('pessoas') },
      ]
    : [];

  return (
    <div className="hidden md:block w-14 shrink-0 h-screen sticky top-0 z-40">
      <aside
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => setExpanded(false)}
        className={`absolute left-0 top-0 bottom-0 flex flex-col bg-slate-900/75 backdrop-blur-xl backdrop-saturate-150 text-slate-200 border-r border-white/10 shadow-[4px_0_24px_rgba(15,23,42,0.18)] transition-all duration-200 ${
          expanded ? 'w-60 shadow-2xl' : 'w-14'
        }`}
      >
      {/* Lista Principal com Rolagem Independente */}
      <div className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
        {/* Busca Contextual na Navbar */}
        {isStaff && onChangeBuscaGlobal && (
          <div className="mb-2 px-1">
            {expanded ? (
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={buscaGlobal}
                  onChange={(e) => onChangeBuscaGlobal(e.target.value)}
                  placeholder={`Buscar em ${viewMode}...`}
                  className="w-full pl-8 pr-2 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-[11px] text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                />
              </div>
            ) : (
              <div
                title="Buscar na tela atual"
                className="w-full flex items-center justify-center py-2 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <Search className="w-4 h-4" />
              </div>
            )}
          </div>
        )}

        {navItems.map((item) => {
          const Icon = item.icon;
          const active = item.active;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.action}
              title={!expanded ? item.label : undefined}
              className={`w-full flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                active
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {expanded && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}

        {onOpenUpsell && (
          <button
            type="button"
            onClick={onOpenUpsell}
            title={!expanded ? 'Dicas de Upsell' : undefined}
            className="w-full flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-xs font-bold text-slate-300 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4 shrink-0 text-amber-400" />
            {expanded && <span className="truncate">Dicas de Upsell</span>}
          </button>
        )}

        {isStaff && onOpenInstaller && (
          <button
            type="button"
            onClick={onOpenInstaller}
            title={!expanded ? 'Instalador Drive' : undefined}
            className="w-full flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-xs font-bold text-indigo-300 hover:bg-indigo-600/20 hover:text-white transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 shrink-0" />
            {expanded && <span className="truncate">Instalador Drive</span>}
          </button>
        )}
      </div>

      {/* Rodapé Fixo: Configurações + Perfil/Login */}
      <div className="border-t border-slate-800 p-2 space-y-1 bg-slate-950/50">
        {isStaff && (
          <button
            type="button"
            onClick={() => onSelectAba('config')}
            title={!expanded ? 'Configurações' : undefined}
            className={`w-full flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              abaAtiva === 'config'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Settings className="w-4 h-4 shrink-0" />
            {expanded && <span className="truncate">Configurações</span>}
          </button>
        )}

        {isAuthenticated ? (
          <div className="flex items-center justify-between gap-2 px-2 py-2 rounded-xl bg-slate-800/60">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-6 h-6 rounded-full bg-indigo-500/30 text-indigo-300 flex items-center justify-center shrink-0">
                <UserIcon className="w-3.5 h-3.5" />
              </div>
              {expanded && (
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-white truncate">
                    {userName || userEmail || 'Usuário'}
                  </div>
                  <div className="text-[9px] font-bold uppercase text-indigo-300">{userRole}</div>
                </div>
              )}
            </div>
            {expanded && (
              <button
                type="button"
                onClick={onSignOut}
                title="Sair"
                className="p-1 text-slate-400 hover:text-rose-400 cursor-pointer shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={onOpenLogin}
            title={!expanded ? 'Entrar' : undefined}
            className="w-full flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-xs font-bold text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <LogIn className="w-4 h-4 shrink-0 text-indigo-400" />
            {expanded && <span className="truncate">Entrar</span>}
          </button>
        )}
      </div>
      </aside>
    </div>
  );
};

