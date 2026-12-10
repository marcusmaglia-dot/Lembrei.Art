import React from 'react';
import {
  HardDriveDownload,
  SlidersHorizontal,
  ShoppingBag,
  Sparkles,
  LogOut,
  LogIn,
  LayoutDashboard,
  Ticket,
  Settings,
  BellRing,
  MessageSquare,
} from 'lucide-react';
import { UserRole } from '../types';

interface NavbarProps {
  subdominio: string;
  totalCarrinho: number;
  qtdItensCarrinho: number;
  qtdOportunidadesUpsell: number;
  userRole: UserRole;
  userEmail?: string;
  userName?: string;
  userAvatarUrl?: string | null;
  tenantName?: string;
  isAuthenticated?: boolean;
  authLoading?: boolean;
  abaAdminAtiva?: string;
  onSelectAbaAdmin?: (aba: string) => void;
  onAbrirInstalador: () => void;
  onAbrirParametros: () => void;
  onAbrirCheckout: () => void;
  onLoginClick?: () => void;
  onLogoutClick?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  subdominio,
  totalCarrinho,
  qtdItensCarrinho,
  qtdOportunidadesUpsell,
  userRole,
  userEmail,
  userName,
  userAvatarUrl,
  tenantName,
  isAuthenticated = false,
  authLoading = false,
  abaAdminAtiva = 'dashboard',
  onSelectAbaAdmin,
  onAbrirInstalador,
  onAbrirParametros,
  onAbrirCheckout,
  onLoginClick,
  onLogoutClick,
}) => {
  const isCliente = userRole === 'CLIENTE';
  const displayName = userName || userEmail || 'Conta Google';
  const avatarInitial = displayName.trim().charAt(0).toUpperCase() || 'U';

  return (
    <header className="md:hidden sticky top-0 z-40 bg-slate-900 text-white border-b border-slate-800 shadow-md">
      <div className="max-w-6xl md:max-w-none mx-auto px-4 md:px-4 h-14 flex items-center justify-between gap-3 sm:gap-4">
        {/* Brand Section */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-500 rounded flex items-center justify-center font-bold text-lg italic text-white shadow-xs shrink-0">
            A
          </div>
          <div>
            {!isCliente && (
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-semibold tracking-tight uppercase text-white">
                  Calculadora ArtDB <span className="text-indigo-400 font-normal text-xs">v2.4</span>
                </h1>
              </div>
            )}
            {isCliente && (
              <span className="text-sm font-bold tracking-tight text-white uppercase">
                Calculadora Teste
              </span>
            )}
          </div>
        </div>

        {/* Admin Navigation Tabs (visible for non-CLIENTE) */}
        {!isCliente && onSelectAbaAdmin && (
          <nav className="hidden md:flex items-center gap-1 bg-slate-800/80 p-1 rounded-lg border border-slate-700">
            <button
              onClick={() => onSelectAbaAdmin('dashboard')}
              className={`px-3 py-1 rounded text-xs font-bold flex items-center gap-1.5 transition-colors ${
                abaAdminAtiva === 'dashboard' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Dashboard / Kanban</span>
            </button>

            <button
              onClick={() => onSelectAbaAdmin('cupons')}
              className={`px-3 py-1 rounded text-xs font-bold flex items-center gap-1.5 transition-colors ${
                abaAdminAtiva === 'cupons' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Ticket className="w-3.5 h-3.5" />
              <span>Cupons</span>
            </button>

            <button
              onClick={() => onSelectAbaAdmin('mensagens')}
              className={`px-3 py-1 rounded text-xs font-bold flex items-center gap-1.5 transition-colors ${
                abaAdminAtiva === 'mensagens' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Mensagens</span>
            </button>

            {userRole === 'ADMIN' || userRole === 'SUPER USER' ? (
              <button
                onClick={() => onSelectAbaAdmin('config')}
                className={`px-3 py-1 rounded text-xs font-bold flex items-center gap-1.5 transition-colors ${
                  abaAdminAtiva === 'config' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Configurações</span>
              </button>
            ) : null}

            {userRole === 'ADMIN' || userRole === 'SUPER USER' ? (
              <button
                onClick={() => onSelectAbaAdmin('notificacoes')}
                className={`px-3 py-1 rounded text-xs font-bold flex items-center gap-1.5 transition-colors ${
                  abaAdminAtiva === 'notificacoes' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                <BellRing className="w-3.5 h-3.5" />
                <span>Notificações</span>
              </button>
            ) : null}
          </nav>
        )}

        {/* Right Section Actions */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Subdomain / Tenant Indicator - Hidden for CLIENTE */}
          {!isCliente && (
            <div className="hidden lg:flex flex-col items-end">
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-widest leading-none mb-1">
                {tenantName ? `Tenant: ${tenantName}` : 'Subdomínio Ativo'}
              </span>
              <input
                type="text"
                readOnly
                value={subdominio || 'www.lembrei.art'}
                className="bg-slate-800 border-none text-xs px-2.5 py-0.5 rounded text-indigo-300 w-44 font-mono select-all focus:outline-none"
              />
            </div>
          )}

          {/* Upsell Opportunity Counter - Hidden for CLIENTE and USER */}
          {!isCliente && userRole !== 'USER' && qtdOportunidadesUpsell > 0 && (
            <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded bg-indigo-950/80 border border-indigo-700/50 text-indigo-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
              <span>{qtdOportunidadesUpsell} dicas de upsell</span>
            </div>
          )}

          {/* Parameters / Rules Button - Hidden for CLIENTE */}
          {!isCliente && (
            <button
              id="btn-nav-parametros"
              onClick={onAbrirParametros}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors border border-slate-700"
              title="Configurar Parâmetros e Preços da Planilha"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden sm:inline">Regras</span>
            </button>
          )}

          {/* Installer Button - Restrito exclusivamente ao SUPER USER na área administrativa */}
          {!isCliente && userRole === 'SUPER USER' && (
            <button
              id="btn-nav-instalador"
              onClick={onAbrirInstalador}
              className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 px-3 sm:px-4 py-1.5 rounded text-xs sm:text-sm font-medium text-white transition-colors shadow-xs"
              title="Instalador do Google Drive e Subdomínio"
            >
              <HardDriveDownload className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Instalador Drive</span>
            </button>
          )}

          {/* Cart / Checkout Trigger - Oculto para USER conforme restrição de interface */}
          {userRole !== 'USER' && qtdItensCarrinho > 0 && (
            <button
              id="btn-nav-carrinho"
              onClick={onAbrirCheckout}
              className="flex items-center gap-2 px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm transition-colors shadow-xs"
            >
              <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="font-mono font-semibold">R$ {totalCarrinho.toFixed(2)}</span>
              <span className="w-4 h-4 rounded-full bg-white text-emerald-800 text-[11px] flex items-center justify-center font-black">
                {qtdItensCarrinho}
              </span>
            </button>
          )}

          {/* Google OAuth Login / Session Controls */}
          {!authLoading && !isAuthenticated && onLoginClick && (
            <button
              id="btn-nav-google-login"
              type="button"
              onClick={onLoginClick}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-100 transition-colors cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5 text-indigo-400" />
              <span>Entrar com Google</span>
            </button>
          )}

          {isAuthenticated && (
            <div className="flex items-center gap-2">
              <div
                className="hidden sm:flex items-center gap-2 px-2 py-1 rounded-lg bg-slate-800/90 border border-slate-700"
                title={userEmail || displayName}
              >
                {userAvatarUrl ? (
                  <img
                    src={userAvatarUrl}
                    alt={displayName}
                    className="w-5 h-5 rounded-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {avatarInitial}
                  </span>
                )}
                <span className="text-xs text-slate-200 font-medium max-w-32 truncate">
                  {displayName}
                </span>
                <span className="px-1.5 py-0.5 bg-indigo-950 text-indigo-300 text-[10px] font-bold rounded border border-indigo-700 uppercase">
                  {userRole}
                </span>
              </div>
              <button
                type="button"
                onClick={onLogoutClick}
                className="text-slate-400 hover:text-rose-400 p-1.5 rounded hover:bg-slate-800 transition-colors cursor-pointer"
                title="Sair da conta Google"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

