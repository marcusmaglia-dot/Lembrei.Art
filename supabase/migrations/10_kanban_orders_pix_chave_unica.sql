-- 10_kanban_orders_pix_chave_unica.sql
-- Adiciona coluna pix_chave_unica (PIXChaveUnica) em public.kanban_orders e atualiza RPC upsert_kanban_order_public

ALTER TABLE public.kanban_orders
  ADD COLUMN IF NOT EXISTS pix_chave_unica text;

CREATE OR REPLACE FUNCTION public.upsert_kanban_order_public(
  p_order_id text,
  p_draft_order_id text DEFAULT NULL,
  p_etapa_kanban text DEFAULT 'Orçamento',
  p_email text DEFAULT '',
  p_nome text DEFAULT 'Cliente em Potencial',
  p_endereco text DEFAULT 'Em preenchimento',
  p_valor_total_geral numeric DEFAULT 0,
  p_valor_total_curadoria numeric DEFAULT 0,
  p_qtd_livros_com_curadoria integer DEFAULT 0,
  p_cupom_aplicado text DEFAULT NULL,
  p_valor_desconto_cupom numeric DEFAULT 0,
  p_livros jsonb DEFAULT '[]'::jsonb,
  p_updated_at timestamptz DEFAULT now(),
  p_pix_chave_unica text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_draft_order_id IS NOT NULL AND p_draft_order_id <> '' AND p_draft_order_id <> p_order_id THEN
    UPDATE public.kanban_orders
    SET
      order_id = p_order_id,
      draft_order_id = p_draft_order_id,
      etapa_kanban = p_etapa_kanban,
      email = p_email,
      nome = p_nome,
      endereco = p_endereco,
      valor_total_geral = p_valor_total_geral,
      valor_total_curadoria = p_valor_total_curadoria,
      qtd_livros_com_curadoria = p_qtd_livros_com_curadoria,
      cupom_aplicado = p_cupom_aplicado,
      valor_desconto_cupom = p_valor_desconto_cupom,
      livros = p_livros,
      updated_at = p_updated_at,
      pix_chave_unica = COALESCE(p_pix_chave_unica, pix_chave_unica)
    WHERE order_id = p_draft_order_id
       OR (draft_order_id = p_draft_order_id AND etapa_kanban = 'Carrinho');

    IF FOUND THEN
      RETURN;
    END IF;
  END IF;

  INSERT INTO public.kanban_orders (
    order_id,
    draft_order_id,
    etapa_kanban,
    email,
    nome,
    endereco,
    valor_total_geral,
    valor_total_curadoria,
    qtd_livros_com_curadoria,
    cupom_aplicado,
    valor_desconto_cupom,
    livros,
    updated_at,
    pix_chave_unica
  )
  VALUES (
    p_order_id,
    p_draft_order_id,
    COALESCE(NULLIF(trim(p_etapa_kanban), ''), 'Orçamento'),
    COALESCE(p_email, ''),
    COALESCE(NULLIF(trim(p_nome), ''), 'Cliente em Potencial'),
    COALESCE(NULLIF(trim(p_endereco), ''), 'Em preenchimento'),
    COALESCE(p_valor_total_geral, 0),
    COALESCE(p_valor_total_curadoria, 0),
    COALESCE(p_qtd_livros_com_curadoria, 0),
    p_cupom_aplicado,
    COALESCE(p_valor_desconto_cupom, 0),
    COALESCE(p_livros, '[]'::jsonb),
    COALESCE(p_updated_at, now()),
    p_pix_chave_unica
  )
  ON CONFLICT (order_id) DO UPDATE SET
    draft_order_id = COALESCE(EXCLUDED.draft_order_id, public.kanban_orders.draft_order_id),
    etapa_kanban = EXCLUDED.etapa_kanban,
    email = EXCLUDED.email,
    nome = EXCLUDED.nome,
    endereco = EXCLUDED.endereco,
    valor_total_geral = EXCLUDED.valor_total_geral,
    valor_total_curadoria = EXCLUDED.valor_total_curadoria,
    qtd_livros_com_curadoria = EXCLUDED.qtd_livros_com_curadoria,
    cupom_aplicado = EXCLUDED.cupom_aplicado,
    valor_desconto_cupom = EXCLUDED.valor_desconto_cupom,
    livros = EXCLUDED.livros,
    updated_at = EXCLUDED.updated_at,
    pix_chave_unica = COALESCE(EXCLUDED.pix_chave_unica, public.kanban_orders.pix_chave_unica);
END;
$$;

