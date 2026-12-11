import React, { useState, useEffect } from 'react';
import { ConfigParametros } from '../types';
import { CONFIG_PADRAO } from '../utils/calculator';
import { SlidersHorizontal, RotateCcw, Check, X, ShieldAlert, BookOpen, Percent, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

interface ParametersModalProps {
  isOpen: boolean;
  inline?: boolean;
  config: ConfigParametros;
  appsScriptUrl?: string;
  onSalvar: (novaConfig: ConfigParametros) => void;
  onFechar: () => void;
}

export const ParametersModal: React.FC<ParametersModalProps> = ({
  isOpen,
  inline = false,
  config: configInicial,
  appsScriptUrl,
  onSalvar,
  onFechar,
}) => {
  const [config, setConfig] = useState<ConfigParametros>(configInicial);
  const [salvando, setSalvando] = useState<boolean>(false);
  const [restaurando, setRestaurando] = useState<boolean>(false);
  const [mensagemStatus, setMensagemStatus] = useState<{ tipo: 'sucesso' | 'erro'; texto: string } | null>(null);

  // Sincroniza estado local com prop inicial se alterar
  useEffect(() => {
    setConfig(configInicial);
  }, [configInicial]);

  // Carrega parâmetros do GAS caso esteja executando dentro do contêiner Apps Script
  useEffect(() => {
    if (isOpen && typeof window !== 'undefined' && (window as any).google?.script?.run) {
      try {
        (window as any).google.script.run
          .withSuccessHandler((res: any) => {
            if (res && res.status === 'sucesso' && res.parametros) {
              setConfig((prev) => ({ ...prev, ...res.parametros }));
            }
          })
          .withFailureHandler((err: any) => {
            console.warn('Google Apps Script carregarParametros fallback:', err);
          })
          .carregarParametros();
      } catch (e) {
        console.warn('Erro ao chamar carregarParametros:', e);
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleChange = (campo: keyof ConfigParametros, valor: number) => {
    setConfig((prev) => ({ ...prev, [campo]: valor }));
  };

  const handleRestaurarPadrao = async () => {
    setRestaurando(true);
    setMensagemStatus(null);

    // 1. Tenta restaurar via google.script.run se dentro do GAS iFrame
    if (typeof window !== 'undefined' && (window as any).google?.script?.run) {
      try {
        (window as any).google.script.run
          .withSuccessHandler((res: any) => {
            setRestaurando(false);
            if (res && res.status === 'sucesso' && res.parametros) {
              const novaConfig = { ...CONFIG_PADRAO, ...res.parametros };
              setConfig(novaConfig);
              onSalvar(novaConfig);
              setMensagemStatus({ tipo: 'sucesso', texto: res.mensagem || 'Parâmetros restaurados para o padrão de fábrica!' });
            } else {
              setConfig(CONFIG_PADRAO);
              onSalvar(CONFIG_PADRAO);
              setMensagemStatus({ tipo: 'sucesso', texto: 'Padrões de fábrica restaurados localmente.' });
            }
          })
          .withFailureHandler((err: any) => {
            setRestaurando(false);
            setConfig(CONFIG_PADRAO);
            onSalvar(CONFIG_PADRAO);
            setMensagemStatus({ tipo: 'sucesso', texto: 'Padrões restaurados com sucesso!' });
          })
          .restaurarPadroes();
        return;
      } catch (e) {
        console.warn('Erro em google.script.run.restaurarPadroes:', e);
      }
    }

    // 2. Fallback via HTTP POST se appsScriptUrl estiver configurado
    if (appsScriptUrl && appsScriptUrl.startsWith('http')) {
      try {
        await fetch(appsScriptUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'restaurarPadroes' }),
        });
      } catch (e) {
        console.warn('Fallback HTTP restaurarPadroes aviso:', e);
      }
    }

    // 3. Atualização de Estado Local
    setConfig(CONFIG_PADRAO);
    onSalvar(CONFIG_PADRAO);
    setRestaurando(false);
    setMensagemStatus({ tipo: 'sucesso', texto: '✅ Parâmetros restaurados para os padrões originais de fábrica!' });
  };

  const handleSalvar = async () => {
    setSalvando(true);
    setMensagemStatus(null);

    // 1. Persiste via google.script.run se dentro do Apps Script Container
    if (typeof window !== 'undefined' && (window as any).google?.script?.run) {
      try {
        (window as any).google.script.run
          .withSuccessHandler((res: any) => {
            setSalvando(false);
            onSalvar(config);
            if (res && res.status === 'sucesso') {
              setMensagemStatus({ tipo: 'sucesso', texto: res.mensagem || 'Regras e parâmetros salvos com sucesso na planilha!' });
            } else {
              setMensagemStatus({ tipo: 'sucesso', texto: 'Parâmetros atualizados no sistema!' });
            }
            setTimeout(() => {
              onFechar();
            }, 1200);
          })
          .withFailureHandler((err: any) => {
            setSalvando(false);
            onSalvar(config);
            setMensagemStatus({ tipo: 'erro', texto: 'Aviso ao salvar no Apps Script: ' + (err.message || err.toString()) });
            setTimeout(() => {
              onFechar();
            }, 1500);
          })
          .salvarParametros(config);
        return;
      } catch (e) {
        console.warn('Erro em google.script.run.salvarParametros:', e);
      }
    }

    // 2. Fallback via HTTP POST se appsScriptUrl estiver preenchido
    if (appsScriptUrl && appsScriptUrl.startsWith('http')) {
      try {
        await fetch(appsScriptUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'salvarParametros', parametros: config }),
        });
      } catch (e) {
        console.warn('Fallback HTTP salvarParametros aviso:', e);
      }
    }

    // 3. Atualização local de estado e fechamento
    onSalvar(config);
    setSalvando(false);
    setMensagemStatus({ tipo: 'sucesso', texto: '✅ Regras e parâmetros salvos com sucesso!' });
    setTimeout(() => {
      onFechar();
    }, 1000);
  };

  const content = (
    <div className={inline ? 'w-full bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden' : 'relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-8'}>
        {/* Header */}
        {!inline && (
        <div className="bg-slate-900 text-white p-5 sm:p-6 flex items-center justify-between border-b border-slate-800">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-[10px] font-bold uppercase tracking-wider mb-1.5 border border-indigo-400/30">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Tabela de Parâmetros da Planilha
            </div>
            <h3 className="text-xl font-bold tracking-tight uppercase">
              Configurações de Preços e Descontos
            </h3>
          </div>

          <button
            onClick={onFechar}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors shrink-0 ml-2"
            title="Fechar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        )}

        {/* Feedback Message Banner */}
        {mensagemStatus && (
          <div
            className={`p-3.5 px-6 text-xs font-bold flex items-center justify-between border-b ${
              mensagemStatus.tipo === 'sucesso'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-rose-50 text-rose-800 border-rose-200'
            }`}
          >
            <div className="flex items-center gap-2">
              {mensagemStatus.tipo === 'sucesso' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span>{mensagemStatus.texto}</span>
            </div>
            <button
              onClick={() => setMensagemStatus(null)}
              className="text-slate-400 hover:text-slate-600 text-[11px] underline shrink-0"
            >
              Fechar
            </button>
          </div>
        )}

        {/* Content */}
        <div className="p-5 sm:p-6 space-y-5 max-h-[65vh] overflow-y-auto text-xs">
          {/* Seção 1: Preços Base */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5 text-xs">
              <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
              Preços Base e Adicionais
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <label className="block font-semibold text-slate-700 mb-1 text-[11px]">Preço Base Fine.Art (R$)</label>
                <input
                  type="number"
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-mono font-bold text-slate-900 focus:border-indigo-600 outline-none"
                  value={config.preco_base_fine}
                  onChange={(e) => handleChange('preco_base_fine', Number(e.target.value))}
                />
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <label className="block font-semibold text-slate-700 mb-1 text-[11px]">Valor Pág Extra Fine (R$)</label>
                <input
                  type="number"
                  step="0.5"
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-mono font-bold text-slate-900 focus:border-indigo-600 outline-none"
                  value={config.valor_unitario_pagina_extra_fine}
                  onChange={(e) => handleChange('valor_unitario_pagina_extra_fine', Number(e.target.value))}
                />
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <label className="block font-semibold text-slate-700 mb-1 text-[11px]">Acréscimo Volume Fine (R$)</label>
                <input
                  type="number"
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-mono font-bold text-slate-900 focus:border-indigo-600 outline-none"
                  value={config.acrescimo_volume_fine}
                  onChange={(e) => handleChange('acrescimo_volume_fine', Number(e.target.value))}
                />
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <label className="block font-semibold text-slate-700 mb-1 text-[11px]">Preço Base Pocket (R$)</label>
                <input
                  type="number"
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-mono font-bold text-slate-900 focus:border-indigo-600 outline-none"
                  value={config.preco_base_pocket}
                  onChange={(e) => handleChange('preco_base_pocket', Number(e.target.value))}
                />
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <label className="block font-semibold text-slate-700 mb-1 text-[11px]">Valor Pág Extra Pocket (R$)</label>
                <input
                  type="number"
                  step="0.5"
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-mono font-bold text-slate-900 focus:border-indigo-600 outline-none"
                  value={config.valor_unitario_pagina_extra_pocket}
                  onChange={(e) => handleChange('valor_unitario_pagina_extra_pocket', Number(e.target.value))}
                />
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <label className="block font-semibold text-slate-700 mb-1 text-[11px]">Acréscimo Volume Pocket (R$)</label>
                <input
                  type="number"
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-mono font-bold text-slate-900 focus:border-indigo-600 outline-none"
                  value={config.acrescimo_volume_pocket}
                  onChange={(e) => handleChange('acrescimo_volume_pocket', Number(e.target.value))}
                />
              </div>
            </div>
          </div>

          {/* Seção 2: Descontos de Cópias e Combos */}
          <div className="space-y-3 pt-3 border-t border-slate-200">
            <h4 className="font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5 text-xs">
              <Percent className="w-3.5 h-3.5 text-amber-600" />
              Faixas de Descontos de Cópias & Combos
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <label className="block font-semibold text-slate-700 mb-1 text-[11px]">Desc. Fine (2 a 3 cópias)</label>
                <input
                  type="number"
                  step="0.01"
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-mono font-bold text-slate-900 focus:border-indigo-600 outline-none"
                  value={config.desconto_copias_fine_2_3}
                  onChange={(e) => handleChange('desconto_copias_fine_2_3', Number(e.target.value))}
                />
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <label className="block font-semibold text-slate-700 mb-1 text-[11px]">Desc. Fine (4+ cópias)</label>
                <input
                  type="number"
                  step="0.01"
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-mono font-bold text-slate-900 focus:border-indigo-600 outline-none"
                  value={config.desconto_copias_fine_mais_4}
                  onChange={(e) => handleChange('desconto_copias_fine_mais_4', Number(e.target.value))}
                />
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <label className="block font-semibold text-slate-700 mb-1 text-[11px]">Desc. Pocket (2 a 3 cópias)</label>
                <input
                  type="number"
                  step="0.01"
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-mono font-bold text-slate-900 focus:border-indigo-600 outline-none"
                  value={config.desconto_copias_pocket_2_3}
                  onChange={(e) => handleChange('desconto_copias_pocket_2_3', Number(e.target.value))}
                />
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <label className="block font-semibold text-slate-700 mb-1 text-[11px]">Desc. Pocket (4+ cópias)</label>
                <input
                  type="number"
                  step="0.01"
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-mono font-bold text-slate-900 focus:border-indigo-600 outline-none"
                  value={config.desconto_copias_pocket_mais_4}
                  onChange={(e) => handleChange('desconto_copias_pocket_mais_4', Number(e.target.value))}
                />
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <label className="block font-semibold text-slate-700 mb-1 text-[11px]">Desc. 2 Tamanhos no Pocket</label>
                <input
                  type="number"
                  step="0.01"
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-mono font-bold text-slate-900 focus:border-indigo-600 outline-none"
                  value={config.desconto_dois_tamanhos_incide_pocket}
                  onChange={(e) => handleChange('desconto_dois_tamanhos_incide_pocket', Number(e.target.value))}
                />
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <label className="block font-semibold text-slate-700 mb-1 text-[11px]">Valor 1ª Curadoria (R$)</label>
                <input
                  type="number"
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-mono font-bold text-indigo-700 focus:border-indigo-600 outline-none"
                  value={config.valor_curadoria_por_livro}
                  onChange={(e) => handleChange('valor_curadoria_por_livro', Number(e.target.value))}
                />
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <label className="block font-semibold text-slate-700 mb-1 text-[11px]">Desc. Progressivo Curadorias (%)</label>
                <input
                  type="number"
                  step="1"
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-mono font-bold text-indigo-700 focus:border-indigo-600 outline-none"
                  value={config.desconto_progressivo_curadoria || 10}
                  onChange={(e) => handleChange('desconto_progressivo_curadoria', Number(e.target.value))}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={handleRestaurarPadrao}
              disabled={restaurando || salvando}
              className="px-3.5 py-2 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 font-bold text-xs uppercase transition-colors flex items-center gap-1.5 disabled:opacity-50"
            >
              {restaurando ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RotateCcw className="w-3.5 h-3.5" />
              )}
              <span>{restaurando ? 'Restaurando...' : 'Restaurar Padrões'}</span>
            </button>

            <button
              onClick={onFechar}
              disabled={salvando}
              className="px-3.5 py-2 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 font-bold text-xs uppercase transition-colors"
            >
              Fechar
            </button>
          </div>

          <button
            onClick={handleSalvar}
            disabled={salvando || restaurando}
            className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase shadow-xs hover:shadow transition-all flex items-center gap-1.5 disabled:opacity-50"
          >
            {salvando ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Salvando...</span>
              </>
            ) : (
              <>
                <Check className="w-4 h-4" />
                <span>Aplicar Regras</span>
              </>
            )}
          </button>
        </div>
      </div>
  );

  if (inline) return content;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm overflow-y-auto animate-fadeIn">
      {content}
    </div>
  );
};

