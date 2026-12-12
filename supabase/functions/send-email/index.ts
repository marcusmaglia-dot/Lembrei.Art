import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface SendEmailPayload {
  to: string | string[];
  subject: string;
  html?: string;
  text?: string;
  replyTo?: string;
  fromName?: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ success: false, error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');
  if (!supabaseUrl || !supabaseAnonKey) {
    return new Response(
      JSON.stringify({ success: false, error: 'SUPABASE_URL ou SUPABASE_ANON_KEY não configurada.' }),
      { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  const authHeader = req.headers.get('Authorization') || '';
  const jwt = authHeader.replace(/^Bearer\s+/i, '').trim();
  const supabase = createClient(supabaseUrl, supabaseAnonKey);

  const {
    data: { user },
    error: authError,
  } = jwt ? await supabase.auth.getUser(jwt) : { data: { user: null }, error: new Error('Token ausente') };

  if (authError || !user) {
    return new Response(
      JSON.stringify({ success: false, error: 'Não autorizado.', details: authError?.message }),
      {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }

  const resendApiKey = Deno.env.get('RESEND_API_KEY') || Deno.env.get('appstudioia360com_api_key');
  const senderEmail = Deno.env.get('RESEND_SENDER_EMAIL') || 'onboarding@resend.dev';

  if (!resendApiKey) {
    return new Response(
      JSON.stringify({
        success: false,
        error: 'Secret RESEND_API_KEY não configurada nas Secrets do Supabase.',
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  try {
    const body = (await req.json()) as SendEmailPayload;
    const recipients = Array.isArray(body.to) ? body.to : [body.to];

    if (!recipients.length || !recipients.every((email) => typeof email === 'string' && email.includes('@'))) {
      return new Response(JSON.stringify({ success: false, error: 'Destinatário(s) inválido(s).' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!body.subject?.trim() || (!body.html?.trim() && !body.text?.trim())) {
      return new Response(
        JSON.stringify({ success: false, error: 'Assunto e conteúdo (html ou text) são obrigatórios.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const fromName = body.fromName?.trim() || 'Lembrei.Art';
    const resendResp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${resendApiKey}`,
      },
      body: JSON.stringify({
        from: `${fromName} <${senderEmail}>`,
        to: recipients,
        subject: body.subject,
        html: body.html,
        text: body.text,
        reply_to: body.replyTo,
      }),
    });

    const resendData = await resendResp.json();
    if (!resendResp.ok) {
      const resendMsg = resendData?.message || 'Falha ao enviar e-mail via Resend.';
      const hint =
        resendResp.status === 403
          ? ' Verifique se RESEND_SENDER_EMAIL usa um domínio verificado no Resend (ou se a conta está em modo sandbox).'
          : '';
      return new Response(
        JSON.stringify({
          success: false,
          stage: 'resend',
          resendStatus: resendResp.status,
          error: `${resendMsg}${hint}`,
          details: resendData,
        }),
        { status: resendResp.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(JSON.stringify({ success: true, id: resendData.id }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro interno ao enviar e-mail.';
    return new Response(JSON.stringify({ success: false, error: message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
