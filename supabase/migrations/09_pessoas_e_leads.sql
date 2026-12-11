-- Fatia 1: Gestão de Pessoas (Equipe, Clientes, Fornecedores) separada de Leads
-- + Colunas de qualificação e datas no kanban_orders

ALTER TABLE public.kanban_orders
  ADD COLUMN IF NOT EXISTS cor text,
  ADD COLUMN IF NOT EXISTS emoji text,
  ADD COLUMN IF NOT EXISTS etapa_datas jsonb DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS data_livre text;

CREATE TABLE IF NOT EXISTS public.pessoas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id text NOT NULL DEFAULT 'default',
  tipo text NOT NULL CHECK (tipo IN ('EQUIPE', 'CLIENTE', 'FORNECEDOR')),
  nome text NOT NULL,
  email text,
  telefone text,
  documento text,
  endereco text,
  observacoes text,
  ativo boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pessoas_tenant_tipo
  ON public.pessoas (tenant_id, tipo);

ALTER TABLE public.pessoas ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "pessoas_tenant_isolation" ON public.pessoas;
CREATE POLICY "pessoas_tenant_isolation" ON public.pessoas
  FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- Leads separados de Clientes
CREATE TABLE IF NOT EXISTS public.leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id text NOT NULL DEFAULT 'default',
  nome text NOT NULL,
  email text,
  telefone text,
  origem text DEFAULT 'site',
  status text NOT NULL DEFAULT 'NOVO',
  observacoes text,
  convertido_pessoa_id uuid REFERENCES public.pessoas(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_leads_tenant_status
  ON public.leads (tenant_id, status);

ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "leads_tenant_isolation" ON public.leads;
CREATE POLICY "leads_tenant_isolation" ON public.leads
  FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

