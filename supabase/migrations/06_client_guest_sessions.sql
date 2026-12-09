-- ==============================================================================
-- MIGRATION: 06_client_guest_sessions.sql
-- OBJETIVO:
--   Suportar sessões de visitantes (cookie guest_token), persistência de
--   preferências/carrinho entre sessões, Guest Checkout (janela anônima) e
--   Identity Stitching (unificação automática ao logar com Google OAuth).
-- ==============================================================================

-- 1. Índice único parcial em public.person para evitar duplicidade de e-mail por tenant
CREATE UNIQUE INDEX IF NOT EXISTS idx_person_tenant_email_unique
  ON public.person (tenant_id, lower(email))
  WHERE email IS NOT NULL;

-- 2. Tabela: public.client_sessions
CREATE TABLE IF NOT EXISTS public.client_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  guest_token UUID NOT NULL UNIQUE,
  person_id UUID REFERENCES public.person(id) ON DELETE SET NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  preferences JSONB NOT NULL DEFAULT '{}'::jsonb,
  cart_snapshot JSONB NOT NULL DEFAULT '[]'::jsonb,
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (timezone('utc'::text, now()) + interval '30 days'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_client_sessions_tenant_id ON public.client_sessions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_client_sessions_person_id ON public.client_sessions(person_id);
CREATE INDEX IF NOT EXISTS idx_client_sessions_user_id ON public.client_sessions(user_id);

DROP TRIGGER IF EXISTS trg_client_sessions_updated_at ON public.client_sessions;
CREATE TRIGGER trg_client_sessions_updated_at
  BEFORE UPDATE ON public.client_sessions
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at_timestamp();

-- 3. RLS em public.client_sessions
ALTER TABLE public.client_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own client_sessions" ON public.client_sessions;
CREATE POLICY "Users can view own client_sessions"
  ON public.client_sessions
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Admins can view tenant client_sessions" ON public.client_sessions;
CREATE POLICY "Admins can view tenant client_sessions"
  ON public.client_sessions
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.user_profiles up
      WHERE up.id = auth.uid()
        AND up.tenant_id = client_sessions.tenant_id
        AND up.role IN ('SUPER USER', 'ADMIN')
    )
  );

-- 4. RPC: upsert_guest_session
-- Cria ou atualiza preferências/carrinho de um visitante anônimo ou autenticado.
CREATE OR REPLACE FUNCTION public.upsert_guest_session(
  p_guest_token UUID,
  p_preferences JSONB DEFAULT NULL,
  p_cart_snapshot JSONB DEFAULT NULL,
  p_tenant_slug TEXT DEFAULT 'lembrei-art'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_tenant_id UUID;
  v_session public.client_sessions%ROWTYPE;
  v_uid UUID := auth.uid();
BEGIN
  IF p_guest_token IS NULL THEN
    RAISE EXCEPTION 'guest_token is required';
  END IF;

  SELECT id INTO v_tenant_id
  FROM public.tenants
  WHERE slug = COALESCE(NULLIF(trim(p_tenant_slug), ''), 'lembrei-art')
  LIMIT 1;

  IF v_tenant_id IS NULL THEN
    SELECT id INTO v_tenant_id FROM public.tenants ORDER BY created_at ASC LIMIT 1;
  END IF;

  IF v_tenant_id IS NULL THEN
    RAISE EXCEPTION 'Tenant not found';
  END IF;

  INSERT INTO public.client_sessions (
    tenant_id,
    guest_token,
    user_id,
    preferences,
    cart_snapshot,
    last_seen_at,
    expires_at
  )
  VALUES (
    v_tenant_id,
    p_guest_token,
    v_uid,
    COALESCE(p_preferences, '{}'::jsonb),
    COALESCE(p_cart_snapshot, '[]'::jsonb),
    timezone('utc'::text, now()),
    timezone('utc'::text, now()) + interval '30 days'
  )
  ON CONFLICT (guest_token) DO UPDATE SET
    user_id = COALESCE(public.client_sessions.user_id, v_uid),
    preferences = CASE
      WHEN p_preferences IS NOT NULL THEN public.client_sessions.preferences || p_preferences
      ELSE public.client_sessions.preferences
    END,
    cart_snapshot = COALESCE(p_cart_snapshot, public.client_sessions.cart_snapshot),
    last_seen_at = timezone('utc'::text, now()),
    expires_at = timezone('utc'::text, now()) + interval '30 days'
  RETURNING * INTO v_session;

  RETURN jsonb_build_object(
    'session_id', v_session.id,
    'guest_token', v_session.guest_token,
    'person_id', v_session.person_id,
    'preferences', v_session.preferences,
    'cart_snapshot', v_session.cart_snapshot
  );
END;
$$;

-- 5. RPC: resolve_guest_checkout_person
-- Resolve ou cria um registro em public.person pelo e-mail no checkout (inclusive janela anônima).
CREATE OR REPLACE FUNCTION public.resolve_guest_checkout_person(
  p_guest_token UUID,
  p_email TEXT,
  p_name TEXT DEFAULT NULL,
  p_phone TEXT DEFAULT NULL,
  p_tenant_slug TEXT DEFAULT 'lembrei-art'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_tenant_id UUID;
  v_clean_email TEXT;
  v_person_id UUID;
  v_uid UUID := auth.uid();
BEGIN
  v_clean_email := lower(trim(COALESCE(p_email, '')));
  IF v_clean_email = '' THEN
    RAISE EXCEPTION 'email is required';
  END IF;

  SELECT id INTO v_tenant_id
  FROM public.tenants
  WHERE slug = COALESCE(NULLIF(trim(p_tenant_slug), ''), 'lembrei-art')
  LIMIT 1;

  IF v_tenant_id IS NULL THEN
    SELECT id INTO v_tenant_id FROM public.tenants ORDER BY created_at ASC LIMIT 1;
  END IF;

  SELECT id INTO v_person_id
  FROM public.person
  WHERE tenant_id = v_tenant_id
    AND lower(email) = v_clean_email
  LIMIT 1;

  IF v_person_id IS NULL THEN
    INSERT INTO public.person (
      tenant_id,
      tenant_ref_id,
      user_id,
      person_type,
      name,
      email,
      phone
    )
    VALUES (
      v_tenant_id,
      v_tenant_id,
      v_uid,
      'PF',
      COALESCE(NULLIF(trim(p_name), ''), split_part(v_clean_email, '@', 1)),
      v_clean_email,
      NULLIF(trim(COALESCE(p_phone, '')), '')
    )
    RETURNING id INTO v_person_id;
  ELSE
    UPDATE public.person
    SET
      name = COALESCE(NULLIF(trim(p_name), ''), name),
      phone = COALESCE(NULLIF(trim(p_phone), ''), phone),
      user_id = COALESCE(user_id, v_uid)
    WHERE id = v_person_id;
  END IF;

  IF p_guest_token IS NOT NULL THEN
    INSERT INTO public.client_sessions (
      tenant_id,
      guest_token,
      person_id,
      user_id,
      last_seen_at
    )
    VALUES (
      v_tenant_id,
      p_guest_token,
      v_person_id,
      v_uid,
      timezone('utc'::text, now())
    )
    ON CONFLICT (guest_token) DO UPDATE SET
      person_id = v_person_id,
      user_id = COALESCE(public.client_sessions.user_id, v_uid),
      last_seen_at = timezone('utc'::text, now());
  END IF;

  RETURN jsonb_build_object(
    'person_id', v_person_id,
    'email', v_clean_email
  );
END;
$$;

-- 6. RPC: merge_guest_session_to_auth
-- Unifica sessão de visitante e person existente (user_id IS NULL) ao usuário autenticado via OAuth.
CREATE OR REPLACE FUNCTION public.merge_guest_session_to_auth(
  p_guest_token UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_email TEXT;
  v_person_id UUID;
  v_session public.client_sessions%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT lower(email) INTO v_email FROM auth.users WHERE id = v_uid;

  SELECT * INTO v_session
  FROM public.client_sessions
  WHERE guest_token = p_guest_token
  LIMIT 1;

  IF v_email IS NOT NULL THEN
    SELECT id INTO v_person_id
    FROM public.person
    WHERE lower(email) = v_email
      AND (v_session.tenant_id IS NULL OR tenant_id = v_session.tenant_id)
    LIMIT 1;

    IF v_person_id IS NOT NULL THEN
      UPDATE public.person
      SET user_id = COALESCE(user_id, v_uid)
      WHERE id = v_person_id;
    END IF;
  END IF;

  IF v_session.id IS NOT NULL THEN
    UPDATE public.client_sessions
    SET
      user_id = v_uid,
      person_id = COALESCE(v_person_id, person_id),
      last_seen_at = timezone('utc'::text, now())
    WHERE id = v_session.id
    RETURNING * INTO v_session;
  END IF;

  RETURN jsonb_build_object(
    'merged', (v_session.id IS NOT NULL OR v_person_id IS NOT NULL),
    'person_id', v_person_id,
    'preferences', COALESCE(v_session.preferences, '{}'::jsonb),
    'cart_snapshot', COALESCE(v_session.cart_snapshot, '[]'::jsonb)
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.upsert_guest_session(UUID, JSONB, JSONB, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.resolve_guest_checkout_person(UUID, TEXT, TEXT, TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.merge_guest_session_to_auth(UUID) TO authenticated;

-- 7. RPC: upsert_kanban_order_public
-- Permite que visitantes anônimos e usuários autenticados gravem/atualizem pedidos no Kanban sem 401 no PostgREST upsert.
CREATE OR REPLACE FUNCTION public.upsert_kanban_order_public(
  p_order_id TEXT,
  p_draft_order_id TEXT DEFAULT NULL,
  p_etapa_kanban TEXT DEFAULT 'Orçamento',
  p_email TEXT DEFAULT '',
  p_nome TEXT DEFAULT 'Cliente em Potencial',
  p_endereco TEXT DEFAULT 'Em preenchimento',
  p_valor_total_geral NUMERIC DEFAULT 0,
  p_valor_total_curadoria NUMERIC DEFAULT 0,
  p_qtd_livros_com_curadoria INTEGER DEFAULT 0,
  p_cupom_aplicado TEXT DEFAULT NULL,
  p_valor_desconto_cupom NUMERIC DEFAULT 0,
  p_livros JSONB DEFAULT '[]'::jsonb,
  p_updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NULLIF(trim(COALESCE(p_order_id, '')), '') IS NULL THEN
    RAISE EXCEPTION 'order_id is required';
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
    COALESCE(p_updated_at, timezone('utc'::text, now()))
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

GRANT EXECUTE ON FUNCTION public.upsert_kanban_order_public(
  TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, NUMERIC, NUMERIC, INTEGER, TEXT, NUMERIC, JSONB, TIMESTAMPTZ
) TO anon, authenticated;
