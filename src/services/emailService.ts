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
    return {
      success: false,
      error: error.message || 'Erro ao invocar função de envio de e-mail.',
    };
  }

  return data ?? { success: false, error: 'Resposta vazia da função send-email.' };
}
