import React, { useState } from 'react';
import { Upload, FileText, FileUp, Sparkles, Camera, Mic, Video, ShieldCheck, CheckCircle2, Ticket } from 'lucide-react';
import { Header } from './Header';
import { Receipt, PatientProfile } from '../types';

interface DocsViewProps {
  onImportReceipts?: (newReceipts: Partial<Receipt>[]) => void;
  isConfidentialMode?: boolean;
  patientProfiles?: PatientProfile[];
}

export const DocsView: React.FC<DocsViewProps> = ({ 
  onImportReceipts,
  isConfidentialMode = false,
  patientProfiles = []
}) => {
  const [importedFiles, setImportedFiles] = useState<{ name: string; type: string; status: string; confidential?: boolean }[]>([
    { name: "extrato_bradesco_julho.ofx", type: "OFX Bancário", status: "3 Lançamentos Extraídos", confidential: false },
    { name: "relatorio_psicologico_jessica.pdf", type: "PDF Prontuário", status: "Integrado ao IAra", confidential: isConfidentialMode }
  ]);

  const [isProcessing, setIsProcessing] = useState(false);
  const [activeMessage, setActiveMessage] = useState<string | null>(null);

  // RELATÓRIO DE TICKETS DOS CLIENTES ATIVOS
  let totalPositiveTickets = 0;
  let totalPositiveValue = 0;
  let totalNegativeTickets = 0;
  let totalNegativeValue = 0;

  patientProfiles.forEach(p => {
    const ticketCount = (p.creditSessionsCount || 0) - (p.debtSessionsCount || 0);
    const value = (p.sessionFee || 0) * ticketCount;
    if (ticketCount > 0) {
      totalPositiveTickets += ticketCount;
      totalPositiveValue += value;
    } else if (ticketCount < 0) {
      totalNegativeTickets += Math.abs(ticketCount);
      totalNegativeValue += Math.abs(value);
    }
  });

  const handleSimulatedUpload = (category: 'static' | 'photo' | 'media') => {
    setIsProcessing(true);
    let name = "documento_importado.pdf";
    let type = "Arquivo Estático (PDF/OFX)";

    if (category === 'photo') {
      name = `foto_capturada_${Date.now().toString().slice(-4)}.jpg`;
      type = "Captura de Câmera";
    } else if (category === 'media') {
      name = `audio_sessao_${Date.now().toString().slice(-4)}.m4a`;
      type = "Mídia de Áudio/Vídeo";
    } else if (onImportReceipts && !isConfidentialMode) {
      name = "extrato_bancario_novo.ofx";
      type = "OFX Bancário";
      onImportReceipts([
        { memo: "PIX RECEBIDO DE: MARCELO OLIVEIRA", cleanName: "Marcelo Oliveira", valor: 250.00, status: 'pendente', metodo: 'PIX', match: true },
        { memo: "TED DE: ANA CLARA SANTOS", cleanName: "Ana Clara Santos", valor: 300.00, status: 'pendente', metodo: 'TRANSFERÊNCIA', match: true }
      ]);
    }

    setTimeout(() => {
      setImportedFiles(prev => [
        { 
          name, 
          type, 
          status: isConfidentialMode ? "Salvo no Prontuário Sigiloso" : "Processado com Sucesso", 
          confidential: isConfidentialMode 
        },
        ...prev
      ]);
      setIsProcessing(false);
      setActiveMessage(`Ação concluída: ${type} importado ${isConfidentialMode ? 'com controle de acesso sigiloso' : ''}!`);
      setTimeout(() => setActiveMessage(null), 3000);
    }, 1000);
  };

  return (
    <div className="h-full pb-36 overflow-y-auto px-4 pt-2 select-none relative bg-slate-100">
      
      {/* RELATÓRIO DE TICKETS - CLIENTES ATIVOS */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3.5 mb-3 shadow-xs">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
          <span className="text-[10px] font-black uppercase text-slate-700 tracking-wider flex items-center gap-1.5">
            <Ticket size={15} className="text-[#6B21A8]" />
            <span>Relatório de Tickets • Clientes Ativos ({patientProfiles.length})</span>
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-center">
          {/* TICKETS POSITIVOS */}
          <div className="bg-emerald-50/80 border border-emerald-200 p-2.5 rounded-xl">
            <span className="text-[9px] font-black uppercase text-emerald-800 block">
              Tickets Positivos ({totalPositiveTickets})
            </span>
            <span className="text-sm font-black text-emerald-700 font-mono block mt-0.5">
              R$ {totalPositiveValue.toLocaleString('pt-BR')}
            </span>
          </div>

          {/* TICKETS NEGATIVOS */}
          <div className="bg-rose-50/80 border border-rose-200 p-2.5 rounded-xl">
            <span className="text-[9px] font-black uppercase text-rose-800 block">
              Tickets Negativos (-{totalNegativeTickets})
            </span>
            <span className="text-sm font-black text-red-600 font-mono block mt-0.5">
              R$ -{totalNegativeValue.toLocaleString('pt-BR')}
            </span>
          </div>
        </div>
      </div>
      {isConfidentialMode && (
        <div className="bg-purple-900 text-white p-3 rounded-2xl mb-4 flex items-center justify-between text-xs font-bold shadow-md">
          <div className="flex items-center gap-2">
            <ShieldCheck size={18} className="text-[#00BFFF]" />
            <span>Nível de Acesso Restrito • Sigilo de Prontuário Médico</span>
          </div>
          <span className="bg-[#00BFFF] text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-full">
            N2 / N3
          </span>
        </div>
      )}

      {activeMessage && (
        <div className="bg-emerald-600 text-white p-3 rounded-2xl mb-4 text-xs font-black uppercase text-center shadow-md animate-fade-in flex items-center justify-center gap-2">
          <CheckCircle2 size={16} />
          <span>{activeMessage}</span>
        </div>
      )}

      {/* 3 SEÇÕES PRINCIPAIS DE IMPORTAÇÃO */}
      <div className="space-y-4">
        
        {/* 1. CAMPO PRINCIPAL PARA TODOS OS TIPOS DE ARQUIVOS ESTÁTICOS */}
        <div 
          onClick={() => handleSimulatedUpload('static')}
          className="border-3 border-dashed border-[#6B21A8] bg-purple-50/40 hover:bg-purple-50 hover:border-[#00BFFF] p-5 rounded-3xl cursor-pointer transition-all active:scale-[0.99] flex flex-col items-center justify-center text-center gap-2 relative shadow-xs group"
        >
          <div className="bg-[#6B21A8] text-white p-3.5 rounded-2xl group-hover:bg-[#00BFFF] transition shadow-md">
            {isProcessing ? <Sparkles size={28} className="animate-spin" /> : <FileText size={28} />}
          </div>
          <div>
            <span className="font-black uppercase text-xs text-[#6B21A8] block">
              1. Arquivos Estáticos (PDF, OFX, DOCX, TXT, Imagens)
            </span>
            <span className="text-[11px] text-gray-500 font-bold mt-0.5 block">
              Arraste ou clique para selecionar documentos estáticos gerais
            </span>
          </div>
        </div>

        {/* 2. BOTÃO PARA FOTOGRAFAR */}
        <div className="flex justify-center">
          <label className="w-full">
            <input 
              type="file" 
              accept="image/*" 
              capture="environment" 
              className="hidden" 
              onChange={() => handleSimulatedUpload('photo')}
            />
            <button 
              type="button"
              onClick={() => handleSimulatedUpload('photo')}
              className="w-full bg-[#00BFFF] hover:bg-[#009ce0] text-white p-4 rounded-3xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-3 shadow-lg active:scale-98 transition"
            >
              <Camera size={22} strokeWidth={2.5} />
              <span>2. Fotografar / Capturar Câmera</span>
            </button>
          </label>
        </div>

        {/* 3. CAMPO PARA ARQUIVOS DE ÁUDIO E VÍDEO */}
        <div 
          onClick={() => handleSimulatedUpload('media')}
          className="border-3 border-dashed border-sky-400 bg-sky-50/50 hover:bg-sky-100/60 p-5 rounded-3xl cursor-pointer transition-all active:scale-[0.99] flex flex-col items-center justify-center text-center gap-2 relative shadow-xs group"
        >
          <div className="bg-[#00BFFF] text-white p-3.5 rounded-2xl group-hover:bg-[#6B21A8] transition shadow-md flex items-center gap-1">
            <Mic size={22} />
            <Video size={22} />
          </div>
          <div>
            <span className="font-black uppercase text-xs text-sky-900 block">
              3. Arquivos de Áudio e Vídeo (MP3, WAV, MP4, M4A, MOV)
            </span>
            <span className="text-[11px] text-sky-700 font-bold mt-0.5 block">
              Arraste ou clique para anexar gravações de áudio ou vídeo
            </span>
          </div>
        </div>

      </div>

      {/* HISTÓRICO DE DOCUMENTOS IMPORTADOS */}
      <div className="mt-6 space-y-2">
        <h3 className="text-[#6B21A8] font-black text-xs uppercase tracking-wider px-1">
          {isConfidentialMode ? "Documentos Confidenciais do Prontuário" : "Histórico de Documentos Importados"}
        </h3>
        {importedFiles.map((f, i) => (
          <div key={i} className="bg-white border border-gray-200 p-3.5 rounded-2xl flex items-center justify-between shadow-2xs">
            <div className="flex items-center gap-2.5">
              <FileUp size={20} className="text-[#00BFFF]" />
              <div>
                <span className="font-extrabold text-xs text-gray-800 block truncate max-w-[180px]">{f.name}</span>
                <span className="text-[10px] text-gray-400 font-bold uppercase">{f.type}</span>
              </div>
            </div>
            <span className={`text-[10px] px-2.5 py-1 rounded-full font-black uppercase ${
              f.confidential ? 'bg-purple-100 text-[#6B21A8]' : 'bg-emerald-100 text-emerald-800'
            }`}>
              {f.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
