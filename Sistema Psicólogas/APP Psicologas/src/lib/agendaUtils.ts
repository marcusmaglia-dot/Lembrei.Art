// Utilitários de Agenda, Cores Temporais por Troca de Turno e Lógica do Google Calendar

export function getShiftColorClass(shiftsElapsed: number = 0): {
  bg: string;
  border: string;
  text: string;
  badgeBg: string;
  badgeText: string;
  name: string;
  showResendButton: boolean;
} {
  switch (shiftsElapsed) {
    case 0:
      return {
        bg: 'bg-sky-50/90',
        border: 'border-sky-300',
        text: 'text-sky-900',
        badgeBg: 'bg-sky-200',
        badgeText: 'text-sky-900',
        name: 'Azul Claro (1º Turno)',
        showResendButton: false,
      };
    case 1:
      return {
        bg: 'bg-rose-50/90',
        border: 'border-rose-300',
        text: 'text-rose-900',
        badgeBg: 'bg-rose-200',
        badgeText: 'text-rose-900',
        name: 'Roseado (2º Turno)',
        showResendButton: false,
      };
    case 2:
      return {
        bg: 'bg-amber-50/95',
        border: 'border-amber-400',
        text: 'text-amber-950',
        badgeBg: 'bg-amber-300',
        badgeText: 'text-amber-950',
        name: 'Amarelado (3º Turno)',
        showResendButton: true, // Surge o botão REENVIAR
      };
    case 3:
      return {
        bg: 'bg-orange-100/95',
        border: 'border-orange-400',
        text: 'text-orange-950',
        badgeBg: 'bg-orange-300',
        badgeText: 'text-orange-950',
        name: 'Alaranjado (4º Turno)',
        showResendButton: true,
      };
    case 4:
      return {
        bg: 'bg-red-100/95',
        border: 'border-red-500',
        text: 'text-red-950',
        badgeBg: 'bg-red-300',
        badgeText: 'text-red-950',
        name: 'Avermelhado (5º Turno)',
        showResendButton: true,
      };
    default:
      // 5 ou mais -> Vermelho Sangue (6º Turno / Limite 20h)
      return {
        bg: 'bg-red-700',
        border: 'border-red-900',
        text: 'text-white',
        badgeBg: 'bg-red-900',
        badgeText: 'text-white',
        name: 'Vermelho Sangue (Limite 20h / Crítico)',
        showResendButton: true,
      };
  }
}
