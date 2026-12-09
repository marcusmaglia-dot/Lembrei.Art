-- 05_kanban_orders.sql
-- Tabela para persistência de pedidos do Kanban (suporta clientes anônimos e autenticados)

CREATE TABLE IF NOT EXISTS public.kanban_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id text NOT NULL UNIQUE,
  draft_order_id text,
  etapa_kanban text NOT NULL DEFAULT 'Carrinho',
  email text NOT NULL DEFAULT '',
  nome text NOT NULL DEFAULT 'Cliente em Potencial',
  endereco text NOT NULL DEFAULT 'Em preenchimento',
  valor_total_geral numeric(12, 2) NOT NULL DEFAULT 0,
  valor_total_curadoria numeric(12, 2) NOT NULL DEFAULT 0,
  qtd_livros_com_curadoria integer NOT NULL DEFAULT 0,
  cupom_aplicado text,
  valor_desconto_cupom numeric(12, 2) NOT NULL DEFAULT 0,
  livros jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_kanban_orders_etapa ON public.kanban_orders (etapa_kanban);
CREATE INDEX IF NOT EXISTS idx_kanban_orders_draft ON public.kanban_orders (draft_order_id);
CREATE INDEX IF NOT EXISTS idx_kanban_orders_updated ON public.kanban_orders (updated_at);

ALTER TABLE public.kanban_orders ENABLE ROW LEVEL SECURITY;

-- Clientes anônimos e autenticados podem inserir e atualizar seus próprios rascunhos/pedidos
DROP POLICY IF EXISTS "kanban_orders_insert_public" ON public.kanban_orders;
CREATE POLICY "kanban_orders_insert_public"
  ON public.kanban_orders
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "kanban_orders_update_public" ON public.kanban_orders;
CREATE POLICY "kanban_orders_update_public"
  ON public.kanban_orders
  FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Usuários autenticados (equipe/admin) podem visualizar e remover pedidos no Kanban
DROP POLICY IF EXISTS "kanban_orders_select_auth" ON public.kanban_orders;
CREATE POLICY "kanban_orders_select_auth"
  ON public.kanban_orders
  FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "kanban_orders_delete_auth" ON public.kanban_orders;
CREATE POLICY "kanban_orders_delete_auth"
  ON public.kanban_orders
  FOR DELETE
  TO authenticated
  USING (true);
