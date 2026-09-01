export interface InstallerOptions {
  subdominio: string;
  nomePastaDrive: string;
  emailAdmin?: string;
  webAppUrl?: string;
}

export function gerarCodigoInstaladorGoogleAppsScript(options: InstallerOptions): string {
  const { subdominio, nomePastaDrive } = options;

  return `/**
 * ============================================================================
 * INSTALADOR AUTOMATIZADO - CALCULADORA LEMBREIART COM UPSELL
 * Subdomínio Configurado: ${subdominio || 'calculadora.lembreiart.com.br'}
 * Pasta no Google Drive: ${nomePastaDrive || 'LembreiArt - Sistema Calculadora'}
 * ============================================================================
 * 
 * INSTRUÇÕES RÁPIDAS PARA O CLIENTE:
 * 1. Abra o Google Apps Script (https://script.google.com) ou execute este script.
 * 2. Clique em "Executar" na função "instalarSistemaNoGoogleDrive".
 * 3. Conceda as permissões do Google Drive e Planilhas solicitadas.
 * 4. O script criará a pasta no seu Drive com a Planilha de Pedidos e Parâmetros.
 * 5. Clique em "Implantar" > "Nova Implantação" > Tipo "App da Web" (Acesso: "Qualquer pessoa").
 * 6. Cole a URL gerada nas configurações do seu site / subdomínio (${subdominio}).
 */

function instalarSistemaNoGoogleDrive() {
  const NOME_PASTA = "${nomePastaDrive || 'LembreiArt - Sistema Calculadora'}";
  const NOME_PLANILHA = "CalculadoraSimplificadalembreiArtDB";
  const SUBDOMINIO = "${subdominio || 'calculadora.lembreiart.com.br'}";

  Logger.log("Iniciando instalação no Google Drive para o subdomínio: " + SUBDOMINIO);

  // 1. Cria ou obtém a pasta dedicada na raiz do Google Drive
  let pasta;
  const pastasExistentes = DriveApp.getRootFolder().getFoldersByName(NOME_PASTA);
  if (pastasExistentes.hasNext()) {
    pasta = pastasExistentes.next();
    Logger.log("Pasta já existente localizada: " + pasta.getName());
  } else {
    pasta = DriveApp.getRootFolder().createFolder(NOME_PASTA);
    Logger.log("Nova pasta criada na raiz do Drive: " + NOME_PASTA);
  }

  // 2. Cria a planilha de banco de dados dentro da pasta
  let ss;
  const arquivosPlanilha = pasta.getFilesByName(NOME_PLANILHA);
  if (arquivosPlanilha.hasNext()) {
    const file = arquivosPlanilha.next();
    ss = SpreadsheetApp.open(file);
    Logger.log("Planilha existente localizada: " + ss.getName());
  } else {
    ss = SpreadsheetApp.create(NOME_PLANILHA);
    const file = DriveApp.getFileById(ss.getId());
    file.moveTo(pasta);
    Logger.log("Planilha criada e movida para a pasta do Drive.");
  }

  // 3. Configura a aba 'Pedidos'
  let abaPedidos = ss.getSheetByName("Pedidos");
  if (!abaPedidos) {
    abaPedidos = ss.getSheets()[0];
    abaPedidos.setName("Pedidos");
    abaPedidos.appendRow([
      "OrderID", "Timestamp", "Email", "Nome", "Endereço", "Subdomínio / Origem",
      "ID Livro", "Artista", "Livro", "Págs Totais", "Volume",
      "Págs/Vol", "Arte Total", "Arte/Vol", "Capa", "Curadoria",
      "Qtd Fine", "Subtotal Fine", "Qtd Pocket", "Subtotal Pocket", "Total Geral Pedido"
    ]);
    abaPedidos.getRange(1, 1, 1, 21).setBackground("#4f46e5").setFontColor("#ffffff").setFontWeight("bold");
    abaPedidos.setFrozenRows(1);
  }

  // 4. Configura a aba 'calculadora_parametros' com as regras dinâmicas
  let abaParams = ss.getSheetByName("calculadora_parametros");
  if (!abaParams) {
    abaParams = ss.insertSheet("calculadora_parametros");
    abaParams.appendRow(["Parametro", "Descricao", "Valor"]);
    abaParams.getRange(1, 1, 1, 3).setBackground("#1f2937").setFontColor("#ffffff").setFontWeight("bold");
    
    const parametrosIniciais = [
      ["preco_base_fine", "Preço Base Livro Fine.Art 30x30", 588],
      ["valor_unitário_pagina_extra_fine", "Valor pág extra Fine.Art", 5],
      ["valor_acrescimo_volume_fine", "Acréscimo por volume extra Fine", 90],
      ["preco_base_pocket", "Preço Base Livro Pocket 21x21", 380],
      ["valor_unitário_pagina_extra_pocket", "Valor pág extra Pocket", 3.5],
      ["valor_acrescimo_volume_pocket", "Acréscimo por volume extra Pocket", 50],
      ["paginas_minimas_volume_unico", "Páginas mínimas volume único", 32],
      ["limite_máximo_paginas_volume", "Limite máximo de pág por volume", 72],
      ["multiplo_arredondamento", "Múltiplo de arredondamento", 4],
      ["divisor", "Mínimo múltiplo comum (MMC)", 8],
      ["percentual_artes", "Percentual de artes extras", 0.16],
      ["paginas_minimas_capitulos", "Páginas mínimas para desbloquear capítulos", 50],
      ["capitulos_quantidade", "Quantidade de capítulos por volume", 3],
      ["desconto_paginas_extras_24_47", "Desconto faixas pág extras 24 a 47", 0.05],
      ["desconto_paginas_extras_48_103", "Desconto faixas pág extras 48 a 103", 0.10],
      ["desconto_paginas_extras_104_151", "Desconto faixas pág extras 104 a 151", 0.15],
      ["desconto_paginas_extras_152_223", "Desconto faixas pág extras 152+", 0.20],
      ["desconto_copias_fine_2_3", "Desconto cópias Fine (2 a 3)", 0.10],
      ["desconto_copias_fine_mais_4", "Desconto cópias Fine (4+)", 0.18],
      ["desconto_copias_pocket_2_3", "Desconto cópias Pocket (2 a 3)", 0.10],
      ["desconto_copias_pocket_mais_4", "Desconto cópias Pocket (4+)", 0.18],
      ["desconto_dois_tamanhos_incide_pocket", "Desconto combo dois tamanhos (Pocket)", 0.15],
      ["desconto_livros_extras", "Desconto livros extras no carrinho", 0.08],
      ["valor_curadoria_por_livro", "Valor unitário do serviço de curadoria", 150],
      ["subdominio_autorizado", "Subdomínio configurado", SUBDOMINIO]
    ];

    parametrosIniciais.forEach(function(p) {
      abaParams.appendRow(p);
    });
    abaParams.setFrozenRows(1);
    abaParams.autoResizeColumns(1, 3);
  }

  Logger.log("✅ Instalação concluída com sucesso no Google Drive!");
  Logger.log("URL da Pasta: " + pasta.getUrl());
  Logger.log("URL da Planilha: " + ss.getUrl());
  
  return {
    status: "sucesso",
    pastaId: pasta.getId(),
    pastaUrl: pasta.getUrl(),
    planilhaId: ss.getId(),
    planilhaUrl: ss.getUrl(),
    subdominio: SUBDOMINIO
  };
}
`;
}
