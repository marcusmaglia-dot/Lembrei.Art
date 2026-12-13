import { supabase } from '../lib/supabase';
import type { PedidoConfirmado } from '../types';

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

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Monta o conteúdo HTML e texto do e-mail de Chave PIX Única com o detalhamento completo do pedido.
 */
export function buildPixEmailContent(
  pedido: PedidoConfirmado,
  introTexto: string
): { html: string; text: string } {
  const nome = pedido.nome?.trim() || 'Cliente';
  const chavePix = pedido.pixChaveUnica?.trim() || '(chave PIX não informada)';
  const totalFormatado = `R$ ${pedido.valorTotalGeral.toFixed(2)}`;
  const livros = pedido.livros || [];

  const linhasTexto = livros.map((l, idx) => {
    const detalhes: string[] = [];
    if (l.copiasFine > 0) detalhes.push(`${l.copiasFine}x Fine`);
    if (l.copiasPocket > 0) detalhes.push(`${l.copiasPocket}x Pocket`);
    if (l.temCuradoria) detalhes.push(`Curadoria (R$ ${l.valorCuradoria.toFixed(2)})`);
    return `${idx + 1}. ${l.livro || 'Livro'} — ${l.artista || 'Artista'} (${l.paginas} págs.) | ${detalhes.join(', ')} | Subtotal: R$ ${l.subtotal.toFixed(2)}`;
  });

  const text = [
    introTexto,
    '',
    '=== DETALHAMENTO DO PEDIDO ===',
    `Pedido: ${pedido.orderID}`,
    `Cliente: ${nome}`,
    pedido.endereco ? `Entrega: ${pedido.endereco}` : '',
    '',
    'Itens:',
    ...(linhasTexto.length > 0 ? linhasTexto : ['Nenhum item detalhado.']),
    '',
    pedido.valorTotalCuradoria > 0 ? `Curadoria total: R$ ${pedido.valorTotalCuradoria.toFixed(2)}` : '',
    pedido.cupomAplicado && (pedido.valorDescontoCupom || 0) > 0
      ? `Cupom (${pedido.cupomAplicado}): -R$ ${(pedido.valorDescontoCupom || 0).toFixed(2)}`
      : '',
    `Total do Pedido: ${totalFormatado}`,
    '',
    `Chave PIX Única (validade 24h): ${chavePix}`,
  ]
    .filter(Boolean)
    .join('\n');

  const linhasHtml = livros
    .map((l) => {
      const formatos: string[] = [];
      if (l.copiasFine > 0) formatos.push(`${l.copiasFine}x Fine`);
      if (l.copiasPocket > 0) formatos.push(`${l.copiasPocket}x Pocket`);
      const curadoriaTag = l.temCuradoria
        ? `<div style="font-size:12px;color:#4f46e5;margin-top:2px;">+ Curadoria (R$ ${l.valorCuradoria.toFixed(2)})</div>`
        : '';
      return `
        <tr>
          <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;vertical-align:top;">
            <div style="font-weight:600;color:#0f172a;font-size:14px;">${escapeHtml(l.livro || 'Livro')}</div>
            <div style="font-size:12px;color:#64748b;">${escapeHtml(l.artista || 'Artista')} • ${l.paginas} páginas</div>
            ${curadoriaTag}
          </td>
          <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;color:#334155;font-size:13px;vertical-align:top;">
            ${escapeHtml(formatos.join(' + ') || '-')}
          </td>
          <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:600;color:#0f172a;font-size:13px;vertical-align:top;white-space:nowrap;">
            R$ ${l.subtotal.toFixed(2)}
          </td>
        </tr>`;
    })
    .join('');

  const html = `
  <div style="background-color:#f8fafc;padding:24px 12px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
    <div style="max-width:600px;margin:0 auto;background-color:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
      <div style="background:linear-gradient(135deg,#1e1b4b 0%,#4f46e5 100%);padding:20px 24px;color:#ffffff;">
        <div style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;opacity:0.85;">Lembrei.Art</div>
        <h1 style="margin:4px 0 0;font-size:20px;font-weight:700;">Pagamento via PIX — Pedido ${escapeHtml(pedido.orderID)}</h1>
      </div>

      <div style="padding:24px;">
        <p style="margin:0 0 16px;font-size:15px;line-height:1.5;color:#334155;">
          Olá, <strong>${escapeHtml(nome)}</strong>! Segue a sua chave PIX única para pagamento do pedido <strong>${escapeHtml(pedido.orderID)}</strong>.
        </p>

        <div style="background-color:#f1f5f9;border:1px dashed #6366f1;border-radius:10px;padding:16px;margin-bottom:20px;">
          <div style="font-size:12px;font-weight:700;text-transform:uppercase;color:#4f46e5;margin-bottom:6px;">
            Chave PIX Única (validade de 24 horas)
          </div>
          <div style="font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:15px;font-weight:700;color:#0f172a;word-break:break-all;background:#ffffff;padding:10px 12px;border-radius:6px;border:1px solid #cbd5e1;">
            ${escapeHtml(chavePix)}
          </div>
          <div style="margin-top:8px;font-size:13px;color:#475569;">
            Valor a pagar: <strong style="color:#059669;font-size:15px;">${totalFormatado}</strong>
          </div>
        </div>

        <h2 style="margin:0 0 10px;font-size:15px;font-weight:700;color:#0f172a;">Detalhamento da Compra</h2>
        <table style="width:100%;border-collapse:collapse;border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;margin-bottom:16px;">
          <thead>
            <tr style="background-color:#f8fafc;">
              <th style="padding:10px 12px;text-align:left;font-size:12px;color:#64748b;border-bottom:1px solid #e2e8f0;">Item</th>
              <th style="padding:10px 12px;text-align:left;font-size:12px;color:#64748b;border-bottom:1px solid #e2e8f0;">Formato</th>
              <th style="padding:10px 12px;text-align:right;font-size:12px;color:#64748b;border-bottom:1px solid #e2e8f0;">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            ${linhasHtml || '<tr><td colspan="3" style="padding:12px;text-align:center;color:#64748b;font-size:13px;">Sem itens detalhados.</td></tr>'}
          </tbody>
        </table>

        <table style="width:100%;border-collapse:collapse;margin-bottom:16px;font-size:13px;color:#475569;">
          ${pedido.valorTotalCuradoria > 0 ? `<tr><td style="padding:4px 0;">Curadoria (${pedido.qtdLivrosComCuradoria} livro(s))</td><td style="padding:4px 0;text-align:right;">R$ ${pedido.valorTotalCuradoria.toFixed(2)}</td></tr>` : ''}
          ${pedido.cupomAplicado && (pedido.valorDescontoCupom || 0) > 0 ? `<tr><td style="padding:4px 0;">Cupom (${escapeHtml(pedido.cupomAplicado)})</td><td style="padding:4px 0;text-align:right;color:#059669;">-R$ ${(pedido.valorDescontoCupom || 0).toFixed(2)}</td></tr>` : ''}
          <tr>
            <td style="padding:8px 0 0;border-top:1px solid #e2e8f0;font-size:15px;font-weight:700;color:#0f172a;">Total do Pedido</td>
            <td style="padding:8px 0 0;border-top:1px solid #e2e8f0;text-align:right;font-size:16px;font-weight:700;color:#059669;">${totalFormatado}</td>
          </tr>
        </table>

        ${pedido.endereco ? `<div style="font-size:12px;color:#64748b;background:#f8fafc;padding:10px 12px;border-radius:8px;"><strong>Endereço de entrega:</strong> ${escapeHtml(pedido.endereco)}</div>` : ''}
      </div>

      <div style="background-color:#f8fafc;padding:14px 24px;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;text-align:center;">
        Atenção: esta chave PIX é única e tem validade de 24 horas.
      </div>
    </div>
  </div>`;

  return { html, text };
}
