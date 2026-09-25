import React, { useState } from 'react';
import { X, Send, Copy, Check, UserPlus, FileEdit, ShieldCheck, Sparkles, AlertCircle, Phone, Mail } from 'lucide-react';
import { PatientProfile } from '../types';

interface InviteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenManualForm: () => void;
  onSendInvite: (data: {
    name?: string;
    phone?: string;
    email?: string;
    referral?: string;
    proposedDate?: string;
    linkedPersonId?: number;
  }) => void;
  patientProfiles: PatientProfile[];
  linkedPersonId?: number;
}

export const InviteModal: React.FC<InviteModalProps> = ({
  isOpen,
  onClose,
  onOpenManualForm,
  onSendInvite,
  patientProfiles,
  linkedPersonId
}) => {
  if (!isOpen) return null;

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [referral, setReferral] = useState('');
  const [proposedDate, setProposedDate] = useState('');
  const [contactError, setContactError] = useState<string | null>(null);

  const [generatedLink, setGeneratedLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [simulatingFill, setSimulatingFill] = useState(false);

  const linkedProfile = patientProfiles.find(p => p.id === linkedPersonId);

  const handleGenerateLink = (e: React.FormEvent) => {
    e.preventDefault();

    if (!phone.trim() && !email.trim()) {
      setContactError('Preencha ao menos o Telefone ou E-mail para enviar o convite.');
      return;
    }

    setContactError(null);

    const token = Math.random().toString(36).substring(2, 10);
    const mockLink = `https://limitescomafeto.com.br/cadastro/lgpd?invite=${token}&ref=${linkedPersonId || 10}`;
    
    setGeneratedLink(mockLink);

    onSendInvite({
      name: name.trim() || undefined,
      phone: phone.trim() || undefined,
      email: email.trim() || undefined,
      referral: referral.trim() || undefined,
      proposedDate: proposedDate.trim() || undefined,
      linkedPersonId
    });
  };

  const handleCopy = () => {
    if (!generatedLink) return;
    navigator.clipboard.writeText(generatedLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-purple-800/80 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative space-y-5 my-8">
        
        {/* CABEÇALHO */}
        <div className="flex items-center gap-2.5 border-b border-purple-800/60 pb-3">
          <div className="p-2 bg-purple-900/50 text-amber-400 rounded-xl border border-purple-700/60">
            <UserPlus size={20} />
          </div>
          <div>
            <h2 className="text-base font-black text-white uppercase tracking-wider">
              Enviar Convite de Cadastro (LGPD)
            </h2>
            <p className="text-[11px] text-purple-200">
              {linkedProfile 
                ? `Vincular nova pessoa ao cadastro de ${linkedProfile.patientName}`
                : 'Link seguro para auto-preenchimento e garantia de privacidade'}
            </p>
          </div>
        </div>

        {/* FEEDBACK CASO O LINK TENHA SIDO GERADO */}
        {generatedLink ? (
          <div className="space-y-4 animate-fade-in">
            <div className="p-4 bg-emerald-950/80 border border-emerald-600/80 rounded-2xl space-y-3">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase">
                <ShieldCheck size={18} />
                <span>Convite Gerado com Sucesso (Segurança LGPD)</span>
              </div>
              <p className="text-xs text-emerald-200">
                O link de cadastro foi gerado. Assim que o convidado preencher e confirmar os termos de privacidade, o relacionamento e dados financeiros serão vinculados no sistema.
              </p>

              <div className="bg-slate-950 p-2.5 rounded-xl border border-emerald-800/60 flex items-center justify-between gap-2">
                <span className="text-[11px] text-emerald-300 font-mono truncate">{generatedLink}</span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold uppercase flex items-center gap-1 shrink-0 transition cursor-pointer"
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copied ? 'Copiado!' : 'Copiar'}</span>
                </button>
              </div>
            </div>

            <div className="p-3 bg-purple-950/60 border border-purple-800 rounded-2xl space-y-2">
              <span className="text-xs font-bold text-amber-300 uppercase block flex items-center gap-1.5">
                <Sparkles size={14} />
                <span>Simulação do Preenchimento do Convite</span>
              </span>
              <p className="text-[11px] text-purple-200">
                Deseja simular o preenchimento imediato pelo paciente/convidado?
              </p>
              <button
                type="button"
                onClick={() => {
                  setSimulatingFill(true);
                  setTimeout(() => {
                    setSimulatingFill(false);
                    onClose();
                  }, 800);
                }}
                disabled={simulatingFill}
                className="w-full py-2 bg-amber-400 hover:bg-amber-300 text-purple-950 font-black text-xs uppercase rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                {simulatingFill ? 'Confirmando Dados e LGPD...' : 'Simular Resposta do Convidado Agora'}
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs uppercase rounded-xl transition cursor-pointer flex items-center justify-center gap-2"
            >
              <X size={16} />
              <span>Concluir e Fechar</span>
            </button>
          </div>
        ) : (
          /* FORMULÁRIO DE CONVITE */
          <form onSubmit={handleGenerateLink} className="space-y-4">
            
            {/* NOME (OPCIONAL) */}
            <div>
              <label className="block text-gray-400 text-[10px] uppercase font-bold mb-1">
                Nome da Pessoa (Opcional)
              </label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Ex: Maria Aparecida Silva"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            {/* CAMPOS TELEFONE E EMAIL (AMBOS VISÍVEIS) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-amber-300 text-[10px] uppercase font-black mb-1 flex items-center gap-1">
                  <Phone size={12} />
                  <span>Telefone / WhatsApp</span>
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={e => {
                    setPhone(e.target.value);
                    if (contactError) setContactError(null);
                  }}
                  placeholder="(11) 99999-0000"
                  className="w-full bg-slate-950 border border-purple-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-amber-300 text-[10px] uppercase font-black mb-1 flex items-center gap-1">
                  <Mail size={12} />
                  <span>E-mail</span>
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={e => {
                    setEmail(e.target.value);
                    if (contactError) setContactError(null);
                  }}
                  placeholder="email@exemplo.com"
                  className="w-full bg-slate-950 border border-purple-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            {/* MENSAGEM DE ERRO SE NENHUM FOR PREENCHIDO */}
            {contactError && (
              <div className="p-2.5 bg-red-950/80 border border-red-700/80 rounded-xl flex items-center gap-2 text-red-300 text-xs font-semibold animate-shake">
                <AlertCircle size={16} className="shrink-0 text-red-400" />
                <span>{contactError}</span>
              </div>
            )}

            {/* INDICAÇÃO / ENCAMINHAMENTO (OPCIONAL) */}
            <div>
              <label className="block text-gray-400 text-[10px] uppercase font-bold mb-1">
                Indicação / Encaminhamento (Opcional)
              </label>
              <input
                type="text"
                value={referral}
                onChange={e => setReferral(e.target.value)}
                placeholder="Ex: Dra. Juliana / Amigo / Google"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            {/* PROPOSTA DE DATA PARA CONSULTA (OPCIONAL) */}
            <div>
              <label className="block text-gray-400 text-[10px] uppercase font-bold mb-1">
                Proposta de Data para Consulta (Opcional)
              </label>
              <input
                type="text"
                value={proposedDate}
                onChange={e => setProposedDate(e.target.value)}
                placeholder="Ex: Segundas às 14:00"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            {/* BOTÕES DE AÇÃO: ENVIAR LINK vs CADASTRAR MANUALMENTE */}
            <div className="pt-3 border-t border-purple-800/60 flex flex-col sm:flex-row gap-2.5">
              
              {/* CADASTRAR MANUALMENTE */}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenManualForm();
                }}
                className="flex-1 py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs uppercase rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 border border-slate-700"
              >
                <FileEdit size={15} />
                <span>Cadastrar Manualmente</span>
              </button>

              {/* ENVIAR LINK DE CADASTRO */}
              <button
                type="submit"
                className="flex-1 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase rounded-xl transition shadow-md cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Send size={15} />
                <span>Enviar Link (LGPD)</span>
              </button>

            </div>

            {/* BOTAO DE FECHAR (X) NA PARTE DE BAIXO */}
            <div className="pt-2 flex justify-center">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-slate-800/80 hover:bg-slate-700 text-gray-300 rounded-xl text-xs font-bold uppercase transition flex items-center gap-1.5 cursor-pointer border border-slate-700"
              >
                <X size={16} />
                <span>Fechar</span>
              </button>
            </div>

          </form>
        )}

      </div>
    </div>
  );
};
