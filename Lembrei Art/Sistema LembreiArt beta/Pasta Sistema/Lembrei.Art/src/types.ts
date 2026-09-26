export interface ConfigParametros {
  // Preços base
  preco_base_fine: number;
  valor_unitario_pagina_extra_fine: number;
  acrescimo_volume_fine: number;
  preco_base_pocket: number;
  valor_unitario_pagina_extra_pocket: number;
  acrescimo_volume_pocket: number;

  // Parâmetros físicos
  paginas_minimas_volume_unico: number;
  limite_maximo_paginas_volume: number;
  multiplo_arredondamento: number;
  divisor: number;
  percentual_artes: number;
  limite_minimo_paginas_volume_extra: number;
  paginas_minimas_capitulos: number;
  capitulos_quantidade: number;

  // Descontos por páginas extras
  desconto_paginas_extras_24_47: number;
  desconto_paginas_extras_48_103: number;
  desconto_paginas_extras_104_151: number;
  desconto_paginas_extras_152_223: number;

  // Descontos por cópias
  desconto_copias_fine_2_3: number;
  desconto_copias_fine_mais_4: number;
  desconto_copias_pocket_2_3: number;
  desconto_copias_pocket_mais_4: number;

  // Descontos especiais
  desconto_dois_tamanhos_incide_pocket: number;
  desconto_livros_extras: number;

  // Curadoria
  valor_curadoria_por_livro: number;
  desconto_progressivo_curadoria: number; // Porcentagem de desconto progressivo para curadorias extras
}

export type UserRole = 'SUPER USER' | 'ADMIN' | 'USER' | 'CLIENTE';

export interface UserAccount {
  id: string;
  nome: string;
  email: string;
  role: 'ADMIN' | 'USER';
}

export interface Coupon {
  id: string;
  nome: string;
  dataCriacao: string;
  dataAtivacao?: string;
  dataExpiracao?: string;
  status: 'Ativo' | 'Inativo' | 'Expirado';
  valorDesconto: number;
  porcentagemDesconto: number;
  idCliente?: string;
}

export interface DynamicDiscountMessage {
  id: string;
  titulo: string;
  mensagem: string;
  ativo: boolean;
}

export interface KanbanStage {
  id: string;
  nome: string;
  ordem: number;
}

export interface EvolutionNotificationRule {
  stageId: string;
  stageNome: string;
  notifyAdmin: boolean;
  notifyUser: boolean;
  notifyCliente: boolean;
}

export interface LivroItem {
  id: number;
  artista: string;
  livro: string;
  paginas: number;
  copiasFine: number;
  copiasPocket: number;
  salvoNoCarrinho: boolean;
  temCuradoria?: boolean;
}

export interface CalculoLivro {
  totalGlobal: number;
  numVolumes: number;
  pagesPerVol: number;
  paginasExtrasPorVol: number;
  paginasExtrasGlobal: number;
  artCount: number;
  artCountVol: number;
  comCapitulos: boolean;
  numCapitulos: number;
  precoUnitFine: number;
  precoUnitPocket: number;
  precoUnitFineBruto: number;
  precoUnitPocketBruto: number;
  descontoFinePerc: number;
  descontoPocketPerc: number;
  subtotalFine: number;
  subtotalPocket: number;
  valorTotalLivro: number;
  textoStepper: string;
  descricaoVolumes: string;
}

export interface UpsellNudge {
  id: string;
  livroId: number;
  tipo: 'copia_fine' | 'copia_pocket' | 'dois_tamanhos' | 'paginas_capitulo' | 'faixa_paginas' | 'livro_extra';
  titulo: string;
  descricao: string;
  acaoTexto: string;
  ganhoOuEconomia: number;
  aplicar: () => void;
  destaque?: boolean;
  icone: string;
}

export interface PedidoPayload {
  email: string;
  nome: string;
  endereco: string;
  subdominio?: string;
  origem?: string;
  valorTotalGeral: number;
  valorTotalCuradoria: number;
  qtdLivrosComCuradoria: number;
  cupomAplicado?: string;
  valorDescontoCupom?: number;
  livros: {
    id: number;
    artista: string;
    livro: string;
    paginas: number;
    copiasFine: number;
    copiasPocket: number;
    subtotal: number;
    temCuradoria: boolean;
    valorCuradoria: number;
    descVolFine: string;
    numCapFine: number;
    artCountFine: number;
    descVolPocket: string;
    numCapPocket: number;
    artCountPocket: number;
  }[];
}

export interface PedidoConfirmado extends PedidoPayload {
  orderID: string;
  timestamp: string;
  etapaKanban?: string;
}

