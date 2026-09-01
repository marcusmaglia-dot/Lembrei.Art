import { ConfigParametros, LivroItem, CalculoLivro, UpsellNudge } from '../types';

export const CONFIG_PADRAO: ConfigParametros = {
  preco_base_fine: 588,
  valor_unitario_pagina_extra_fine: 5,
  acrescimo_volume_fine: 90,
  preco_base_pocket: 380,
  valor_unitario_pagina_extra_pocket: 3.5,
  acrescimo_volume_pocket: 50,

  paginas_minimas_volume_unico: 32,
  limite_maximo_paginas_volume: 72,
  multiplo_arredondamento: 4,
  divisor: 8,
  percentual_artes: 0.16,
  limite_minimo_paginas_volume_extra: 32,
  paginas_minimas_capitulos: 50,
  capitulos_quantidade: 3,

  desconto_paginas_extras_24_47: 0.05,
  desconto_paginas_extras_48_103: 0.10,
  desconto_paginas_extras_104_151: 0.15,
  desconto_paginas_extras_152_223: 0.20,

  desconto_copias_fine_2_3: 0.10,
  desconto_copias_fine_mais_4: 0.18,
  desconto_copias_pocket_2_3: 0.10,
  desconto_copias_pocket_mais_4: 0.18,

  desconto_dois_tamanhos_incide_pocket: 0.15,
  desconto_livros_extras: 0.08,

  valor_curadoria_por_livro: 150,
  desconto_progressivo_curadoria: 10, // 10% de desconto para as curadorias adicionais por padrão
};

/**
 * Algoritmo Dinâmico para calcular a quebra de volumes e páginas extras com base
 * nas fórmulas da planilha (K2*J2*I2 + N2*J2) suportando qualquer volume de páginas.
 */
export function calcularDistribuicaoVolumes(totalBruto: number, config: ConfigParametros) {
  const limiteMax = config.limite_maximo_paginas_volume || 72;
  const pagMinUnico = config.paginas_minimas_volume_unico || 32;
  const mmc = config.divisor || 8;

  if (totalBruto <= limiteMax) {
    const resto = totalBruto % mmc;
    const pages = resto === 0 ? totalBruto : totalBruto + (mmc - resto);
    return { numVolumes: 1, pagesPerVol: Math.max(pagMinUnico, pages), totalCalculado: Math.max(pagMinUnico, pages) };
  }

  const numVolumes = Math.ceil(totalBruto / limiteMax);
  const pagesPerVolBruto = Math.ceil(totalBruto / numVolumes);
  const restoMmc = pagesPerVolBruto % mmc;
  const pagesPerVol = restoMmc === 0 ? pagesPerVolBruto : pagesPerVolBruto + (mmc - restoMmc);
  const totalCalculado = pagesPerVol * numVolumes;

  return {
    numVolumes,
    pagesPerVol,
    totalCalculado,
  };
}

/**
 * Aplica regras dinâmicas de descontos por faixas de páginas extras e quantidade de cópias
 */
export function calcularFatorDesconto(
  paginasExtras: number,
  qtdCopias: number,
  tipo: 'fine' | 'pocket',
  config: ConfigParametros,
  mesmoLivroAmbosTamanhos: boolean
): number {
  let fatorDesconto = 0;

  // 1. Desconto por faixas de páginas extras
  if (paginasExtras >= 24 && paginasExtras <= 47) {
    fatorDesconto += config.desconto_paginas_extras_24_47;
  } else if (paginasExtras >= 48 && paginasExtras <= 103) {
    fatorDesconto += config.desconto_paginas_extras_48_103;
  } else if (paginasExtras >= 104 && paginasExtras <= 151) {
    fatorDesconto += config.desconto_paginas_extras_104_151;
  } else if (paginasExtras >= 152) {
    fatorDesconto += config.desconto_paginas_extras_152_223;
  }

  // 2. Desconto por quantidade de cópias
  if (tipo === 'fine') {
    if (qtdCopias >= 2 && qtdCopias <= 3) {
      fatorDesconto += config.desconto_copias_fine_2_3;
    } else if (qtdCopias >= 4) {
      fatorDesconto += config.desconto_copias_fine_mais_4;
    }
  } else if (tipo === 'pocket') {
    if (qtdCopias >= 2 && qtdCopias <= 3) {
      fatorDesconto += config.desconto_copias_pocket_2_3;
    } else if (qtdCopias >= 4) {
      fatorDesconto += config.desconto_copias_pocket_mais_4;
    }

    // Desconto especial se faz ambos os tamanhos
    if (mesmoLivroAmbosTamanhos) {
      fatorDesconto += config.desconto_dois_tamanhos_incide_pocket;
    }
  }

  // Teto de desconto de segurança (máximo 80%)
  return Math.min(fatorDesconto, 0.8);
}

/**
 * Core de Cálculo Avançado da Calculadora de Livros
 */
export function calcularLivroCompleto(
  paginasBrutas: number,
  copiasFine: number,
  copiasPocket: number,
  config: ConfigParametros = CONFIG_PADRAO
): CalculoLivro {
  const pagMinimaUnico = config.paginas_minimas_volume_unico;
  const percArtes = config.percentual_artes;
  const paginasMinimasCapitulos = Number(config.paginas_minimas_capitulos);
  const qtdCapitulosPorVol = Number(config.capitulos_quantidade);

  // Garante o mínimo de páginas base para o volume único
  const totalPaginas = Math.max(pagMinimaUnico, paginasBrutas);
  const estrutura = calcularDistribuicaoVolumes(totalPaginas, config);

  const comCapitulos = estrutura.pagesPerVol >= paginasMinimasCapitulos;
  const numCapitulosTotal = comCapitulos ? estrutura.numVolumes * qtdCapitulosPorVol : 0;

  const paginasExtrasPorVol = Math.max(0, estrutura.pagesPerVol - pagMinimaUnico);
  const paginasExtrasGlobal = Math.max(0, totalPaginas - pagMinimaUnico);

  const arteTotal = Math.round(totalPaginas + totalPaginas * percArtes);
  const arteVol = Math.round(arteTotal / estrutura.numVolumes);

  const mesmoLivroAmbosTamanhos = copiasFine > 0 && copiasPocket > 0;

  // Preço Unitário Fine.Art
  const precoBaseFine = config.preco_base_fine;
  const acrescimoPagFine = paginasExtrasGlobal * config.valor_unitario_pagina_extra_fine;
  const acrescimoVolFine = estrutura.numVolumes > 1 ? (estrutura.numVolumes - 1) * config.acrescimo_volume_fine : 0;
  const precoUnitFineBruto = precoBaseFine + acrescimoPagFine + acrescimoVolFine;
  const descontoFinePerc = calcularFatorDesconto(paginasExtrasGlobal, copiasFine, 'fine', config, mesmoLivroAmbosTamanhos);
  const precoUnitFineFinal = precoUnitFineBruto * (1 - descontoFinePerc);

  // Preço Unitário Pocket
  const precoBasePocket = config.preco_base_pocket;
  const acrescimoPagPocket = paginasExtrasGlobal * config.valor_unitario_pagina_extra_pocket;
  const acrescimoVolPocket = estrutura.numVolumes > 1 ? (estrutura.numVolumes - 1) * config.acrescimo_volume_pocket : 0;
  const precoUnitPocketBruto = precoBasePocket + acrescimoPagPocket + acrescimoVolPocket;
  const descontoPocketPerc = calcularFatorDesconto(paginasExtrasGlobal, copiasPocket, 'pocket', config, mesmoLivroAmbosTamanhos);
  const precoUnitPocketFinal = precoUnitPocketBruto * (1 - descontoPocketPerc);

  // Subtotais
  const subtotalFine = copiasFine * precoUnitFineFinal;
  const subtotalPocket = copiasPocket * precoUnitPocketFinal;
  const valorTotalLivro = subtotalFine + subtotalPocket;

  const descVol =
    estrutura.numVolumes > 1
      ? `${estrutura.numVolumes} volumes (médio ${estrutura.pagesPerVol} pág/vol)`
      : `${totalPaginas} pág`;

  let textoStepperBase = `${totalPaginas} pág | ${arteTotal} artes | ${estrutura.numVolumes} ${
    estrutura.numVolumes === 1 ? 'volume' : 'volumes'
  }`;
  if (estrutura.pagesPerVol >= paginasMinimasCapitulos) {
    textoStepperBase += ` com ${numCapitulosTotal} capítulos`;
  }

  return {
    totalGlobal: totalPaginas,
    numVolumes: estrutura.numVolumes,
    pagesPerVol: estrutura.pagesPerVol,
    paginasExtrasPorVol,
    paginasExtrasGlobal,
    artCount: arteTotal,
    artCountVol: arteVol,
    comCapitulos,
    numCapitulos: numCapitulosTotal,
    precoUnitFine: precoUnitFineFinal,
    precoUnitPocket: precoUnitPocketFinal,
    precoUnitFineBruto,
    precoUnitPocketBruto,
    descontoFinePerc,
    descontoPocketPerc,
    subtotalFine,
    subtotalPocket,
    valorTotalLivro,
    textoStepper: textoStepperBase,
    descricaoVolumes: descVol,
  };
}

/**
 * Motor de Inteligência de Upsell / Níveis de Conversão Baseados nos Descontos Futuros
 * Analisa o estado atual de cada livro e do carrinho para gerar mensagens diretas
 * e acionáveis para o usuário ganhar descontos.
 */
export function gerarOportunidadesUpsell(
  livros: LivroItem[],
  config: ConfigParametros,
  onAtualizarLivro: (index: number, mudancas: Partial<LivroItem>) => void,
  onAdicionarNovoLivro: () => void
): UpsellNudge[] {
  const nudges: UpsellNudge[] = [];

  livros.forEach((item, index) => {
    const calc = calcularLivroCompleto(item.paginas, item.copiasFine, item.copiasPocket, config);

    // 1. UPSELL DE CÓPIAS FINE.ART (Ex: "Coloque mais uma cópia e gere R$ X de desconto")
    if (item.copiasFine === 1) {
      const calc2Copias = calcularLivroCompleto(item.paginas, 2, item.copiasPocket, config);
      const economiaPorCopia = calc.precoUnitFineBruto * config.desconto_copias_fine_2_3;
      const economiaTotal2 = economiaPorCopia * 2;
      nudges.push({
        id: `fine-copy-2-${item.id}`,
        livroId: item.id,
        tipo: 'copia_fine',
        titulo: `Adicione +1 cópia Fine.Art e ganhe 10% OFF`,
        descricao: `Coloque mais 1 cópia e gere R$ ${economiaTotal2.toFixed(2)} de desconto imediato!`,
        acaoTexto: `+1 cópia Fine (Economize R$ ${economiaTotal2.toFixed(0)})`,
        ganhoOuEconomia: economiaTotal2,
        icone: 'Sparkles',
        destaque: true,
        aplicar: () => onAtualizarLivro(index, { copiasFine: 2 }),
      });
    } else if (item.copiasFine === 3) {
      const economiaMais4 = calc.precoUnitFineBruto * (config.desconto_copias_fine_mais_4 - config.desconto_copias_fine_2_3) * 4;
      nudges.push({
        id: `fine-copy-4-${item.id}`,
        livroId: item.id,
        tipo: 'copia_fine',
        titulo: `Desbloqueie 18% de Desconto na 4ª cópia`,
        descricao: `Adicione a 4ª cópia Fine.Art e aumente o desconto para 18% em todas!`,
        acaoTexto: `Subir para 4 cópias`,
        ganhoOuEconomia: economiaMais4,
        icone: 'Flame',
        aplicar: () => onAtualizarLivro(index, { copiasFine: 4 }),
      });
    }

    // 2. UPSELL DE CÓPIAS POCKET (21 x 21)
    if (item.copiasPocket === 1) {
      const economiaTotalPocket = calc.precoUnitPocketBruto * config.desconto_copias_pocket_2_3 * 2;
      nudges.push({
        id: `pocket-copy-2-${item.id}`,
        livroId: item.id,
        tipo: 'copia_pocket',
        titulo: `Adicione +1 Pocket e ganhe 10% OFF`,
        descricao: `Coloque mais 1 cópia Pocket (21x21) e economize R$ ${economiaTotalPocket.toFixed(2)} no lote.`,
        acaoTexto: `+1 Pocket (Economize R$ ${economiaTotalPocket.toFixed(0)})`,
        ganhoOuEconomia: economiaTotalPocket,
        icone: 'Copy',
        aplicar: () => onAtualizarLivro(index, { copiasPocket: 2 }),
      });
    }

    // 3. UPSELL COMBO: FAÇA TAMBÉM UM 21 X 21 E GANHE DESCONTO (Dois Tamanhos)
    if (item.copiasFine > 0 && item.copiasPocket === 0) {
      const calcComPocket = calcularLivroCompleto(item.paginas, item.copiasFine, 1, config);
      const economiaPocketCombo = calc.precoUnitPocketBruto * config.desconto_dois_tamanhos_incide_pocket;
      nudges.push({
        id: `combo-pocket-${item.id}`,
        livroId: item.id,
        tipo: 'dois_tamanhos',
        titulo: `Faça também um 21 x 21 e ganhe desconto!`,
        descricao: `Adicione a versão Pocket 21x21 deste livro e ganhe 15% OFF de desconto combo (R$ ${economiaPocketCombo.toFixed(2)} de economia no Pocket)!`,
        acaoTexto: `Adicionar 1 Pocket 21x21 (15% OFF)`,
        ganhoOuEconomia: economiaPocketCombo,
        icone: 'Layers',
        destaque: true,
        aplicar: () => onAtualizarLivro(index, { copiasPocket: 1 }),
      });
    } else if (item.copiasPocket > 0 && item.copiasFine === 0) {
      nudges.push({
        id: `combo-fine-${item.id}`,
        livroId: item.id,
        tipo: 'dois_tamanhos',
        titulo: `Adicione a versão Luxo 30x30 Fine.Art`,
        descricao: `Leve também a edição de luxo 30x30 e desbloqueie 15% de desconto especial na sua Pocket!`,
        acaoTexto: `Adicionar 1 Fine.Art 30x30`,
        ganhoOuEconomia: calc.precoUnitPocketBruto * config.desconto_dois_tamanhos_incide_pocket,
        icone: 'BookOpen',
        aplicar: () => onAtualizarLivro(index, { copiasFine: 1 }),
      });
    }

    // 4. UPSELL DE PÁGINAS & CAPÍTULOS (Ex: "Coloque mais páginas e ganhe 3 capítulos")
    if (calc.pagesPerVol < config.paginas_minimas_capitulos) {
      const pagsFaltantes = config.paginas_minimas_capitulos - calc.pagesPerVol;
      const pagsArredondadas = Math.ceil(pagsFaltantes / (config.multiplo_arredondamento || 4)) * (config.multiplo_arredondamento || 4);
      const novaQtdPaginas = item.paginas + pagsArredondadas;
      const artesGanhadas = Math.round(pagsArredondadas * (1 + config.percentual_artes));

      nudges.push({
        id: `capitulos-${item.id}`,
        livroId: item.id,
        tipo: 'paginas_capitulo',
        titulo: `Desbloqueie Capítulos Especiais`,
        descricao: `Coloque mais ${pagsArredondadas} páginas e ganhe ${config.capitulos_quantidade} capítulos organizados + ${artesGanhadas} artes exclusivas!`,
        acaoTexto: `Adicionar +${pagsArredondadas} páginas e desbloquear Capítulos`,
        ganhoOuEconomia: 0,
        icone: 'BookmarkCheck',
        destaque: true,
        aplicar: () => onAtualizarLivro(index, { paginas: novaQtdPaginas }),
      });
    }

    // 5. UPSELL POR FAIXAS DE PÁGINAS EXTRAS (Desconto por volume de páginas)
    const pagsExtras = calc.paginasExtrasGlobal;
    if (pagsExtras < 24 && item.paginas < 56) {
      const faltamPara24 = 24 - pagsExtras;
      nudges.push({
        id: `faixa-24-${item.id}`,
        livroId: item.id,
        tipo: 'faixa_paginas',
        titulo: `Faixa de Desconto: 5% nas páginas extras`,
        descricao: `Adicione mais ${faltamPara24} páginas e ganhe 5% de desconto sobre todas as páginas extras!`,
        acaoTexto: `Subir para ${item.paginas + faltamPara24} páginas`,
        ganhoOuEconomia: 0,
        icone: 'TrendingDown',
        aplicar: () => onAtualizarLivro(index, { paginas: item.paginas + faltamPara24 }),
      });
    } else if (pagsExtras >= 24 && pagsExtras < 48) {
      const faltamPara48 = 48 - pagsExtras;
      nudges.push({
        id: `faixa-48-${item.id}`,
        livroId: item.id,
        tipo: 'faixa_paginas',
        titulo: `Suba para 10% de Desconto por Página Extra`,
        descricao: `Com mais ${faltamPara48} páginas você dobra o desconto de páginas extras para 10% OFF!`,
        acaoTexto: `Subir para ${item.paginas + faltamPara48} páginas`,
        ganhoOuEconomia: 0,
        icone: 'TrendingDown',
        aplicar: () => onAtualizarLivro(index, { paginas: item.paginas + faltamPara48 }),
      });
    }
  });

  // 6. UPSELL GLOBAL: ADICIONAR MAIS UM LIVRO (Ex: "Crie mais um livro e desbloqueie R$ 200")
  if (livros.length === 1) {
    const totalItens = livros.reduce((acc, l) => acc + l.copiasFine + l.copiasPocket, 0);
    if (totalItens > 0) {
      nudges.push({
        id: 'livro-extra-global',
        livroId: 0,
        tipo: 'livro_extra',
        titulo: `Crie mais um livro e desbloqueie desconto de lote`,
        descricao: `Crie mais um livro e desbloqueie descontos combinados de produção para toda a coleção!`,
        acaoTexto: `+ Criar Novo Livro no Carrinho`,
        ganhoOuEconomia: 200,
        icone: 'PlusCircle',
        destaque: true,
        aplicar: () => onAdicionarNovoLivro(),
      });
    }
  }

  return nudges;
}
