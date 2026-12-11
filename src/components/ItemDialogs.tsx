import React, { useEffect, useRef, useState } from 'react';
import { Trash2, Palette, Smile, X } from 'lucide-react';

const DEFAULT_FAVORITE_EMOJIS = ['⭐', '❤️', '💲', '💸', '✅'];
const EXTRA_EMOJIS = [
  '🔥', '🚀', '💎', '📌', '⚡', '🎯', '📦', '🎨',
  '📅', '⏰', '🔔', '💬', '👍', '👏', '🎉', '⚠️',
  '🛑', '🟢', '🟡', '🔴', '🔵', '🟣', '📝', '🧾',
];
const EMOJI_STORAGE_KEY = 'lembrei_emoji_favorites_v1';

interface DeleteConfirmDialogProps {
  open: boolean;
  itemLabel: string;
  onClose: () => void;
  onConfirm: () => void;
}

export const DeleteConfirmDialog: React.FC<DeleteConfirmDialogProps> = ({
  open,
  itemLabel,
  onClose,
  onConfirm,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [confirmText, setConfirmText] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      setConfirmText('');
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  const isConfirmed = confirmText.trim().toLowerCase() === 'deletar';

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      className="m-auto rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl backdrop:bg-slate-900/50 max-w-md w-[92vw]"
    >
      <div className="p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 text-rose-600">
            <Trash2 className="w-5 h-5 shrink-0" />
            <h4 className="font-bold text-base text-slate-900">Excluir registro</h4>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          Você está prestes a excluir <strong className="text-slate-900">{itemLabel}</strong>.
          Como os módulos são sincronizados, este item será removido do{' '}
          <strong>Kanban, Calendário e Listas</strong>.
        </p>

        <div className="space-y-1.5">
          <label className="block text-[11px] font-bold text-slate-700 uppercase">
            Digite <span className="text-rose-600">deletar</span> para confirmar:
          </label>
          <input
            type="text"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder="deletar"
            autoFocus
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={!isConfirmed}
            onClick={() => {
              if (!isConfirmed) return;
              onConfirm();
              onClose();
            }}
            className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold cursor-pointer"
          >
            Confirmar Exclusão
          </button>
        </div>
      </div>
    </dialog>
  );
};

interface ColorPickerDialogProps {
  open: boolean;
  currentColor?: string;
  onClose: () => void;
  onSelectColor: (color?: string) => void;
}

export const ColorPickerDialog: React.FC<ColorPickerDialogProps> = ({
  open,
  currentColor,
  onClose,
  onSelectColor,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [color, setColor] = useState(currentColor || '#6366f1');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      setColor(currentColor || '#6366f1');
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open, currentColor]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      className="m-auto rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl backdrop:bg-slate-900/50 max-w-sm w-[92vw]"
    >
      <div className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-indigo-600">
            <Palette className="w-5 h-5" />
            <h4 className="font-bold text-sm text-slate-900">Qualificar com Cor</h4>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-xl border border-slate-200">
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="w-14 h-14 rounded-lg border border-slate-300 cursor-pointer bg-transparent"
            aria-label="Seletor de milhões de cores"
          />
          <div className="space-y-1">
            <p className="text-xs font-bold text-slate-800">Seletor Nativo (Milhões de cores)</p>
            <p className="text-[11px] font-mono text-slate-500 uppercase">{color}</p>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            onClick={() => {
              onSelectColor(undefined);
              onClose();
            }}
            className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            Remover cor
          </button>
          <button
            type="button"
            onClick={() => {
              onSelectColor(color);
              onClose();
            }}
            className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer"
          >
            Aplicar Cor
          </button>
        </div>
      </div>
    </dialog>
  );
};

interface EmojiPickerDialogProps {
  open: boolean;
  currentEmoji?: string;
  onClose: () => void;
  onSelectEmoji: (emoji?: string) => void;
}

export const EmojiPickerDialog: React.FC<EmojiPickerDialogProps> = ({
  open,
  currentEmoji,
  onClose,
  onSelectEmoji,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [customEmoji, setCustomEmoji] = useState('');
  const [favorites, setFavorites] = useState<string[]>(DEFAULT_FAVORITE_EMOJIS);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(EMOJI_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Record<string, number>;
        const sorted = Object.entries(parsed)
          .sort((a, b) => b[1] - a[1])
          .map(([em]) => em);
        const merged = Array.from(new Set([...sorted, ...DEFAULT_FAVORITE_EMOJIS])).slice(0, 8);
        setFavorites(merged);
      }
    } catch {
      setFavorites(DEFAULT_FAVORITE_EMOJIS);
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      setCustomEmoji(currentEmoji || '');
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open, currentEmoji]);

  const registerAndSelect = (emoji: string) => {
    const trimmed = emoji.trim();
    if (!trimmed) return;
    try {
      const saved = localStorage.getItem(EMOJI_STORAGE_KEY);
      const counts: Record<string, number> = saved ? JSON.parse(saved) : {};
      counts[trimmed] = (counts[trimmed] || 0) + 1;
      localStorage.setItem(EMOJI_STORAGE_KEY, JSON.stringify(counts));
    } catch {
      // ignore storage errors
    }
    onSelectEmoji(trimmed);
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      className="m-auto rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl backdrop:bg-slate-900/50 max-w-sm w-[92vw]"
    >
      <div className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-amber-500">
            <Smile className="w-5 h-5" />
            <h4 className="font-bold text-sm text-slate-900">Qualificar com Emoji</h4>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-1.5">
          <p className="text-[11px] font-bold uppercase text-slate-500">Favoritos / Mais usados</p>
          <div className="flex flex-wrap gap-1.5">
            {favorites.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => registerAndSelect(em)}
                className="w-9 h-9 rounded-xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50 text-lg flex items-center justify-center cursor-pointer"
              >
                {em}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="text-[11px] font-bold uppercase text-slate-500">Emojis do Sistema</p>
          <div className="grid grid-cols-8 gap-1">
            {EXTRA_EMOJIS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => registerAndSelect(em)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 text-base flex items-center justify-center cursor-pointer"
              >
                {em}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5 pt-1 border-t border-slate-100">
          <label className="block text-[11px] font-bold text-slate-600">
            Ou digite/cole qualquer emoji nativo (Win + . / Cmd + Ctrl + Espaço):
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={customEmoji}
              onChange={(e) => setCustomEmoji(e.target.value)}
              placeholder="Ex: ⭐"
              className="flex-1 px-3 py-1.5 rounded-xl border border-slate-300 text-sm"
            />
            <button
              type="button"
              onClick={() => registerAndSelect(customEmoji)}
              disabled={!customEmoji.trim()}
              className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
            >
              Usar
            </button>
          </div>
        </div>

        <div className="flex justify-start">
          <button
            type="button"
            onClick={() => {
              onSelectEmoji(undefined);
              onClose();
            }}
            className="text-xs font-bold text-slate-500 hover:text-rose-600 cursor-pointer"
          >
            Remover emoji
          </button>
        </div>
      </div>
    </dialog>
  );
};

