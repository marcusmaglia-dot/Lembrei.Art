-- 07_upsert_kanban_order_promote_draft.sql
-- Garante que a evolução Carrinho -> Orçamento atualize a mesma entidade no banco (SECURITY DEFINER, sem depender de SELECT RLS para anon)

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
  p_updated_at timestamptz DEFAULT now()
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Se está evoluindo de um rascunho (CARRINHO-...) para um pedido oficial (ORD-...),
  -- promove a mesma linha existente em vez de criar uma segunda entidade.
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
      updated_at = p_updated_at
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
    updated_at
  )
  VALUES (
    p_order_id,
    p_draft_order_id,
    p_etapa_kanban,
    p_email,
    p_nome,
    p_endereco,
    p_valor_total_geral,
    p_valor_total_curadoria,
    p_qtd_livros_com_curadoria,
    p_cupom_aplicado,
    p_valor_desconto_cupom,
    p_livros,
    p_updated_at
  )
  ON CONFLICT (order_id) DO UPDATE SET
    draft_order_id = EXCLUDED.draft_order_id,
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
    updated_at = EXCLUDED.updated_at;
END;
$$;

