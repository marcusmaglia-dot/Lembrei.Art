import { supabase } from '../lib/supabase';

export interface SendEmailInput {
  to: string | string[];
  subject: string;
  html?: string;
  text?: string;
  replyTo?: string;
  fromName?: string;
}

export interface SendEmailResult {
  success: boolean;
  id?: string;
  error?: string;
  stage?: string;
  status?: number;
}

/**
 * Envia e-mail transacional via Supabase Edge Function (`send-email`) integrada ao Resend.
 */
export async function sendEmail(input: SendEmailInput): Promise<SendEmailResult> {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    return {
      success: false,
      error: 'Usuário sem sessão ativa no Supabase Auth (token ausente).',
    };
  }

  const { data, error } = await supabase.functions.invoke<SendEmailResult>('send-email', {
    body: input,
    headers: {
      Authorization: `Bearer ${session.access_token}`,
    },
  });

  if (error) {
    let detailedError = error.message || 'Erro ao invocar função de envio de e-mail.';
    let stage: string | undefined;
    let status: number | undefined;
    try {
      const ctx = (error as unknown as { context?: Response }).context;
      if (ctx && typeof ctx.json === 'function') {
        status = ctx.status;
        const body = await ctx.json();
        if (body?.error) detailedError = body.error;
        if (body?.stage) stage = body.stage;
      }
    } catch {
      // mantém detailedError padrão se o corpo não for JSON
    }
    return {
      success: false,
      error: detailedError,
      stage,
      status,
    };
  }

  return data ?? { success: false, error: 'Resposta vazia da função send-email.' };
}
