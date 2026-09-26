import React, { useState } from 'react';
import { gerarCodigoInstaladorGoogleAppsScript } from '../utils/installerGenerator';
import {
  HardDriveDownload,
  Copy,
  Check,
  Globe,
  ExternalLink,
  FolderPlus,
  FileSpreadsheet,
  KeyRound,
  Code2,
  Share2,
  CheckCircle2,
  X,
  Sparkles,
} from 'lucide-react';

interface InstallerModalProps {
  isOpen: boolean;
  subdominio: string;
  appsScriptUrl: string;
  onSalvarConfig: (subdominio: string, appsScriptUrl: string) => void;
  onFechar: () => void;
}

export const InstallerModal: React.FC<InstallerModalProps> = ({
  isOpen,
  subdominio: subdominioInicial,
  appsScriptUrl: appsScriptUrlInicial,
  onSalvarConfig,
  onFechar,
}) => {
  const [subdominio, setSubdominio] = useState(subdominioInicial || 'calculadora.lembreiart.com.br');
  const [nomePasta, setNomePasta] = useState('LembreiArt - Sistema Calculadora');
  const [appsScriptUrl, setAppsScriptUrl] = useState(appsScriptUrlInicial || '');
  const [abaAtiva, setAbaAtiva] = useState<'link' | 'script' | 'embed'>('link');
  const [copiadoLink, setCopiadoLink] = useState(false);
  const [copiadoScript, setCopiadoScript] = useState(false);
  const [copiadoEmbed, setCopiadoEmbed] = useState(false);
  const [testandoConexao, setTestandoConexao] = useState(false);
  const [statusConexao, setStatusConexao] = useState<string | null>(null);

  if (!isOpen) return null;

  const linkInstalacao = `${window.location.origin}${window.location.pathname}?install=true&subdomain=${encodeURIComponent(
    subdominio
  )}`;

  const codigoScript = gerarCodigoInstaladorGoogleAppsScript({
    subdominio,
    nomePastaDrive: nomePasta,
  });

  const codigoEmbed = `<iframe 
  src="${window.location.origin}${window.location.pathname}?subdomain=${encodeURIComponent(subdominio)}" 
  width="100%" 
  height="900px" 
  frameborder="0" 
  style="border:0; width:100%; min-height:900px; border-radius:12px; overflow:hidden;"
  allow="clipboard-write">
</iframe>`;

  const copiarParaClipboard = (texto: string, setCopiado: (val: boolean) => void) => {
    navigator.clipboard.writeText(texto);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2500);
  };

  const handleSalvar = () => {
    onSalvarConfig(subdominio, appsScriptUrl);
    onFechar();
  };

  const testarWebhook = async () => {
    if (!appsScriptUrl) {
      setStatusConexao('Informe a URL do Google Apps Script primeiro.');
      return;
    }
    setTestandoConexao(true);
    setStatusConexao(null);
    try {
      await fetch(appsScriptUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ ping: true, timestamp: new Date().toISOString() }),
      });
      setStatusConexao('✅ Requisição enviada com sucesso para a Planilha do Google Apps Script!');
    } catch (e: any) {
      setStatusConexao(`⚠️ Aviso: Verifique as permissões de "Qualquer pessoa" no Apps Script.`);
    } finally {
      setTestandoConexao(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm overflow-y-auto animate-fadeIn">
      <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-8">
        {/* Header */}
        <div className="bg-slate-900 text-white p-5 sm:p-6 flex items-center justify-between border-b border-slate-800">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-[10px] font-bold uppercase tracking-wider mb-1.5 border border-indigo-400/30">
              <HardDriveDownload className="w-3.5 h-3.5" />
              Central de Instalação & Subdomínios
            </div>
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight uppercase">
              Instalador Google Drive & Web
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Envie o link para seu cliente provisionar a pasta no Google Drive e configurar o subdomínio.
            </p>
          </div>

          <button
            onClick={onFechar}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors shrink-0 ml-2"
            title="Fechar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-5 pt-3 gap-2 overflow-x-auto">
          <button
            onClick={() => setAbaAtiva('link')}
            className={`px-3.5 py-2 rounded-t-lg text-xs font-bold uppercase transition-all border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
              abaAtiva === 'link'
                ? 'bg-white text-indigo-600 border-indigo-600 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 border-transparent'
            }`}
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Link do Cliente</span>
          </button>

          <button
            onClick={() => setAbaAtiva('script')}
            className={`px-3.5 py-2 rounded-t-lg text-xs font-bold uppercase transition-all border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
              abaAtiva === 'script'
                ? 'bg-white text-indigo-600 border-indigo-600 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 border-transparent'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Script Google Drive (Code.gs)</span>
          </button>

          <button
            onClick={() => setAbaAtiva('embed')}
            className={`px-3.5 py-2 rounded-t-lg text-xs font-bold uppercase transition-all border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
              abaAtiva === 'embed'
                ? 'bg-white text-indigo-600 border-indigo-600 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 border-transparent'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Incorporar (iFrame)</span>
          </button>
        </div>

        {/* Content Area */}
        <div className="p-5 sm:p-6 space-y-5 max-h-[65vh] overflow-y-auto">
          {/* Subdomain & Folder Settings - Always Visible */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-indigo-600" />
                Subdomínio do Cliente
              </label>
              <input
                type="text"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs font-mono font-semibold focus:border-indigo-600 outline-none"
                placeholder="Ex: orcamento.cliente.com.br"
                value={subdominio}
                onChange={(e) => setSubdominio(e.target.value)}
              />
              <span className="text-[10px] text-slate-500 mt-1 block">
                Identificador gravado nos pedidos e na URL
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                <FolderPlus className="w-3.5 h-3.5 text-amber-600" />
                Nome da Pasta no Google Drive
              </label>
              <input
                type="text"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 text-xs font-semibold focus:border-indigo-600 outline-none"
                placeholder="Ex: LembreiArt - Sistema Calculadora"
                value={nomePasta}
                onChange={(e) => setNomePasta(e.target.value)}
              />
              <span className="text-[10px] text-slate-500 mt-1 block">
                Pasta criada automaticamente na Home (raiz) do Drive
              </span>
            </div>
          </div>

          {/* TAB 1: Link do Cliente */}
          {abaAtiva === 'link' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-indigo-50/60 border border-indigo-200">
                <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-950 flex items-center gap-2">
                  <Share2 className="w-4 h-4 text-indigo-600" />
                  Link Pronto para Enviar ao Cliente
                </h4>
                <p className="text-xs text-indigo-900/80 mt-1">
                  O cliente clica neste link, vê a interface do instalador, conecta o Drive dele e instala o sistema com o subdomínio já pré-configurado!
                </p>

                <div className="mt-3 flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={linkInstalacao}
                    className="w-full px-3 py-2 bg-white border border-indigo-300 rounded-lg text-xs font-mono text-indigo-950 outline-none select-all"
                  />
                  <button
                    onClick={() => copiarParaClipboard(linkInstalacao, setCopiadoLink)}
                    className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase flex items-center gap-1.5 shrink-0 shadow-xs"
                  >
                    {copiadoLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copiadoLink ? 'Copiado!' : 'Copiar Link'}</span>
                  </button>
                </div>
              </div>

              {/* What the Client receives */}
              <div className="space-y-2.5">
                <h5 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  O que é provisionado na conta do cliente:
                </h5>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                  <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-1">
                    <FolderPlus className="w-4 h-4 text-indigo-600" />
                    <strong className="block text-slate-900 font-bold">Pasta no Drive</strong>
                    <p className="text-slate-500 text-[11px]">Pasta isolada na home do Google Drive</p>
                  </div>
                  <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-1">
                    <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                    <strong className="block text-slate-900 font-bold">Planilha DB</strong>
                    <p className="text-slate-500 text-[11px]">CalculadoraSimplificadalembreiArtDB pronta</p>
                  </div>
                  <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-1">
                    <KeyRound className="w-4 h-4 text-amber-600" />
                    <strong className="block text-slate-900 font-bold">Permissões Drive</strong>
                    <p className="text-slate-500 text-[11px]">Permissão segura para gravar novos pedidos</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Script Google Apps Script */}
          {abaAtiva === 'script' && (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                    Código Completo do Instalador (Apps Script)
                  </h4>
                  <p className="text-xs text-slate-500">
                    Cole no editor do Google Apps Script e execute a função <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-indigo-600">instalarSistemaNoGoogleDrive</code>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href="https://script.new"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors flex items-center gap-1"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    script.new
                  </a>
                  <button
                    onClick={() => copiarParaClipboard(codigoScript, setCopiadoScript)}
                    className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase flex items-center gap-1.5 shadow-xs"
                  >
                    {copiadoScript ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiadoScript ? 'Copiado!' : 'Copiar Script'}</span>
                  </button>
                </div>
              </div>

              <div className="relative bg-slate-950 rounded-xl p-4 text-slate-100 font-mono text-xs max-h-72 overflow-y-auto border border-slate-800">
                <pre className="whitespace-pre-wrap">{codigoScript}</pre>
              </div>

              {/* Endpoint WebApp URL */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  URL da Web App Implantada (Google Apps Script /exec)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono text-slate-900 outline-none focus:border-indigo-600"
                    placeholder="https://script.google.com/macros/s/.../exec"
                    value={appsScriptUrl}
                    onChange={(e) => setAppsScriptUrl(e.target.value)}
                  />
                  <button
                    onClick={testarWebhook}
                    disabled={testandoConexao || !appsScriptUrl}
                    className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-900 disabled:opacity-40 text-white font-bold text-xs uppercase shrink-0"
                  >
                    {testandoConexao ? 'Testando...' : 'Testar'}
                  </button>
                </div>
                {statusConexao && (
                  <p className="text-xs font-semibold text-slate-700 mt-1">{statusConexao}</p>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: Incorporar iFrame */}
          {abaAtiva === 'embed' && (
            <div className="space-y-3.5">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  Código de Incorporação para seu Site / Subdomínio
                </h4>
                <p className="text-xs text-slate-500">
                  Copie e cole este bloco de código HTML em qualquer página do WordPress, Webflow, Shopify ou site próprio.
                </p>
              </div>

              <div className="relative bg-slate-950 rounded-xl p-4 text-emerald-400 font-mono text-xs max-h-52 overflow-y-auto border border-slate-800">
                <pre className="whitespace-pre-wrap">{codigoEmbed}</pre>
              </div>

              <button
                onClick={() => copiarParaClipboard(codigoEmbed, setCopiadoEmbed)}
                className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase flex items-center justify-center gap-1.5 shadow-xs"
              >
                {copiadoEmbed ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiadoEmbed ? 'Código iFrame Copiado!' : 'Copiar Código HTML iFrame'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <button
            onClick={onFechar}
            className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 font-bold text-xs uppercase transition-colors"
          >
            Fechar
          </button>

          <button
            onClick={handleSalvar}
            className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase shadow-xs hover:shadow transition-all"
          >
            Salvar Configurações
          </button>
        </div>
      </div>
    </div>
  );
};
