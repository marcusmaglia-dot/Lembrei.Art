import React, { useState, useEffect, useCallback } from 'react';
import { useNavigation } from './hooks/useNavigation';
import { supabase } from './lib/supabase';
import { buildPixEmailContent, sendEmail } from './services/emailService';
import {
  LivroItem,
  ConfigParametros,
  PedidoConfirmado,
  UserAccount,
  Coupon,
  KanbanStage,
  EvolutionNotificationRule,
  DynamicDiscountMessage,
} from './types';
import { useAuth } from './contexts/AuthContext';
import { isAdminRole } from './lib/accessControl';
import { authorizeTenantUser, listTenantUsers, removeTenantUser } from './services/tenantUsersService';
import { resolveCheckoutPerson, syncGuestPreferences } from './services/clientSessionService';
import { CONFIG_PADRAO, calcularLivroCompleto, gerarOportunidadesUpsell } from './utils/calculator';
import { Navbar } from './components/Navbar';
import { DesktopSidebar } from './components/DesktopSidebar';
import { BookCard } from './components/BookCard';
import { UpsellBanner } from './components/UpsellBanner';
import { CuradoriaModal } from './components/CuradoriaModal';
import { CheckoutModal } from './components/CheckoutModal';
import { InstallerModal } from './components/InstallerModal';
import { ParametersModal } from './components/ParametersModal';
import { LoginModal } from './components/LoginModal';
import { SettingsPage } from './components/SettingsPage';
import { CouponsPage } from './components/CouponsPage';
import { DashboardKanban } from './components/DashboardKanban';
import { PessoasView } from './modules/pessoas/PessoasView';
import { promoverClienteDePedido } from './modules/pessoas/services/pessoasService';
import { NotificationConfigPage } from './components/NotificationConfigPage';
import { DynamicDiscountModal } from './components/DynamicDiscountModal';

import {
  PlusCircle,
  ShoppingBag,
  AlertCircle,
  Sparkles,
  CheckCircle2,
  RotateCcw,
  ArrowRight,
  Ticket,
  Percent,
  Calendar,
} from 'lucide-react';

export default function App() {
  // 1. Google OAuth & Tenant Identity State (person -> user -> tenant)
  const {
    user,
    profile,
    tenant,
    role: userRole,
    isAuthenticated,
    loading: authLoading,
    authError,
    googleCalendarConnected,
    googleCalendarEmail,
    googleCalendarId,
    googleCalendarLoading,
    googleCalendarError,
    connectGoogleCalendar,
    disconnectGoogleCalendar,
    clearAuthError,
    signOut,
  } = useAuth();
  const userEmail = profile?.email ?? user?.email ?? '';
  const isTestSandboxUser = userEmail.trim().toLowerCase() === 'espacolimitescomafeto@gmail.com';
  const isClientSandboxRoute =
    typeof window !== 'undefined' &&
    (window.location.pathname.replace(/\/+$/, '') === '/calculadora-testes' ||
      new URLSearchParams(window.location.search).get('calculadora-testes') === '1');
  const userName = profile?.full_name ?? '';
  const userAvatarUrl = profile?.avatar_url ?? null;

  const isAdminLoginRoute =
    typeof window !== 'undefined' &&
    (window.location.pathname.replace(/\/+$/, '') === '/admin' ||
      new URLSearchParams(window.location.search).get('admin') === '1');
  const [modalLoginAberto, setModalLoginAberto] = useState<boolean>(isAdminLoginRoute && !isAuthenticated);

  useEffect(() => {
    if (isAdminLoginRoute && !isAuthenticated) {
      setModalLoginAberto(true);
    }
  }, [isAdminLoginRoute, isAuthenticated]);
  const { abaAdminAtiva, setAbaAdminAtiva } = useNavigation('dashboard');
  const [dashboardViewMode, setDashboardViewMode] = useState<'kanban' | 'calendario' | 'financeiro' | 'listas'>('kanban');
  const [buscaGlobal, setBuscaGlobal] = useState('');

  // 2. Initial State & Configuration
  const [subdominio, setSubdominio] = useState<string>('www.lembrei.art');
  const [appsScriptUrl, setAppsScriptUrl] = useState<string>('');
  const [config, setConfig] = useState<ConfigParametros>(CONFIG_PADRAO);

  // Discount Coupons DB State
  const [cupomInput, setCupomInput] = useState<string>('');
  const [cupomAplicado, setCupomAplicado] = useState<Coupon | null>(null);
  const [cupomMensagem, setCupomMensagem] = useState<{ tipo: 'sucesso' | 'erro'; texto: string } | null>(null);

  const [cuponsDB, setCuponsDB] = useState<Coupon[]>([
    {
      id: 'CUP-001',
      nome: 'BENVINDO10',
      dataCriacao: '2026-01-01',
      dataExpiracao: '2026-12-31',
      status: 'Ativo',
      valorDesconto: 0,
      porcentagemDesconto: 10,
    },
    {
      id: 'CUP-002',
      nome: 'DESCONTO50',
      dataCriacao: '2026-01-01',
      dataExpiracao: '2026-12-31',
      status: 'Ativo',
      valorDesconto: 50,
      porcentagemDesconto: 0,
    },
  ]);

  // System Email Notification Accounts & System Users
  const [emailsNotificacao, setEmailsNotificacao] = useState<string[]>([
    'dono@lembreiart.com.br',
    'pedidos@lembreiart.com.br',
  ]);

  const [usuariosSistema, setUsuariosSistema] = useState<UserAccount[]>([]);
  const [loadingUsuarios, setLoadingUsuarios] = useState<boolean>(false);
  const [erroUsuarios, setErroUsuarios] = useState<string | null>(null);

  // Kanban Stages List
  const [etapasKanban, setEtapasKanban] = useState<KanbanStage[]>([
    { id: 'stg-1', nome: 'Carrinho', ordem: 1 },
    { id: 'stg-2', nome: 'Orçamento', ordem: 2 },
    { id: 'stg-pix', nome: 'PIX ENVIADO', ordem: 3 },
    { id: 'stg-3', nome: 'Pedido confirmado$$', ordem: 4 },
    { id: 'stg-4', nome: 'Artes Recebidas', ordem: 5 },
    { id: 'stg-5', nome: 'Curadoria', ordem: 6 },
    { id: 'stg-6', nome: 'Artes Digitalizadas', ordem: 7 },
    { id: 'stg-7', nome: 'Artes Tratadas', ordem: 8 },
    { id: 'stg-8', nome: 'Livro Formatado', ordem: 9 },
    { id: 'stg-9', nome: 'Arquivo enviado Produção', ordem: 10 },
    { id: 'stg-10', nome: 'Em produção', ordem: 11 },
    { id: 'stg-11', nome: 'Livro Despachado', ordem: 12 },
    { id: 'stg-12', nome: 'Livro Entregue', ordem: 13 },
    { id: 'stg-13', nome: 'Reclamação', ordem: 14 },
    { id: 'stg-14', nome: 'Feed Back', ordem: 15 },
    { id: 'stg-15', nome: 'Token Desconto', ordem: 16 },
  ]);

  // Dynamic Discount Messages State
  const [mensagensDinamicas, setMensagensDinamicas] = useState<DynamicDiscountMessage[]>([
    {
      id: 'MSG-001',
      titulo: 'Desconto Combo 2 Tamanhos',
      mensagem: 'Leve o mesmo livro nos dois tamanhos (Fine.Art e Pocket) e ganhe 15% de desconto no Pocket!',
      ativo: true,
    },
    {
      id: 'MSG-PIX-24H',
      titulo: 'E-mail PIX ENVIADO (Validade 24h)',
      mensagem:
        'Olá {{nome}}, segue a sua chave PIX única para pagamento do pedido {{orderID}} no valor de R$ {{valorTotal}}: {{pixChaveUnica}}. Atenção: esta chave tem validade de 24 horas.',
      ativo: true,
    },
  ]);

  // Evolution Notification Rules
  const [regrasNotificacao, setRegrasNotificacao] = useState<EvolutionNotificationRule[]>([]);

  // List of Orders / Registered Pedidos
  const [pedidosRegistrados, setPedidosRegistrados] = useState<PedidoConfirmado[]>(() => {
    try {
      const saved = localStorage.getItem('lembrei_pedidos_registrados');
      return saved ? (JSON.parse(saved) as PedidoConfirmado[]) : [];
    } catch {
      return [];
    }
  });

  const [draftOrderId, setDraftOrderId] = useState<string>(() => {
    try {
      const existing = sessionStorage.getItem('lembrei_draft_order_id');
      if (existing) return existing;
      const created = `CARRINHO-${Date.now().toString().slice(-6)}`;
      sessionStorage.setItem('lembrei_draft_order_id', created);
      return created;
    } catch {
      return `CARRINHO-${Date.now().toString().slice(-6)}`;
    }
  });

  const persistirPedidoSupabase = async (pedido: PedidoConfirmado) => {
    if (isTestSandboxUser || isClientSandboxRoute) {
      try {
        const salvo = localStorage.getItem('lembrei_sandbox_orders');
        const atuais: PedidoConfirmado[] = salvo ? (JSON.parse(salvo) as PedidoConfirmado[]) : [];
        const filtrados = atuais.filter((p) => p.orderID !== pedido.orderID);
        localStorage.setItem('lembrei_sandbox_orders', JSON.stringify([pedido, ...filtrados]));
      } catch {
        // ignore storage errors
      }
      return;
    }
    try {
      await supabase.rpc('upsert_kanban_order_public', {
        p_order_id: pedido.orderID,
        p_draft_order_id: pedido.draftOrderId || null,
        p_etapa_kanban: pedido.etapaKanban || 'Orçamento',
        p_email: pedido.email || '',
        p_nome: pedido.nome || 'Cliente em Potencial',
        p_endereco: pedido.endereco || 'Em preenchimento',
        p_valor_total_geral: pedido.valorTotalGeral || 0,
        p_valor_total_curadoria: pedido.valorTotalCuradoria || 0,
        p_qtd_livros_com_curadoria: pedido.qtdLivrosComCuradoria || 0,
        p_cupom_aplicado: pedido.cupomAplicado || null,
        p_valor_desconto_cupom: pedido.valorDescontoCupom || 0,
        p_livros: pedido.livros || [],
        p_updated_at: pedido.updatedAt || new Date().toISOString(),
        p_pix_chave_unica: pedido.pixChaveUnica || null,
      });
    } catch {
      // Fallback silencioso caso a RPC ainda não exista ou esteja offline
    }
  };

  useEffect(() => {
    if (!isAuthenticated || !isTestSandboxUser) return;
    try {
      localStorage.setItem('lembrei_sandbox_orders', JSON.stringify(pedidosRegistrados));
    } catch {
      // ignore storage quota errors
    }
  }, [isAuthenticated, isTestSandboxUser, pedidosRegistrados]);

  useEffect(() => {
    if (!isAuthenticated) return;
    if (isTestSandboxUser) {
      try {
        const salvo = localStorage.getItem('lembrei_sandbox_orders');
        setPedidosRegistrados(salvo ? (JSON.parse(salvo) as PedidoConfirmado[]) : []);
      } catch {
        setPedidosRegistrados([]);
      }
      return;
    }
    let ativo = true;
    const carregarPedidosSupabase = async () => {
      try {
        const { data, error } = await supabase
          .from('kanban_orders')
          .select('*')
          .order('updated_at', { ascending: false });
        if (error || !data || !ativo) return;

        const mapeados: PedidoConfirmado[] = data.map((row: Record<string, unknown>) => ({
          orderID: String(row.order_id),
          draftOrderId: row.draft_order_id ? String(row.draft_order_id) : undefined,
          timestamp: String(row.created_at || new Date().toISOString()),
          updatedAt: String(row.updated_at || row.created_at || new Date().toISOString()),
          etapaKanban: String(row.etapa_kanban || 'Orçamento'),
          email: String(row.email || ''),
          nome: String(row.nome || 'Cliente em Potencial'),
          endereco: String(row.endereco || 'Em preenchimento'),
          valorTotalGeral: Number(row.valor_total_geral || 0),
          valorTotalCuradoria: Number(row.valor_total_curadoria || 0),
          qtdLivrosComCuradoria: Number(row.qtd_livros_com_curadoria || 0),
          cupomAplicado: row.cupom_aplicado ? String(row.cupom_aplicado) : undefined,
          valorDescontoCupom: Number(row.valor_desconto_cupom || 0),
          livros: Array.isArray(row.livros) ? (row.livros as PedidoConfirmado['livros']) : [],
          cor: row.cor ? String(row.cor) : undefined,
          emoji: row.emoji ? String(row.emoji) : undefined,
          etapaDatas: Array.isArray(row.etapa_datas) ? (row.etapa_datas as PedidoConfirmado['etapaDatas']) : undefined,
          dataLivre: row.data_livre ? String(row.data_livre) : undefined,
          pixChaveUnica: row.pix_chave_unica ? String(row.pix_chave_unica) : undefined,
        }));

        setPedidosRegistrados((prev) => {
          const idsRemotos = new Set(mapeados.map((m) => m.orderID));
          const locaisExtras = prev.filter((p) => !idsRemotos.has(p.orderID));
          return [...mapeados, ...locaisExtras];
        });
      } catch {
        // ignore
      }
    };
    carregarPedidosSupabase();
    return () => {
      ativo = false;
    };
  }, [isAuthenticated]);

  useEffect(() => {
    try {
      localStorage.setItem('lembrei_pedidos_registrados', JSON.stringify(pedidosRegistrados));
    } catch {
      // ignore storage quota errors
    }
  }, [pedidosRegistrados]);

  // Limpeza automática de pedidos no Carrinho após X dias sem movimentação
  useEffect(() => {
    const dias = config.dias_expiracao_carrinho;
    if (!dias || dias <= 0) return;

    const limiteMs = dias * 24 * 60 * 60 * 1000;
    const agora = Date.now();

    setPedidosRegistrados((prev) => {
      const filtrados = prev.filter((p) => {
        if ((p.etapaKanban || 'Orçamento') !== 'Carrinho') return true;
        const ultimaMov = new Date(p.updatedAt || p.timestamp).getTime();
        if (Number.isNaN(ultimaMov)) return true;
        return agora - ultimaMov <= limiteMs;
      });
      return filtrados.length === prev.length ? prev : filtrados;
    });
  }, [config.dias_expiracao_carrinho]);

  // Books workspace state
  const [livros, setLivros] = useState<LivroItem[]>([
    {
      id: 1,
      artista: '',
      livro: '',
      paginas: CONFIG_PADRAO.paginas_minimas_volume_unico || 32,
      copiasFine: 0,
      copiasPocket: 0,
      salvoNoCarrinho: false,
    },
  ]);

  // Modals
  const [modalCuradoriaAberto, setModalCuradoriaAberto] = useState(false);
  const [modalCheckoutAberto, setModalCheckoutAberto] = useState(false);
  const [modalInstaladorAberto, setModalInstaladorAberto] = useState(false);
  const [modalParametrosAberto, setModalParametrosAberto] = useState(false);

  const [curadoriaLivroIds, setCuradoriaLivroIds] = useState<number[]>([]);
  const [valorTotalCuradoriaCalculado, setValorTotalCuradoriaCalculado] = useState<number>(0);
  const [alerta, setAlerta] = useState<string | null>(null);
  const [pedidoConcluido, setPedidoConcluido] = useState<PedidoConfirmado | null>(null);

  const carregarUsuariosTenant = useCallback(async () => {
    if (!isAuthenticated || !isAdminRole(userRole)) {
      setUsuariosSistema([]);
      setErroUsuarios(null);
      return;
    }

    setLoadingUsuarios(true);
    const { data, error } = await listTenantUsers();
    setUsuariosSistema(data);
    setErroUsuarios(error);
    setLoadingUsuarios(false);
  }, [isAuthenticated, userRole]);

  useEffect(() => {
    carregarUsuariosTenant();
  }, [carregarUsuariosTenant]);

  // URL Params Check: Caminho paralelo de acesso dedicado para administradores e usuários (?access=admin ou ?access=restricted)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sub = params.get('subdomain');
    const isInstall = params.get('install');
    const accessMode = params.get('access');

    if (sub) {
      setSubdominio(sub);
    } else if (tenant?.subdomain) {
      setSubdominio(tenant.subdomain);
    }
    if (isInstall === 'true' && userRole === 'SUPER USER') {
      setModalInstaladorAberto(true);
    }
    if (!authLoading && !isAuthenticated && (accessMode === 'admin' || accessMode === 'restricted' || accessMode === 'user')) {
      setModalLoginAberto(true);
    }
  }, [userRole, tenant?.subdomain, authLoading, isAuthenticated]);

  // Handle Book Item Updates
  const handleAtualizarLivro = (index: number, campos: Partial<LivroItem>) => {
    setLivros((prev) => {
      const novos = [...prev];
      novos[index] = { ...novos[index], ...campos };
      return novos;
    });
  };

  const handleAdicionarLivro = () => {
    setLivros((prev) => [
      ...prev,
      {
        id: prev.length + 1,
        artista: '',
        livro: '',
        paginas: config.paginas_minimas_volume_unico || 32,
        copiasFine: 0,
        copiasPocket: 0,
        salvoNoCarrinho: false,
      },
    ]);
    setTimeout(() => {
      window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    }, 100);
  };

  const handleRemoverLivro = (index: number) => {
    if (livros.length <= 1) return;
    setLivros((prev) => prev.filter((_, i) => i !== index));
  };

  const handleToggleCarrinho = (index: number) => {
    const livro = livros[index];
    const calc = calcularLivroCompleto(livro.paginas, livro.copiasFine, livro.copiasPocket, config);
    if (calc.valorTotalLivro === 0) {
      dispararAlerta('Selecione pelo menos uma cópia Fine.Art ou Pocket para adicionar ao carrinho.');
      return;
    }
    handleAtualizarLivro(index, { salvoNoCarrinho: !livro.salvoNoCarrinho });
  };

  const dispararAlerta = (msg: string) => {
    setAlerta(msg);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => setAlerta(null), 8000);
  };

  const livrosNoCarrinho = livros.filter((l) => l.salvoNoCarrinho);

  // Calculation of Subtotal and Discounts
  let valorTotalLivrosCarrinho = 0;
  livrosNoCarrinho.forEach((item) => {
    const calc = calcularLivroCompleto(item.paginas, item.copiasFine, item.copiasPocket, config);
    valorTotalLivrosCarrinho += calc.valorTotalLivro;
  });

  // Calculate Cupom Discount
  let valorDescontoCupom = 0;
  if (cupomAplicado) {
    if (cupomAplicado.valorDesconto > 0) {
      valorDescontoCupom = cupomAplicado.valorDesconto;
    } else if (cupomAplicado.porcentagemDesconto > 0) {
      valorDescontoCupom = (valorTotalLivrosCarrinho * cupomAplicado.porcentagemDesconto) / 100;
    }
  }

  const valorTotalCarrinhoComDesconto = Math.max(0, valorTotalLivrosCarrinho - valorDescontoCupom);

  const oportunidadesUpsell = gerarOportunidadesUpsell(
    livros,
    config,
    handleAtualizarLivro,
    handleAdicionarLivro
  );

  // Apply Coupon Logic
  const handleValidarAplicarCupom = () => {
    if (!cupomInput.trim()) return;

    const chaveUpper = cupomInput.trim().toUpperCase();
    const cupomEncontrado = cuponsDB.find(
      (c) => c.nome.toUpperCase() === chaveUpper && c.status === 'Ativo'
    );

    if (cupomEncontrado) {
      setCupomAplicado(cupomEncontrado);
      setCupomMensagem({ tipo: 'sucesso', texto: `Cupom "${cupomEncontrado.nome}" aplicado com sucesso!` });
    } else {
      setCupomMensagem({ tipo: 'erro', texto: 'Cupom inválido ou expirado.' });
    }
  };

  const handleRemoverCupom = () => {
    setCupomAplicado(null);
    setCupomInput('');
    setCupomMensagem(null);
  };

  const sincronizarCarrinhoNoKanban = (emailOpcional?: string) => {
    const agora = new Date().toISOString();
    const emailUsuario = emailOpcional?.trim().toLowerCase() || userEmail.trim().toLowerCase() || '';
    const nomeUsuario = userName.trim() || 'Cliente em Potencial';

    const livrosSnapshot = (livrosNoCarrinho.length > 0 ? livrosNoCarrinho : livros).map((l) => {
      const c = calcularLivroCompleto(l.paginas, l.copiasFine, l.copiasPocket, config);
      return {
        id: l.id,
        artista: l.artista || 'Não informado',
        livro: l.livro || 'Não informado',
        paginas: l.paginas,
        copiasFine: l.copiasFine,
        copiasPocket: l.copiasPocket,
        subtotal: c.valorTotalLivro,
        temCuradoria: curadoriaLivroIds.includes(l.id),
        valorCuradoria: 0,
        descVolFine: '',
        numCapFine: 0,
        artCountFine: 0,
        descVolPocket: '',
        numCapPocket: 0,
        artCountPocket: 0,
      };
    });

    setPedidosRegistrados((prev) => {
      const idx = prev.findIndex(
        (p) =>
          (p.draftOrderId === draftOrderId || p.orderID === draftOrderId) &&
          (p.etapaKanban || 'Orçamento') === 'Carrinho'
      );

      if (idx >= 0) {
        const atualizado: PedidoConfirmado = {
          ...prev[idx],
          updatedAt: agora,
          email: emailUsuario || prev[idx].email,
          nome: nomeUsuario !== 'Cliente em Potencial' ? nomeUsuario : prev[idx].nome,
          valorTotalGeral: valorTotalCarrinhoComDesconto,
          valorTotalCuradoria: valorTotalCuradoriaCalculado,
          qtdLivrosComCuradoria: curadoriaLivroIds.length,
          cupomAplicado: cupomAplicado?.nome,
          valorDescontoCupom: valorDescontoCupom,
          livros: livrosSnapshot,
        };
        const copia = [...prev];
        copia[idx] = atualizado;
        void persistirPedidoSupabase(atualizado);
        return copia;
      }

      const orderTemp: PedidoConfirmado = {
        orderID: draftOrderId,
        draftOrderId,
        timestamp: agora,
        updatedAt: agora,
        email: emailUsuario,
        nome: nomeUsuario,
        endereco: 'Em preenchimento',
        valorTotalGeral: valorTotalCarrinhoComDesconto,
        valorTotalCuradoria: valorTotalCuradoriaCalculado,
        qtdLivrosComCuradoria: curadoriaLivroIds.length,
        cupomAplicado: cupomAplicado?.nome,
        valorDescontoCupom: valorDescontoCupom,
        etapaKanban: 'Carrinho',
        livros: livrosSnapshot,
      };

      void persistirPedidoSupabase(orderTemp);
      return [orderTemp, ...prev];
    });
  };

  const iniciarCheckout = () => {
    if (livrosNoCarrinho.length === 0) {
      dispararAlerta('Seu carrinho está vazio. Adicione pelo menos um livro para prosseguir.');
      return;
    }

    const faltamDados = livrosNoCarrinho.some((l) => !l.artista.trim() || !l.livro.trim());
    if (faltamDados) {
      dispararAlerta('Por favor, preencha o Nome do Artista e o Nome do Livro / Ano de todos os itens do carrinho.');
      return;
    }

    // Atualiza imediatamente o Kanban na etapa Carrinho (cliente logado ou não)
    sincronizarCarrinhoNoKanban();
    setModalCuradoriaAberto(true);
  };

  const handleEmailInseridoParaCarrinho = (emailDigitado: string) => {
    if (!emailDigitado || !emailDigitado.includes('@') || emailDigitado.trim().length < 5) return;
    sincronizarCarrinhoNoKanban(emailDigitado);
    void resolveCheckoutPerson({ email: emailDigitado });
  };

  const handleConfirmarCuradoria = (selecionadosIds: number[], totalCuradoria: number) => {
    setCuradoriaLivroIds(selecionadosIds);
    setValorTotalCuradoriaCalculado(totalCuradoria);
    setModalCuradoriaAberto(false);
    setModalCheckoutAberto(true);
  };

  const handlePedidoConcluido = (dados: PedidoConfirmado) => {
    const agora = new Date().toISOString();
    const pedidoComEtapa: PedidoConfirmado = {
      ...dados,
      draftOrderId,
      updatedAt: agora,
      etapaKanban: 'Orçamento',
    };

    setPedidosRegistrados((prev) => {
      // Remove a entrada de Carrinho correspondente (por draftOrderId ou email) e promove para Orçamento
      const filtrado = prev.filter(
        (p) =>
          p.etapaKanban !== 'Carrinho' ||
          (p.draftOrderId !== draftOrderId &&
            p.orderID !== draftOrderId &&
            (!dados.email || p.email.toLowerCase() !== dados.email.toLowerCase()))
      );
      return [pedidoComEtapa, ...filtrado];
    });

    const novoDraft = `CARRINHO-${Date.now().toString().slice(-6)}`;
    setDraftOrderId(novoDraft);
    try {
      sessionStorage.setItem('lembrei_draft_order_id', novoDraft);
    } catch {
      // ignore
    }

    if (dados.email) {
      void resolveCheckoutPerson({ email: dados.email });
    }
    void syncGuestPreferences({ lastOrderId: pedidoComEtapa.orderID }, livros);
    void persistirPedidoSupabase(pedidoComEtapa);
    setModalCheckoutAberto(false);
    setPedidoConcluido(pedidoComEtapa);
  };

  const reiniciarCalculadora = () => {
    setLivros([
      {
        id: 1,
        artista: '',
        livro: '',
        paginas: config.paginas_minimas_volume_unico || 32,
        copiasFine: 0,
        copiasPocket: 0,
        salvoNoCarrinho: false,
      },
    ]);
    setCuradoriaLivroIds([]);
    setValorTotalCuradoriaCalculado(0);
    setCupomAplicado(null);
    setCupomInput('');
    setCupomMensagem(null);
    setPedidoConcluido(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const pixEmailInFlightRef = React.useRef<Set<string>>(new Set());

  // Kanban Stage Handlers
  const handleMoverPedidoEtapa = (orderID: string, novaEtapaNome: string) => {
    const agora = new Date().toISOString();
    const ator = userEmail || userRole || 'system';
    const pedidoAtual = pedidosRegistrados.find((p) => p.orderID === orderID);
    const etapaAnterior = pedidoAtual?.etapaKanban || 'Orçamento';

    console.log(`[KANBAN] Iniciando movimentação: ${orderID} (${etapaAnterior} -> ${novaEtapaNome})`);

    setPedidosRegistrados((prev) =>
      prev.map((p) => {
        if (p.orderID !== orderID) return p;
        const historicoAtual = p.historicoEvolucao || [
          { etapa: etapaAnterior, timestamp: p.timestamp, actor: 'system' },
        ];
        return {
          ...p,
          etapaKanban: novaEtapaNome,
          updatedAt: agora,
          historicoEvolucao: [
            ...historicoAtual,
            {
              etapa: `moveu de "${etapaAnterior}" para "${novaEtapaNome}"`,
              timestamp: agora,
              actor: ator,
            },
          ],
        };
      })
    );

    const persistirEExecutarAcoes = async () => {
      if (supabase && !isTestSandboxUser) {
        const { error } = await supabase
          .from('kanban_orders')
          .update({ etapa_kanban: novaEtapaNome, updated_at: agora })
          .eq('order_id', orderID);
        if (error) {
          console.error('[KANBAN] Falha ao persistir etapa:', error.message);
          return;
        }
        console.log(`[KANBAN] Persistência confirmada: ${orderID} -> ${novaEtapaNome}`);
      }

      if (!pedidoAtual) return;

      if (novaEtapaNome === 'Pedido confirmado$$') {
        void promoverClienteDePedido(supabase, tenant?.id || 'default', {
          nome: pedidoAtual.nome,
          email: pedidoAtual.email,
          endereco: pedidoAtual.endereco,
        });
      }

      if (novaEtapaNome === 'PIX ENVIADO' && etapaAnterior !== 'PIX ENVIADO' && pedidoAtual.email) {
        if (pixEmailInFlightRef.current.has(orderID)) {
          console.log(`[EMAIL] Evento duplicado ignorado para ${orderID}`);
          return;
        }
        pixEmailInFlightRef.current.add(orderID);

        const templatePix = mensagensDinamicas.find((m) => m.id === 'MSG-PIX-24H' && m.ativo);
        const chavePix = pedidoAtual.pixChaveUnica?.trim() || '(chave PIX não informada)';
        const corpoBase =
          templatePix?.mensagem ||
          'Olá {{nome}}, segue a sua chave PIX única para pagamento do pedido {{orderID}} no valor de R$ {{valorTotal}}: {{pixChaveUnica}}. Atenção: esta chave tem validade de 24 horas.';
        const textoFinal = corpoBase
          .replace(/\{\{nome\}\}/g, pedidoAtual.nome || 'Cliente')
          .replace(/\{\{orderID\}\}/g, pedidoAtual.orderID)
          .replace(/\{\{valorTotal\}\}/g, pedidoAtual.valorTotalGeral.toFixed(2))
          .replace(/\{\{pixChaveUnica\}\}/g, chavePix);

        console.log(`[EMAIL] Iniciando envio PIX ENVIADO para ${pedidoAtual.email} (${orderID})`);
        const { html, text } = buildPixEmailContent(pedidoAtual, textoFinal);
        const res = await sendEmail({
          to: pedidoAtual.email,
          subject: `[Lembrei.Art] Chave PIX Única do Pedido ${pedidoAtual.orderID} (Validade 24h)`,
          text,
          html,
        });

        if (!res.success) {
          pixEmailInFlightRef.current.delete(orderID);
          console.error(
            `[EMAIL] Falha ao enviar (${res.stage || 'unknown'}, status ${res.status || 'n/a'}):`,
            res.error
          );
        } else {
          console.log('[EMAIL] Envio confirmado pelo Resend. ID:', res.id);
        }
      }
    };

    void persistirEExecutarAcoes();
  };

  const handleAdicionarEtapaKanban = (nomeEtapa: string) => {
    const novaEtapa: KanbanStage = {
      id: `stg-${Date.now()}`,
      nome: nomeEtapa,
      ordem: etapasKanban.length + 1,
    };
    setEtapasKanban((prev) => [...prev, novaEtapa]);
  };

  const handleRemoverEtapaKanban = (etapaId: string) => {
    setEtapasKanban((prev) => prev.filter((e) => e.id !== etapaId));
  };

  return (
    <div className={`min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans ${userRole === 'CLIENTE' && !pedidoConcluido ? 'pb-32' : ''}`}>
      {/* Navbar */}
      <Navbar
        subdominio={subdominio}
        totalCarrinho={valorTotalCarrinhoComDesconto}
        qtdItensCarrinho={livrosNoCarrinho.length}
        qtdOportunidadesUpsell={oportunidadesUpsell.length}
        userRole={userRole}
        userEmail={userEmail}
        userName={userName}
        userAvatarUrl={userAvatarUrl}
        tenantName={tenant?.name}
        isAuthenticated={isAuthenticated}
        authLoading={authLoading}
        abaAdminAtiva={abaAdminAtiva}
        onSelectAbaAdmin={(aba) => setAbaAdminAtiva(aba)}
        onAbrirInstalador={() => setModalInstaladorAberto(true)}
        onAbrirParametros={() => setModalParametrosAberto(true)}
        onAbrirCheckout={iniciarCheckout}
        onLoginClick={() => setModalLoginAberto(true)}
        onLogoutClick={async () => {
          await signOut();
          setAbaAdminAtiva('dashboard');
        }}
      />

      {/* Desktop Layout: Barra Lateral Esquerda Colapsável (apenas autenticado) + Conteúdo Principal */}
      <div className="flex-1 flex min-w-0">
        {isAuthenticated && (
          <DesktopSidebar
            isAuthenticated={isAuthenticated}
            userRole={userRole}
            userName={userName}
            userEmail={userEmail}
            abaAtiva={abaAdminAtiva}
            viewMode={dashboardViewMode}
            buscaGlobal={buscaGlobal}
            onChangeBuscaGlobal={setBuscaGlobal}
            onSelectAba={(aba) => setAbaAdminAtiva(aba)}
            onSelectViewMode={(mode) => setDashboardViewMode(mode)}
            onOpenInstaller={() => setModalInstaladorAberto(true)}
            onOpenLogin={() => setModalLoginAberto(true)}
            onSignOut={async () => {
              await signOut();
              setAbaAdminAtiva('dashboard');
            }}
          />
        )}
        {/* Main Content Area */}
        <main className="flex-1 min-w-0 w-full p-0">
        {/* Sandbox Banner (Admin) */}
        {isAuthenticated && isTestSandboxUser && (
          <div className="mb-4 px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs sm:text-sm font-semibold flex items-center justify-between gap-3">
            <span>🧪 AMBIENTE DE TESTES (SANDBOX): espacolimitescomafeto@gmail.com — alterações no Kanban não afetam o banco de dados de produção.</span>
          </div>
        )}
        {/* Sandbox Banner (Visão do Cliente) */}
        {isClientSandboxRoute && (
          <div className="mb-4 px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs sm:text-sm font-semibold flex items-center justify-between gap-3">
            <span>🧪 AMBIENTE DE TESTES (VISÃO DO CLIENTE): pedidos simulados aqui não são gravados no banco de dados de produção.</span>
          </div>
        )}
        {/* OAuth / Auth Error Banner */}
        {authError && (
          <div
            onClick={clearAuthError}
            className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 text-xs sm:text-sm font-semibold flex items-center justify-between gap-3 shadow-2xs cursor-pointer animate-fadeIn"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{authError}</span>
            </div>
            <span className="text-xs text-rose-500 underline shrink-0">Fechar</span>
          </div>
        )}
        {/* Alert Banner */}
        {alerta && (
          <div
            onClick={() => setAlerta(null)}
            className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 text-xs sm:text-sm font-semibold flex items-center justify-between gap-3 shadow-2xs cursor-pointer animate-fadeIn"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{alerta}</span>
            </div>
            <span className="text-xs text-rose-500 underline shrink-0">Fechar</span>
          </div>
        )}

        {/* PERFIL CLIENTE VIEW vs ÁREA RESTRITA PROTEGIDA */}
        {userRole === 'CLIENTE' ? (
          <div>
            {/* View 1: Order Completed Success Screen (Exact Report replica) */}
            {pedidoConcluido ? (
              <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xl text-center space-y-5 animate-fadeIn my-6">
                <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-2xs">
                  <CheckCircle2 className="w-8 h-8" />
                </div>

                <div>
                  <span className="px-2.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold text-[10px] uppercase tracking-wider border border-emerald-200">
                    Pedido Realizado com Sucesso
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-2 uppercase tracking-tight">
                    Orçamento Confirmado!
                  </h2>
                  <p className="text-slate-600 text-xs sm:text-sm mt-1">
                    Enviamos os detalhes e a confirmação para <strong>{pedidoConcluido.email}</strong>.
                  </p>
                </div>

                {/* Order Details Report - Exact format specified */}
                <div className="bg-slate-50 rounded-xl p-5 border border-slate-200 text-left space-y-3.5 text-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2.5 border-b border-slate-200 gap-1">
                    <div>
                      <span className="font-bold text-slate-500 uppercase text-[10px]">ID do Pedido</span>
                      <div className="font-mono font-bold text-slate-900 text-xs sm:text-sm">
                        {pedidoConcluido.orderID}
                      </div>
                    </div>
                    <div className="text-slate-500 text-xs font-mono">
                      {new Date(pedidoConcluido.timestamp).toLocaleString('pt-BR')}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-2.5 border-b border-slate-200">
                    <div>
                      <strong className="block text-slate-700 font-bold uppercase text-[10px]">
                        Comprador:
                      </strong>
                      <span className="text-slate-800 font-semibold">{pedidoConcluido.nome}</span>
                    </div>
                    <div>
                      <strong className="block text-slate-700 font-bold uppercase text-[10px]">
                        Endereço de Entrega:
                      </strong>
                      <span className="text-slate-800">{pedidoConcluido.endereco}</span>
                    </div>
                  </div>

                  {/* Items list in exact required format */}
                  <div className="space-y-2">
                    <strong className="block text-slate-700 font-bold uppercase tracking-wider text-[10px]">
                      Itens do Pedido:
                    </strong>
                    {pedidoConcluido.livros.map((l, i) => (
                      <div key={i} className="p-3 bg-white rounded-lg border border-slate-200 space-y-1">
                        <div className="flex items-center justify-between font-bold text-slate-900">
                          <span>
                            {l.artista} — {l.livro}
                          </span>
                          <span className="font-mono">R$ {(l.subtotal + l.valorCuradoria).toFixed(2)}</span>
                        </div>
                        <div className="text-slate-600 text-[11px] space-y-1">
                          {l.copiasFine > 0 && (
                            <div>
                              • {l.copiasFine} {l.copiasFine === 1 ? 'cópia' : 'cópias'} | Fine.Art (30x30) CAPA DURA | {l.descVolFine} | {l.artCountFine} artes = R$ {l.subtotal.toFixed(2)}
                            </div>
                          )}
                          {l.copiasPocket > 0 && (
                            <div>
                              • {l.copiasPocket} {l.copiasPocket === 1 ? 'cópia' : 'cópias'} | Pocket (21x21) CAPA DURA | {l.descVolPocket} | {l.artCountPocket} artes = R$ {l.subtotal.toFixed(2)}
                            </div>
                          )}
                          {l.temCuradoria && (
                            <div className="text-indigo-600 font-semibold flex items-center gap-1">
                              <Sparkles className="w-3.5 h-3.5" />
                              Curadoria Especializada inclusa
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {pedidoConcluido.cupomAplicado && (
                    <div className="flex justify-between items-center text-xs text-indigo-700 font-bold pt-2 border-t border-slate-200">
                      <span>Cupom Aplicado ({pedidoConcluido.cupomAplicado}):</span>
                      <span className="font-mono">- R$ {(pedidoConcluido.valorDescontoCupom || 0).toFixed(2)}</span>
                    </div>
                  )}

                  <div className="pt-2.5 border-t border-dashed border-slate-300 flex items-center justify-between text-sm font-bold text-slate-900">
                    <span>VALOR TOTAL GERAL:</span>
                    <span className="text-xl font-mono font-bold text-emerald-600">
                      R$ {pedidoConcluido.valorTotalGeral.toFixed(2)}
                    </span>
                  </div>
                </div>

                <button
                  onClick={reiniciarCalculadora}
                  className="w-full sm:w-auto px-6 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider shadow-sm transition-all inline-flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Calcular Novo Orçamento</span>
                </button>
              </div>
            ) : (
              /* View 2: Cliente Calculator Workspace */
              <div className="space-y-5">
                {/* 3. CUPOM DE DESCONTO & UNIFIED DISCOUNT BAR AT TOP */}
                <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="w-full sm:w-auto flex-1">
                      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                        <Ticket className="w-3.5 h-3.5 text-indigo-600" />
                        CUPOM DE DESCONTO
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Digite seu cupom aqui (Ex: BENVINDO10)"
                          className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold font-mono uppercase text-slate-900 focus:bg-white focus:border-indigo-600 outline-none"
                          value={cupomInput}
                          onChange={(e) => setCupomInput(e.target.value)}
                        />
                        {cupomAplicado ? (
                          <button
                            onClick={handleRemoverCupom}
                            className="px-4 py-2 bg-rose-100 hover:bg-rose-200 text-rose-700 font-bold text-xs uppercase rounded-xl transition-colors"
                          >
                            Remover
                          </button>
                        ) : (
                          <button
                            onClick={handleValidarAplicarCupom}
                            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase rounded-xl transition-colors shrink-0 shadow-xs"
                          >
                            Aplicar
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {cupomMensagem && (
                    <div
                      className={`p-2.5 rounded-lg text-xs font-bold flex items-center gap-2 ${
                        cupomMensagem.tipo === 'sucesso'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{cupomMensagem.texto}</span>
                    </div>
                  )}

                  {/* Barra Dinâmica de Desconto Customizável (Integrada com mensagens dinâmicas) */}
                  <div className="mt-2 p-3 bg-slate-900 text-white rounded-xl flex items-center justify-between gap-3 text-xs shadow-inner">
                    <div className="flex items-center gap-2 font-medium">
                      <Percent className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>
                        {cupomAplicado
                          ? `Desconto Ativo: Cupom ${cupomAplicado.nome} (-R$ ${valorDescontoCupom.toFixed(2)})`
                          : mensagensDinamicas.find((m) => m.ativo)
                          ? `${mensagensDinamicas.find((m) => m.ativo)?.titulo}: ${mensagensDinamicas.find((m) => m.ativo)?.mensagem}`
                          : oportunidadesUpsell.length > 0
                          ? `Oportunidade de Desconto: ${oportunidadesUpsell[0].titulo}`
                          : 'Adicione itens para liberar os melhores descontos do lote.'}
                      </span>
                    </div>
                    {oportunidadesUpsell.length > 0 && !cupomAplicado && (
                      <button
                        onClick={oportunidadesUpsell[0].aplicar}
                        className="px-3 py-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[11px] uppercase rounded-lg shrink-0 transition-colors"
                      >
                        Aproveitar
                      </button>
                    )}
                  </div>
                </div>

                {/* List of Book Cards */}
                <div className="space-y-4">
                  {livros.map((item, index) => {
                    const nudgesDoLivro = oportunidadesUpsell.filter((n) => n.livroId === item.id);
                    return (
                      <BookCard
                        key={item.id}
                        item={item}
                        index={index}
                        config={config}
                        totalLivros={livros.length}
                        nudgesDoLivro={nudgesDoLivro}
                        onAtualizar={handleAtualizarLivro}
                        onRemover={handleRemoverLivro}
                        onToggleCarrinho={handleToggleCarrinho}
                      />
                    );
                  })}
                </div>

                {/* Add New Book Button */}
                <div className="pt-2 flex justify-center">
                  <button
                    id="btn-criar-novo-livro"
                    onClick={handleAdicionarLivro}
                    className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white hover:bg-slate-50 border-2 border-dashed border-indigo-300 text-indigo-600 font-bold text-xs uppercase tracking-wider shadow-2xs hover:border-indigo-500 transition-all flex items-center justify-center gap-2"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Adicionar Novo Livro no Orçamento</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* ÁREA RESTRITA PROTEGIDA (SUPER USER, ADMIN, USER) */
          <div className="space-y-4">
            {isAdminRole(userRole) && !googleCalendarConnected && !googleCalendarLoading && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div className="text-xs">
                    <div className="font-bold text-slate-900 uppercase tracking-wide">
                      Autorização Pendente: Google Agenda do Tenant
                    </div>
                    <p className="text-slate-600 mt-0.5">
                      Somente administradores do tenant autorizam o acesso ao Google Calendar. Conecte agora para habilitar a sincronização da agenda.
                    </p>
                    {googleCalendarError && (
                      <p className="text-rose-700 font-semibold mt-1">{googleCalendarError}</p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={connectGoogleCalendar}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider shrink-0 shadow-xs transition-colors cursor-pointer"
                >
                  Adicionar Google Agenda
                </button>
              </div>
            )}

            {abaAdminAtiva === 'dashboard' && (
              <DashboardKanban
                userRole={userRole}
                pedidos={pedidosRegistrados}
                etapas={etapasKanban}
                onMoverPedidoEtapa={handleMoverPedidoEtapa}
                onDeletarPedido={async (orderID) => {
                  const pedidoBackup = pedidosRegistrados.find((p) => p.orderID === orderID);
                  setPedidosRegistrados((prev) => prev.filter((p) => p.orderID !== orderID));
                  if (supabase && !isTestSandboxUser) {
                    const { data, error } = await supabase
                      .from('kanban_orders')
                      .delete()
                      .eq('order_id', orderID)
                      .select('order_id');

                    if (error || !data || data.length === 0) {
                      console.error('[KANBAN] Falha ao deletar pedido no Supabase:', error || 'Nenhuma linha removida (verifique sessão/RLS).');
                      if (pedidoBackup) {
                        setPedidosRegistrados((prev) => [pedidoBackup, ...prev]);
                      }
                      alert('Não foi possível excluir o pedido no banco de dados. Verifique sua conexão ou sessão de administrador.');
                    } else {
                      console.log(`[KANBAN] Pedido excluído do Supabase: ${orderID}`);
                    }
                  }
                }}
                onQualificarPedido={(orderID, qual) => {
                  setPedidosRegistrados((prev) =>
                    prev.map((p) =>
                      p.orderID === orderID
                        ? {
                            ...p,
                            ...(qual.cor !== undefined ? { cor: qual.cor || undefined } : {}),
                            ...(qual.emoji !== undefined ? { emoji: qual.emoji || undefined } : {}),
                          }
                        : p
                    )
                  );
                  if (supabase && !isTestSandboxUser) {
                    const updates: Record<string, string | null> = {};
                    if (qual.cor !== undefined) updates.cor = qual.cor || null;
                    if (qual.emoji !== undefined) updates.emoji = qual.emoji || null;
                    if (Object.keys(updates).length > 0) {
                      void supabase.from('kanban_orders').update(updates).eq('order_id', orderID);
                    }
                  }
                }}
                onAtualizarDatasPedido={(orderID, datas) => {
                  const agora = new Date().toISOString();
                  const ator = userEmail || userRole || 'system';
                  setPedidosRegistrados((prev) =>
                    prev.map((p) => {
                      if (p.orderID !== orderID) return p;
                      const historicoAtual = p.historicoEvolucao || [
                        { etapa: p.etapaKanban || 'Orçamento', timestamp: p.timestamp, actor: 'system' },
                      ];
                      const acao =
                        datas.pixChaveUnica !== undefined
                          ? `atualizou Chave PIX Única`
                          : datas.dataLivre !== undefined
                          ? `definiu data livre: ${datas.dataLivre || 'removida'}`
                          : `atualizou datas por etapa (${datas.etapaDatas?.length ?? 0})`;
                      return {
                        ...p,
                        ...(datas.etapaDatas !== undefined ? { etapaDatas: datas.etapaDatas } : {}),
                        ...(datas.dataLivre !== undefined ? { dataLivre: datas.dataLivre } : {}),
                        ...(datas.pixChaveUnica !== undefined ? { pixChaveUnica: datas.pixChaveUnica } : {}),
                        updatedAt: agora,
                        historicoEvolucao: [
                          ...historicoAtual,
                          { etapa: acao, timestamp: agora, actor: ator },
                        ],
                      };
                    })
                  );
                  if (supabase && !isTestSandboxUser) {
                    const updates: Record<string, unknown> = { updated_at: agora };
                    if (datas.etapaDatas !== undefined) updates.etapa_datas = datas.etapaDatas;
                    if (datas.dataLivre !== undefined) updates.data_livre = datas.dataLivre || null;
                    if (datas.pixChaveUnica !== undefined) updates.pix_chave_unica = datas.pixChaveUnica || null;
                    if (Object.keys(updates).length > 1) {
                      void supabase
                        .from('kanban_orders')
                        .update(updates)
                        .eq('order_id', orderID)
                        .then(({ error }) => {
                          if (error) {
                            console.error('[Kanban] Erro ao salvar dados do pedido no Supabase:', error);
                          }
                        });
                    }
                  }
                }}
                onAdicionarEtapa={handleAdicionarEtapaKanban}
                onRemoverEtapa={handleRemoverEtapaKanban}
                onIrParaNotificacoes={() => setAbaAdminAtiva('notificacoes')}
                googleCalendarConnected={googleCalendarConnected}
                onConectarGoogleAgenda={connectGoogleCalendar}
                viewMode={dashboardViewMode}
                onChangeViewMode={(mode) => setDashboardViewMode(mode)}
                buscaGlobal={buscaGlobal}
              />
            )}

            {abaAdminAtiva === 'regras' && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
                {/* Reutiliza o ParametersModal inline */}
                <ParametersModal
                  inline={true}
                  isOpen={true}
                  config={config}
                  appsScriptUrl={appsScriptUrl}
                  onSalvar={(novaConfig) => setConfig(novaConfig)}
                  onFechar={() => {}}
                />
              </div>
            )}

            {abaAdminAtiva === 'cupons' && (
              <CouponsPage
                userRole={userRole}
                cupons={cuponsDB}
                onAdicionarCupom={(novo) => setCuponsDB((prev) => [novo, ...prev])}
                onRemoverCupom={(id) => setCuponsDB((prev) => prev.filter((c) => c.id !== id))}
              />
            )}

            {abaAdminAtiva === 'mensagens' && (
              <DynamicDiscountModal
                userRole={userRole}
                mensagens={mensagensDinamicas}
                onAdicionarMensagem={(msg) => setMensagensDinamicas((prev) => [msg, ...prev])}
                onRemoverMensagem={(id) => setMensagensDinamicas((prev) => prev.filter((m) => m.id !== id))}
                onToggleStatusMensagem={(id) =>
                  setMensagensDinamicas((prev) =>
                    prev.map((m) => (m.id === id ? { ...m, ativo: !m.ativo } : m))
                  )
                }
              />
            )}

            {abaAdminAtiva === 'config' && (
              <SettingsPage
                userRole={userRole}
                tenantName={tenant?.name}
                emailsNotificacao={emailsNotificacao}
                usuariosSistema={usuariosSistema}
                loadingUsuarios={loadingUsuarios}
                erroUsuarios={erroUsuarios}
                googleCalendarConnected={googleCalendarConnected}
                googleCalendarEmail={googleCalendarEmail}
                googleCalendarId={googleCalendarId}
                googleCalendarLoading={googleCalendarLoading}
                googleCalendarError={googleCalendarError}
                onConectarGoogleAgenda={connectGoogleCalendar}
                onDesconectarGoogleAgenda={disconnectGoogleCalendar}
                onSalvarEmails={(emails) => setEmailsNotificacao(emails)}
                diasExpiracaoCarrinho={config.dias_expiracao_carrinho ?? 7}
                onSalvarDiasExpiracaoCarrinho={(dias) =>
                  setConfig((prev) => ({ ...prev, dias_expiracao_carrinho: dias }))
                }
                onIrParaNotificacoes={() => setAbaAdminAtiva('notificacoes')}
                onAdicionarUsuario={async (u) => {
                  const res = await authorizeTenantUser({
                    nome: u.nome,
                    email: u.email,
                    role: u.role === 'ADMIN' ? 'ADMIN' : 'USER',
                  });
                  if (!res.error) {
                    await carregarUsuariosTenant();
                  }
                  return res;
                }}
                onRemoverUsuario={async (id) => {
                  const res = await removeTenantUser(id);
                  if (!res.error) {
                    await carregarUsuariosTenant();
                  }
                  return res;
                }}
              />
            )}

            {abaAdminAtiva === 'notificacoes' && (
              <NotificationConfigPage
                onAdicionarEtapa={handleAdicionarEtapaKanban}
                userRole={userRole}
                etapas={etapasKanban}
                regrasNotificacao={regrasNotificacao}
                onSalvarRegras={(regras) => setRegrasNotificacao(regras)}
              />
            )}

            {abaAdminAtiva === 'pessoas' && (
              <PessoasView supabase={supabase} tenantId={tenant?.id || 'default'} />
            )}
          </div>
        )}
      </main>
      </div>

      {/* Floating Bottom Bar for Checkout */}
      {userRole === 'CLIENTE' && !pedidoConcluido && (
        <div className="fixed bottom-0 left-0 right-0 z-30 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 px-4 py-3 shadow-xl">
          <div className="max-w-5xl md:max-w-none mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Carrinho ({livrosNoCarrinho.length} {livrosNoCarrinho.length === 1 ? 'item' : 'itens'})
                </span>
                <div className="text-lg sm:text-xl font-mono font-bold text-white">
                  R$ {valorTotalCarrinhoComDesconto.toFixed(2)}
                </div>
              </div>
            </div>

            <button
              id="btn-flutuante-pagamento"
              onClick={iniciarCheckout}
              disabled={livrosNoCarrinho.length === 0}
              className={`px-5 sm:px-8 py-2.5 sm:py-3 rounded-lg font-bold text-xs sm:text-sm uppercase tracking-wider flex items-center gap-2 transition-all ${
                livrosNoCarrinho.length === 0
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30'
              }`}
            >
              <span>PAGAMENTO</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Modais */}
      <CuradoriaModal
        isOpen={modalCuradoriaAberto}
        livrosCarrinho={livrosNoCarrinho}
        config={config}
        onFechar={() => setModalCuradoriaAberto(false)}
        onConfirmar={handleConfirmarCuradoria}
      />

      <CheckoutModal
        isOpen={modalCheckoutAberto}
        livrosCarrinho={livrosNoCarrinho}
        curadoriaLivroIds={curadoriaLivroIds}
        config={config}
        subdominio={subdominio}
        appsScriptUrl={appsScriptUrl}
        cupomAplicado={cupomAplicado?.nome}
        valorDescontoCupom={valorDescontoCupom}
        defaultEmail={userEmail}
        defaultNome={userName}
        onEmailChange={handleEmailInseridoParaCarrinho}
        onFechar={() => setModalCheckoutAberto(false)}
        onPedidoConcluido={handlePedidoConcluido}
      />

      <InstallerModal
        isOpen={modalInstaladorAberto}
        subdominio={subdominio}
        appsScriptUrl={appsScriptUrl}
        onSalvarConfig={(novoSub, novaUrl) => {
          setSubdominio(novoSub);
          setAppsScriptUrl(novaUrl);
        }}
        onFechar={() => setModalInstaladorAberto(false)}
      />

      <ParametersModal
        isOpen={modalParametrosAberto}
        config={config}
        appsScriptUrl={appsScriptUrl}
        onSalvar={(novaConfig) => setConfig(novaConfig)}
        onFechar={() => setModalParametrosAberto(false)}
      />

      <LoginModal
        isOpen={modalLoginAberto}
        onFechar={() => setModalLoginAberto(false)}
      />
    </div>
  );
}
