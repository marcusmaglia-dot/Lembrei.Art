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

const NOME_PASTA_PADRAO = "${nomePastaDrive || 'LembreiArt - Sistema Calculadora'}";
const NOME_PLANILHA_PADRAO = "CalculadoraSimplificadalembreiArtDB";
const SUBDOMINIO_PADRAO = "${subdominio || 'calculadora.lembreiart.com.br'}";

const PARAMETROS_PADRAO_ARRAY = [
  ["preco_base_fine", "Preço Base Livro Fine.Art 30x30", 588],
  ["valor_unitario_pagina_extra_fine", "Valor pág extra Fine.Art", 5],
  ["acrescimo_volume_fine", "Acréscimo por volume extra Fine", 90],
  ["preco_base_pocket", "Preço Base Livro Pocket 21x21", 380],
  ["valor_unitario_pagina_extra_pocket", "Valor pág extra Pocket", 3.5],
  ["acrescimo_volume_pocket", "Acréscimo por volume extra Pocket", 50],
  ["paginas_minimas_volume_unico", "Páginas mínimas volume único", 32],
  ["limite_maximo_paginas_volume", "Limite máximo de pág por volume", 72],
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
  ["desconto_progressivo_curadoria", "Desconto progressivo curadoria (%)", 10],
  ["subdominio_autorizado", "Subdomínio configurado", SUBDOMINIO_PADRAO]
];

/**
 * 1. Função doGet(e) Obrigatória para servir o front-end Web App HTML
 * Renderiza diretamente a interface HTML sem depender de um arquivo 'Index.html' externo no projeto.
 */
function doGet(e) {
  const htmlContent = '<!DOCTYPE html>' +
'<html lang="pt-BR">' +
'<head>' +
'  <meta charset="UTF-8">' +
'  <meta name="viewport" content="width=device-width, initial-scale=1.0">' +
'  <title>LembreiArt Calculadora</title>' +
'  <link rel="preconnect" href="https://fonts.googleapis.com">' +
'  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>' +
'  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">' +
'  <style>' +
'    * { box-sizing: border-box; margin: 0; padding: 0; font-family: \'Plus Jakarta Sans\', sans-serif; }' +
'    body { background-color: #f8fafc; color: #0f172a; padding: 20px; display: flex; justify-content: center; min-height: 100vh; }' +
'    .container { max-width: 600px; width: 100%; background: #ffffff; padding: 30px; border-radius: 16px; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05), 0 8px 10px -6px rgba(0,0,0,0.01); border: 1px solid #e2e8f0; }' +
'    h1 { font-size: 24px; font-weight: 800; color: #1e1b4b; text-align: center; margin-bottom: 8px; }' +
'    p.subtitle { font-size: 14px; color: #64748b; text-align: center; margin-bottom: 24px; }' +
'    .card { background: #f1f5f9; padding: 16px; border-radius: 12px; margin-bottom: 20px; border: 1px solid #e2e8f0; }' +
'    .card-title { font-size: 14px; font-weight: 700; color: #334155; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px; }' +
'    .status-badge { display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; background: #dcfce7; color: #166534; font-weight: 700; font-size: 12px; border-radius: 9999px; }' +
'    .btn { display: block; width: 100%; padding: 12px; background: #4f46e5; color: white; border: none; border-radius: 10px; font-weight: 700; font-size: 14px; cursor: pointer; text-align: center; text-decoration: none; transition: background 0.2s; }' +
'    .btn:hover { background: #4338ca; }' +
'  </style>' +
'</head>' +
'<body>' +
'  <div class="container">' +
'    <h1>LembreiArt Calculadora</h1>' +
'    <p class="subtitle">Subdomínio: <strong>${subdominio || 'calculadora.lembreiart.com.br'}</strong></p>' +
'    <div class="card">' +
'      <div class="card-title">Status do Backend</div>' +
'      <div class="status-badge"><span>●</span> Backend Ativo & Conectado à Planilha</div>' +
'    </div>' +
'    <div class="card">' +
'      <div class="card-title">Instruções de Integração</div>' +
'      <p style="font-size: 13px; color: #475569; line-height: 1.5;">' +
'        Esta Web App do Google Apps Script atua como backend seguro para receber os pedidos e sincronizar os parâmetros dinâmicos.' +
'      </p>' +
'    </div>' +
'    <button class="btn" onclick="carregarParametros()">Testar Comunicação de Parâmetros</button>' +
'    <div id="resultado" style="margin-top: 15px; font-size: 12px; font-family: monospace; white-space: pre-wrap; color: #334155;"></div>' +
'  </div>' +
'  <script>' +
'    function carregarParametros() {' +
'      document.getElementById("resultado").innerText = "Carregando parâmetros da planilha...";' +
'      google.script.run' +
'        .withSuccessHandler(function(res) {' +
'          document.getElementById("resultado").innerText = JSON.stringify(res, null, 2);' +
'        })' +
'        .withFailureHandler(function(err) {' +
'          document.getElementById("resultado").innerText = "Erro: " + err.message;' +
'        })' +
'        .carregarParametros();' +
'    }' +
'  </script>' +
'</body>' +
'</html>';

  return HtmlService.createHtmlOutput(htmlContent)
    .setTitle('LembreiArt Calculadora')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * 2. Persistência Automática do ID da Planilha no ScriptProperties
 */
function obterPlanilhaDB() {
  const props = PropertiesService.getScriptProperties();
  let dbId = props.getProperty('ID_PLANILHA_DB');

  if (dbId) {
    try {
      return SpreadsheetApp.openById(dbId);
    } catch (e) {
      Logger.log("Aviso: ID salvo inválido (" + dbId + "). Tentando relocalizar...");
    }
  }

  // Tenta obter planilha ativa no contêiner
  try {
    const activeSs = SpreadsheetApp.getActiveSpreadsheet();
    if (activeSs) {
      props.setProperty('ID_PLANILHA_DB', activeSs.getId());
      return activeSs;
    }
  } catch (e) {}

  // Busca no Google Drive pelo nome padrão
  const arquivos = DriveApp.getFilesByName(NOME_PLANILHA_PADRAO);
  if (arquivos.hasNext()) {
    const file = arquivos.next();
    const ss = SpreadsheetApp.open(file);
    props.setProperty('ID_PLANILHA_DB', ss.getId());
    return ss;
  }

  throw new Error("Planilha de Banco de Dados não localizada. Execute a função 'instalarSistemaNoGoogleDrive()' primeiro.");
}

/**
 * Função Principal de Instalação e Configuração das Abas
 */
function instalarSistemaNoGoogleDrive() {
  try {
    Logger.log("Iniciando instalação no Google Drive para o subdomínio: " + SUBDOMINIO_PADRAO);

    // 1. Cria ou obtém a pasta dedicada na raiz do Google Drive
    let pasta;
    const pastasExistentes = DriveApp.getRootFolder().getFoldersByName(NOME_PASTA_PADRAO);
    if (pastasExistentes.hasNext()) {
      pasta = pastasExistentes.next();
      Logger.log("Pasta já existente localizada: " + pasta.getName());
    } else {
      pasta = DriveApp.getRootFolder().createFolder(NOME_PASTA_PADRAO);
      Logger.log("Nova pasta criada na raiz do Drive: " + NOME_PASTA_PADRAO);
    }

    // 2. Cria a planilha de banco de dados dentro da pasta
    let ss;
    const arquivosPlanilha = pasta.getFilesByName(NOME_PLANILHA_PADRAO);
    if (arquivosPlanilha.hasNext()) {
      const file = arquivosPlanilha.next();
      ss = SpreadsheetApp.open(file);
      Logger.log("Planilha existente localizada: " + ss.getName());
    } else {
      ss = SpreadsheetApp.create(NOME_PLANILHA_PADRAO);
      const file = DriveApp.getFileById(ss.getId());
      file.moveTo(pasta);
      Logger.log("Planilha criada e movida para a pasta do Drive.");
    }

    // PERSISTÊNCIA OBRIGATÓRIA DO ID NAS SCRIPT PROPERTIES
    PropertiesService.getScriptProperties().setProperty('ID_PLANILHA_DB', ss.getId());
    Logger.log("✅ ID_PLANILHA_DB salvo no PropertiesService: " + ss.getId());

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
      
      PARAMETROS_PADRAO_ARRAY.forEach(function(p) {
        abaParams.appendRow(p);
      });
      abaParams.setFrozenRows(1);
      abaParams.autoResizeColumns(1, 3);
    }

    return {
      status: "sucesso",
      mensagem: "Instalação e configuração concluídas com sucesso!",
      pastaId: pasta.getId(),
      pastaUrl: pasta.getUrl(),
      planilhaId: ss.getId(),
      planilhaUrl: ss.getUrl(),
      subdominio: SUBDOMINIO_PADRAO
    };
  } catch (err) {
    Logger.log("❌ Erro em instalarSistemaNoGoogleDrive: " + err.toString());
    return {
      status: "erro",
      mensagem: "Falha na instalação no Google Drive: " + err.toString()
    };
  }
}

/**
 * 3. Implementação dos Endpoints de Backend para a Tela Admin (google.script.run e HTTP)
 */

/**
 * Lê os parâmetros da aba 'calculadora_parametros' e retorna um objeto JSON com as regras.
 */
function carregarParametros() {
  try {
    const ss = obterPlanilhaDB();
    const abaParams = ss.getSheetByName("calculadora_parametros");
    if (!abaParams) {
      throw new Error("Aba 'calculadora_parametros' não encontrada na planilha.");
    }

    const data = abaParams.getDataRange().getValues();
    const parametros = {};

    // Pula o cabeçalho (linha 0)
    for (let i = 1; i < data.length; i++) {
      const chave = String(data[i][0]).trim();
      let valor = data[i][2];
      if (chave) {
        // Converte valores numéricos se apropriado
        if (typeof valor === 'string' && !isNaN(Number(valor)) && valor !== '') {
          valor = Number(valor);
        }
        parametros[chave] = valor;
      }
    }

    return {
      status: "sucesso",
      mensagem: "Parâmetros carregados com sucesso!",
      parametros: parametros
    };
  } catch (err) {
    Logger.log("Erro em carregarParametros: " + err.toString());
    return {
      status: "erro",
      mensagem: "Erro ao carregar parâmetros: " + err.toString()
    };
  }
}

/**
 * Atualiza os valores na aba 'calculadora_parametros' a partir das alterações feitas pelo admin.
 */
function salvarParametros(novosParametros) {
  try {
    if (!novosParametros || typeof novosParametros !== 'object') {
      throw new Error("Objeto de novos parâmetros inválido.");
    }

    const ss = obterPlanilhaDB();
    let abaParams = ss.getSheetByName("calculadora_parametros");
    if (!abaParams) {
      abaParams = ss.insertSheet("calculadora_parametros");
      abaParams.appendRow(["Parametro", "Descricao", "Valor"]);
      abaParams.getRange(1, 1, 1, 3).setBackground("#1f2937").setFontColor("#ffffff").setFontWeight("bold");
    }

    const data = abaParams.getDataRange().getValues();
    const mapaLinhas = {};

    // Mapeia chaves existentes para a linha correspondente (1-indexed no Sheet)
    for (let i = 1; i < data.length; i++) {
      const chave = String(data[i][0]).trim();
      if (chave) {
        mapaLinhas[chave] = i + 1;
      }
    }

    // Atualiza ou insere cada parâmetro fornecido
    Object.keys(novosParametros).forEach(function(chave) {
      const valor = novosParametros[chave];
      if (mapaLinhas[chave]) {
        // Atualiza a célula de valor (coluna 3)
        abaParams.getRange(mapaLinhas[chave], 3).setValue(valor);
      } else {
        // Insere nova linha caso não exista
        abaParams.appendRow([chave, "Parâmetro " + chave, valor]);
      }
    });

    return {
      status: "sucesso",
      mensagem: "Parâmetros salvos com sucesso na planilha!"
    };
  } catch (err) {
    Logger.log("Erro em salvarParametros: " + err.toString());
    return {
      status: "erro",
      mensagem: "Erro ao salvar parâmetros: " + err.toString()
    };
  }
}

/**
 * Reseta os parâmetros para os valores originais de fábrica definidos no array inicial.
 */
function restaurarPadroes() {
  try {
    const ss = obterPlanilhaDB();
    let abaParams = ss.getSheetByName("calculadora_parametros");

    if (abaParams) {
      abaParams.clear();
    } else {
      abaParams = ss.insertSheet("calculadora_parametros");
    }

    abaParams.appendRow(["Parametro", "Descricao", "Valor"]);
    abaParams.getRange(1, 1, 1, 3).setBackground("#1f2937").setFontColor("#ffffff").setFontWeight("bold");

    PARAMETROS_PADRAO_ARRAY.forEach(function(p) {
      abaParams.appendRow(p);
    });

    abaParams.setFrozenRows(1);
    abaParams.autoResizeColumns(1, 3);

    // Converte array padrão em objeto JSON para retorno imediato ao front-end
    const parametrosObj = {};
    PARAMETROS_PADRAO_ARRAY.forEach(function(p) {
      parametrosObj[p[0]] = p[2];
    });

    return {
      status: "sucesso",
      mensagem: "Parâmetros restaurados para os padrões originais de fábrica!",
      parametros: parametrosObj
    };
  } catch (err) {
    Logger.log("Erro em restaurarPadroes: " + err.toString());
    return {
      status: "erro",
      mensagem: "Erro ao restaurar padrões: " + err.toString()
    };
  }
}

/**
 * Manipulador de Requisições POST (Registro de Pedidos e Ações de API)
 */
function doPost(e) {
  try {
    const contents = e.postData ? e.postData.contents : null;
    if (!contents) {
      return ContentService.createTextOutput(JSON.stringify({ status: "erro", mensagem: "Dados POST vazios" }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    const data = JSON.parse(contents);

    // Se o payload indicar ação de salvar ou restaurar parâmetros via HTTP
    if (data.action === 'salvarParametros') {
      const res = salvarParametros(data.parametros);
      return ContentService.createTextOutput(JSON.stringify(res)).setMimeType(ContentService.MimeType.JSON);
    }
    if (data.action === 'restaurarPadroes') {
      const res = restaurarPadroes();
      return ContentService.createTextOutput(JSON.stringify(res)).setMimeType(ContentService.MimeType.JSON);
    }
    if (data.action === 'carregarParametros') {
      const res = carregarParametros();
      return ContentService.createTextOutput(JSON.stringify(res)).setMimeType(ContentService.MimeType.JSON);
    }

    // Processamento Padrão: Registro de Pedidos
    const ss = obterPlanilhaDB();
    const abaPedidos = ss.getSheetByName("Pedidos");
    if (!abaPedidos) {
      throw new Error("Aba 'Pedidos' não encontrada na planilha.");
    }

    const orderID = data.orderID || ("ORD-" + Date.now());
    const timestamp = data.timestamp || new Date().toISOString();
    const email = data.email || "";
    const nome = data.nome || "";
    const endereco = data.endereco || "";
    const subdominio = data.subdominio || SUBDOMINIO_PADRAO;
    const totalGeral = data.valorTotalGeral || 0;

    const livros = data.livros || [];
    
    if (livros.length > 0) {
      livros.forEach(function(l) {
        abaPedidos.appendRow([
          orderID,
          timestamp,
          email,
          nome,
          endereco,
          subdominio,
          l.id || 1,
          l.artista || "",
          l.livro || "",
          l.paginas || 32,
          l.numVolumes || 1,
          l.paginas || 32,
          l.artCountFine || 0,
          l.artCountFine || 0,
          "CAPA DURA",
          l.temCuradoria ? "SIM" : "NÃO",
          l.copiasFine || 0,
          l.subtotal || 0,
          l.copiasPocket || 0,
          l.subtotal || 0,
          totalGeral
        ]);
      });
    } else {
      abaPedidos.appendRow([
        orderID, timestamp, email, nome, endereco, subdominio,
        "", "", "", "", "", "", "", "", "", "", 0, 0, 0, 0, totalGeral
      ]);
    }

    return ContentService.createTextOutput(JSON.stringify({
      status: "sucesso",
      mensagem: "Pedido registrado com sucesso!",
      orderID: orderID
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    Logger.log("Erro em doPost: " + err.toString());
    return ContentService.createTextOutput(JSON.stringify({
      status: "erro",
      mensagem: "Falha ao processar requisição POST: " + err.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}
`;
}

