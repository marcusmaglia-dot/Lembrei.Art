import React, { useState } from 'react';
import { X, DollarSign, Plus } from 'lucide-react';
import { Receipt } from '../types';

interface AddReceiptModalProps {
  onClose: () => void;
  onAdd: (newReceipt: Omit<Receipt, 'id' | 'status' | 'match'>) => void;
}

export const AddReceiptModal: React.FC<AddReceiptModalProps> = ({ onClose, onAdd }) => {
  const [cleanName, setCleanName] = useState('');
  const [valor, setValor] = useState('');
  const [tipo, setTipo] = useState<'credito' | 'debito'>('credito');
  const [metodo, setMetodo] = useState<'PIX' | 'TRANSFERÊNCIA' | 'BOLETO' | 'CARTÃO' | 'DINHEIRO'>('PIX');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numValor = parseFloat(valor.replace(',', '.'));
    if (!cleanName.trim() || isNaN(numValor)) return;

    onAdd({
      cleanName,
      memo: `LANÇAMENTO (${tipo.toUpperCase()}): ${cleanName.toUpperCase()}`,
      valor: numValor,
      tipo,
      metodo
    });
    onClose();
  };

  return (
    <div className="absolute inset-0 bg-black/60 z-50 flex items-center justify-center p-6 backdrop-blur-sm">
      <div className="bg-white rounded-[40px] p-6 border-4 border-[#00BFFF] w-full max-w-sm text-left shadow-2xl relative">
        <button onClick={onClose} className="absolute right-4 top-4 text-gray-400 hover:text-gray-600">
          <X size={20} />
        </button>

        <div className="flex items-center gap-2 text-[#00BFFF] font-black uppercase text-lg mb-4">
          <DollarSign size={22} />
          <span>Novo Lançamento</span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-[11px] font-black uppercase text-gray-500 block mb-1">Tipo de Lançamento</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTipo('credito')}
                className={`py-2 rounded-xl text-xs font-black uppercase transition ${
                  tipo === 'credito' ? 'bg-[#00BFFF] text-white shadow-sm' : 'bg-gray-100 text-gray-600'
                }`}
              >
                Crédito (Receita)
              </button>
              <button
                type="button"
                onClick={() => setTipo('debito')}
                className={`py-2 rounded-xl text-xs font-black uppercase transition ${
                  tipo === 'debito' ? 'bg-rose-600 text-white shadow-sm' : 'bg-gray-100 text-gray-600'
                }`}
              >
                Débito (Despesa)
              </button>
            </div>
          </div>
          <div>
            <label className="text-[11px] font-black uppercase text-gray-500 block mb-1">Pagador / Paciente</label>
            <input 
              type="text"
              required
              value={cleanName}
              onChange={(e) => setCleanName(e.target.value)}
              placeholder="Ex: Carlos Eduardo"
              className="w-full border-2 border-gray-200 rounded-xl p-2.5 text-xs font-bold focus:border-[#00BFFF] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-[11px] font-black uppercase text-gray-500 block mb-1">Valor (R$)</label>
            <input 
              type="number"
              step="0.01"
              required
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              placeholder="150.00"
              className="w-full border-2 border-gray-200 rounded-xl p-2.5 text-xs font-bold focus:border-[#00BFFF] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-[11px] font-black uppercase text-gray-500 block mb-1">Forma de Pagamento</label>
            <select
              value={metodo}
              onChange={(e) => setMetodo(e.target.value as any)}
              className="w-full border-2 border-gray-200 rounded-xl p-2.5 text-xs font-bold focus:border-[#00BFFF] focus:outline-none"
            >
              <option value="PIX">PIX</option>
              <option value="TRANSFERÊNCIA">TRANSFERÊNCIA</option>
              <option value="BOLETO">BOLETO</option>
              <option value="CARTÃO">CARTÃO</option>
              <option value="DINHEIRO">DINHEIRO</option>
            </select>
          </div>

          <button 
            type="submit"
            className="w-full bg-[#00BFFF] text-white py-3 rounded-2xl font-black text-xs uppercase shadow-lg active:scale-95 transition mt-2"
          >
            Registrar Lançamento
          </button>
        </form>
      </div>
    </div>
  );
};
