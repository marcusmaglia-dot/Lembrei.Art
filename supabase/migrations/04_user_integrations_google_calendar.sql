-- ==============================================================================
-- MIGRATION: 04_user_integrations_google_calendar.sql
-- OBJETIVO:
--   1. Atualizar o subdomínio do tenant padrão para 'www.lembrei.art'.
--   2. Criar a tabela public.user_integrations para armazenar autorizações e
--      tokens da Google Calendar API exclusivamente para ADMIN / SUPER USER.
-- ==============================================================================

-- 1. Atualiza o domínio/subdomínio padrão do tenant
UPDATE public.tenants
SET subdomain = 'www.lembrei.art'
WHERE slug = 'lembrei-art'
  AND (subdomain IS NULL OR subdomain = 'calculadora.lembreiart.com.br');

-- 2. Tabela de integrações externas por usuário/tenant
CREATE TABLE IF NOT EXISTS public.user_integrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  provider TEXT NOT NULL,
  connected_email TEXT,
  scopes TEXT[] NOT NULL DEFAULT '{}',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  credentials JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  UNIQUE (tenant_id, user_id, provider)
);

CREATE INDEX IF NOT EXISTS idx_user_integrations_tenant_provider
  ON public.user_integrations(tenant_id, provider, is_active);

CREATE INDEX IF NOT EXISTS idx_user_integrations_user
  ON public.user_integrations(user_id, provider);

-- 3. Triggers de updated_at e preenchimento automático de tenant_id
DROP TRIGGER IF EXISTS trg_user_integrations_updated_at ON public.user_integrations;
CREATE TRIGGER trg_user_integrations_updated_at
  BEFORE UPDATE ON public.user_integrations
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at_timestamp();

CREATE OR REPLACE FUNCTION public.set_tenant_id_user_integrations()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NEW.tenant_id IS NULL THEN
    NEW.tenant_id := public.get_user_tenant_id();
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_set_tenant_user_integrations ON public.user_integrations;
CREATE TRIGGER trg_set_tenant_user_integrations
  BEFORE INSERT ON public.user_integrations
  FOR EACH ROW
  EXECUTE FUNCTION public.set_tenant_id_user_integrations();

-- 4. RLS & Permissões (restrito ao próprio ADMIN/SUPER USER do tenant)
ALTER TABLE public.user_integrations ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.user_integrations FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_integrations TO authenticated;

DROP POLICY IF EXISTS "Admins manage own user_integrations" ON public.user_integrations;
CREATE POLICY "Admins manage own user_integrations" ON public.user_integrations
  FOR ALL TO authenticated
  USING (
    public.get_user_role() = 'SUPER USER'
    OR (user_id = auth.uid() AND public.is_tenant_admin())
  )
  WITH CHECK (
    public.get_user_role() = 'SUPER USER'
    OR (
      user_id = auth.uid()
      AND public.is_tenant_admin()
      AND tenant_id = public.get_user_tenant_id()
    )
  );

NOTIFY pgrst, 'reload schema';

