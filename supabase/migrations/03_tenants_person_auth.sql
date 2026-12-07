-- ==============================================================================
-- MIGRATION: 03_tenants_person_auth.sql
-- OBJETIVO:
--   Estrutura multi-tenant (person -> user_profiles -> tenants) para Lembrei.Art
--   com autenticação exclusiva via Google OAuth (Supabase Auth) e pré-autorização
--   de equipe interna ('SUPER USER', 'ADMIN', 'USER') + clientes ('CLIENTE').
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ------------------------------------------------------------------------------
-- 1. Função utilitária de timestamp
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at_timestamp()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := timezone('utc'::text, now());
  RETURN NEW;
END;
$$;

-- ------------------------------------------------------------------------------
-- 2. Tabela: public.tenants
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE,
  subdomain TEXT UNIQUE,
  owner_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

DROP TRIGGER IF EXISTS trg_tenants_updated_at ON public.tenants;
CREATE TRIGGER trg_tenants_updated_at
  BEFORE UPDATE ON public.tenants
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at_timestamp();

-- Seed idempotente do tenant padrão
INSERT INTO public.tenants (name, slug, subdomain)
VALUES ('Lembrei.Art', 'lembrei-art', 'calculadora.lembreiart.com.br')
ON CONFLICT (slug) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 3. Tabela Central: public.person (PF / PJ vinculável a user e tenant)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.person (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,

  -- Classificação cadastral
  person_type VARCHAR(2) NOT NULL DEFAULT 'PF' CHECK (person_type IN ('PF', 'PJ')),
  name VARCHAR(255) NOT NULL,
  trade_name VARCHAR(255),
  cpf_cnpj VARCHAR(20),
  rg_ie VARCHAR(30),
  birth_date DATE,

  -- Contato
  email VARCHAR(255),
  phone VARCHAR(50),
  secondary_phone VARCHAR(50),

  -- Endereço
  address_street VARCHAR(255),
  address_number VARCHAR(50),
  address_complement VARCHAR(100),
  address_neighborhood VARCHAR(100),
  address_city VARCHAR(100),
  address_state VARCHAR(2),
  address_zip_code VARCHAR(20),

  -- Vínculos estruturais (person -> user -> tenant)
  tenant_ref_id UUID REFERENCES public.tenants(id) ON DELETE SET NULL,
  is_tenant BOOLEAN NOT NULL DEFAULT FALSE,
  company_id UUID REFERENCES public.person(id) ON DELETE SET NULL,
  is_company BOOLEAN NOT NULL DEFAULT FALSE,
  is_customer BOOLEAN NOT NULL DEFAULT FALSE,
  is_affiliate BOOLEAN NOT NULL DEFAULT FALSE,
  is_employee BOOLEAN NOT NULL DEFAULT FALSE,
  employment_role VARCHAR(100),

  -- Papéis e metadados
  roles TEXT[] NOT NULL DEFAULT '{}',
  external_ids JSONB NOT NULL DEFAULT '{}'::jsonb,
  custom_attributes JSONB NOT NULL DEFAULT '{}'::jsonb,

  -- Controle operacional
  status VARCHAR(30) NOT NULL DEFAULT 'ATIVO'
    CHECK (status IN ('ATIVO', 'INATIVO', 'PENDENTE', 'BLOQUEADO', 'ARQUIVADO')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_person_tenant ON public.person(tenant_id);
CREATE INDEX IF NOT EXISTS idx_person_user_id ON public.person(user_id);
CREATE INDEX IF NOT EXISTS idx_person_lower_email ON public.person(LOWER(email));
CREATE INDEX IF NOT EXISTS idx_person_cpf_cnpj ON public.person(tenant_id, cpf_cnpj);
CREATE INDEX IF NOT EXISTS idx_person_roles ON public.person USING GIN(roles);
CREATE UNIQUE INDEX IF NOT EXISTS idx_person_unique_user_id
  ON public.person(user_id)
  WHERE user_id IS NOT NULL;

DROP TRIGGER IF EXISTS trg_person_updated_at ON public.person;
CREATE TRIGGER trg_person_updated_at
  BEFORE UPDATE ON public.person
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at_timestamp();

-- ------------------------------------------------------------------------------
-- 4. Tabela: public.user_profiles (user -> person + tenant + role)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id UUID REFERENCES public.tenants(id) ON DELETE SET NULL,
  person_id UUID REFERENCES public.person(id) ON DELETE SET NULL,
  company_person_id UUID REFERENCES public.person(id) ON DELETE SET NULL,
  email TEXT,
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'CLIENTE'
    CHECK (role IN ('SUPER USER', 'ADMIN', 'USER', 'CLIENTE')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_user_profiles_tenant_id ON public.user_profiles(tenant_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_person_id ON public.user_profiles(person_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_lower_email ON public.user_profiles(LOWER(email));

DROP TRIGGER IF EXISTS trg_user_profiles_updated_at ON public.user_profiles;
CREATE TRIGGER trg_user_profiles_updated_at
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at_timestamp();

-- ------------------------------------------------------------------------------
-- 5. Tabela: public.tenant_user_authorizations (pré-cadastro de contas Google)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.tenant_user_authorizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('SUPER USER', 'ADMIN', 'USER')),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_tenant_user_auth_tenant_email
  ON public.tenant_user_authorizations(tenant_id, LOWER(email));

DROP TRIGGER IF EXISTS trg_tenant_user_auth_updated_at ON public.tenant_user_authorizations;
CREATE TRIGGER trg_tenant_user_auth_updated_at
  BEFORE UPDATE ON public.tenant_user_authorizations
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at_timestamp();

-- ------------------------------------------------------------------------------
-- 6. Funções auxiliares de segurança (SECURITY DEFINER sem recursão de RLS)
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT role FROM public.user_profiles WHERE id = auth.uid() LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.get_user_tenant_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT tenant_id FROM public.user_profiles WHERE id = auth.uid() LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_tenant_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT COALESCE(public.get_user_role() IN ('SUPER USER', 'ADMIN'), FALSE);
$$;

CREATE OR REPLACE FUNCTION public.is_internal_user()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT COALESCE(public.get_user_role() IN ('SUPER USER', 'ADMIN', 'USER'), FALSE);
$$;

CREATE OR REPLACE FUNCTION public.handle_person_tenant_id()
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

DROP TRIGGER IF EXISTS trg_set_tenant_person ON public.person;
CREATE TRIGGER trg_set_tenant_person
  BEFORE INSERT ON public.person
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_person_tenant_id();

-- ------------------------------------------------------------------------------
-- 7. Provisionamento de identidade (Google OAuth -> person -> user_profiles -> tenant)
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  v_email TEXT;
  v_full_name TEXT;
  v_avatar_url TEXT;
  v_auth_row RECORD;
  v_tenant_id UUID;
  v_role TEXT;
  v_person_id UUID;
BEGIN
  v_email := LOWER(TRIM(COALESCE(NEW.email, '')));
  v_full_name := COALESCE(
    NULLIF(TRIM(NEW.raw_user_meta_data->>'full_name'), ''),
    NULLIF(TRIM(NEW.raw_user_meta_data->>'name'), ''),
    NULLIF(split_part(v_email, '@', 1), ''),
    'Usuário Google'
  );
  v_avatar_url := COALESCE(
    NULLIF(TRIM(NEW.raw_user_meta_data->>'avatar_url'), ''),
    NULLIF(TRIM(NEW.raw_user_meta_data->>'picture'), '')
  );

  SELECT id, tenant_id, full_name, role
  INTO v_auth_row
  FROM public.tenant_user_authorizations
  WHERE LOWER(email) = v_email
  ORDER BY
    CASE role
      WHEN 'SUPER USER' THEN 1
      WHEN 'ADMIN' THEN 2
      WHEN 'USER' THEN 3
      ELSE 4
    END,
    created_at ASC
  LIMIT 1;

  IF FOUND THEN
    v_tenant_id := v_auth_row.tenant_id;
    v_role := v_auth_row.role;
    v_full_name := COALESCE(NULLIF(TRIM(v_full_name), ''), v_auth_row.full_name);

    UPDATE public.tenant_user_authorizations
    SET user_id = NEW.id,
        accepted_at = COALESCE(accepted_at, timezone('utc'::text, now()))
    WHERE id = v_auth_row.id;
  ELSE
    v_role := 'CLIENTE';
    SELECT id INTO v_tenant_id
    FROM public.tenants
    WHERE slug = 'lembrei-art'
    ORDER BY created_at ASC
    LIMIT 1;
  END IF;

  SELECT id INTO v_person_id
  FROM public.person
  WHERE user_id = NEW.id
  LIMIT 1;

  IF v_person_id IS NULL THEN
    INSERT INTO public.person (
      tenant_id,
      user_id,
      person_type,
      name,
      email,
      tenant_ref_id,
      is_tenant,
      is_customer,
      is_employee,
      employment_role,
      roles,
      status
    )
    VALUES (
      v_tenant_id,
      NEW.id,
      'PF',
      v_full_name,
      NULLIF(v_email, ''),
      CASE WHEN v_role IN ('SUPER USER', 'ADMIN') THEN v_tenant_id ELSE NULL END,
      (v_role IN ('SUPER USER', 'ADMIN')),
      (v_role = 'CLIENTE'),
      (v_role IN ('ADMIN', 'USER')),
      CASE WHEN v_role IN ('SUPER USER', 'ADMIN', 'USER') THEN v_role ELSE NULL END,
      ARRAY[v_role],
      'ATIVO'
    )
    RETURNING id INTO v_person_id;
  END IF;

  INSERT INTO public.user_profiles (
    id,
    tenant_id,
    person_id,
    email,
    full_name,
    avatar_url,
    role
  )
  VALUES (
    NEW.id,
    v_tenant_id,
    v_person_id,
    NULLIF(v_email, ''),
    v_full_name,
    v_avatar_url,
    v_role
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.ensure_user_identity()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  v_user_id UUID;
  v_user RECORD;
  v_email TEXT;
  v_full_name TEXT;
  v_avatar_url TEXT;
  v_auth_row RECORD;
  v_profile public.user_profiles%ROWTYPE;
  v_person public.person%ROWTYPE;
  v_tenant public.tenants%ROWTYPE;
  v_default_tenant_id UUID;
  v_target_tenant_id UUID;
  v_target_role TEXT;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('error', 'Usuário não autenticado.');
  END IF;

  SELECT id, email, raw_user_meta_data
  INTO v_user
  FROM auth.users
  WHERE id = v_user_id
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('error', 'Registro de usuário não encontrado.');
  END IF;

  v_email := LOWER(TRIM(COALESCE(v_user.email, '')));
  v_full_name := COALESCE(
    NULLIF(TRIM(v_user.raw_user_meta_data->>'full_name'), ''),
    NULLIF(TRIM(v_user.raw_user_meta_data->>'name'), ''),
    NULLIF(split_part(v_email, '@', 1), ''),
    'Usuário Google'
  );
  v_avatar_url := COALESCE(
    NULLIF(TRIM(v_user.raw_user_meta_data->>'avatar_url'), ''),
    NULLIF(TRIM(v_user.raw_user_meta_data->>'picture'), '')
  );

  SELECT id INTO v_default_tenant_id
  FROM public.tenants
  WHERE slug = 'lembrei-art'
  ORDER BY created_at ASC
  LIMIT 1;

  SELECT id, tenant_id, full_name, role
  INTO v_auth_row
  FROM public.tenant_user_authorizations
  WHERE LOWER(email) = v_email
  ORDER BY
    CASE role
      WHEN 'SUPER USER' THEN 1
      WHEN 'ADMIN' THEN 2
      WHEN 'USER' THEN 3
      ELSE 4
    END,
    created_at ASC
  LIMIT 1;

  SELECT * INTO v_profile
  FROM public.user_profiles
  WHERE id = v_user_id
  LIMIT 1;

  IF NOT FOUND THEN
    IF v_auth_row.id IS NOT NULL THEN
      v_target_tenant_id := v_auth_row.tenant_id;
      v_target_role := v_auth_row.role;
    ELSE
      v_target_tenant_id := v_default_tenant_id;
      v_target_role := 'CLIENTE';
    END IF;

    INSERT INTO public.user_profiles (
      id, tenant_id, email, full_name, avatar_url, role
    )
    VALUES (
      v_user_id, v_target_tenant_id, NULLIF(v_email, ''), v_full_name, v_avatar_url, v_target_role
    )
    ON CONFLICT (id) DO UPDATE
    SET email = COALESCE(public.user_profiles.email, EXCLUDED.email),
        avatar_url = COALESCE(EXCLUDED.avatar_url, public.user_profiles.avatar_url)
    RETURNING * INTO v_profile;
  ELSE
    -- Se era CLIENTE e agora existe pré-autorização para seu e-mail Google, promove automaticamente
    IF v_profile.role = 'CLIENTE' AND v_auth_row.id IS NOT NULL THEN
      UPDATE public.user_profiles
      SET tenant_id = v_auth_row.tenant_id,
          role = v_auth_row.role,
          email = COALESCE(NULLIF(v_email, ''), email),
          avatar_url = COALESCE(v_avatar_url, avatar_url)
      WHERE id = v_user_id
      RETURNING * INTO v_profile;
    ELSE
      UPDATE public.user_profiles
      SET email = COALESCE(NULLIF(v_email, ''), email),
          avatar_url = COALESCE(v_avatar_url, avatar_url),
          tenant_id = COALESCE(tenant_id, v_default_tenant_id)
      WHERE id = v_user_id
      RETURNING * INTO v_profile;
    END IF;
  END IF;

  IF v_auth_row.id IS NOT NULL THEN
    UPDATE public.tenant_user_authorizations
    SET user_id = v_user_id,
        accepted_at = COALESCE(accepted_at, timezone('utc'::text, now()))
    WHERE id = v_auth_row.id;
  END IF;

  -- Garante o registro em public.person vinculado a user_id e tenant_id
  SELECT * INTO v_person
  FROM public.person
  WHERE id = v_profile.person_id OR user_id = v_user_id
  ORDER BY (id = v_profile.person_id) DESC
  LIMIT 1;

  IF NOT FOUND THEN
    INSERT INTO public.person (
      tenant_id,
      user_id,
      person_type,
      name,
      email,
      tenant_ref_id,
      is_tenant,
      is_customer,
      is_employee,
      employment_role,
      roles,
      status
    )
    VALUES (
      v_profile.tenant_id,
      v_user_id,
      'PF',
      COALESCE(NULLIF(TRIM(v_profile.full_name), ''), v_full_name),
      NULLIF(v_email, ''),
      CASE WHEN v_profile.role IN ('SUPER USER', 'ADMIN') THEN v_profile.tenant_id ELSE NULL END,
      (v_profile.role IN ('SUPER USER', 'ADMIN')),
      (v_profile.role = 'CLIENTE'),
      (v_profile.role IN ('ADMIN', 'USER')),
      CASE WHEN v_profile.role IN ('SUPER USER', 'ADMIN', 'USER') THEN v_profile.role ELSE NULL END,
      ARRAY[v_profile.role],
      'ATIVO'
    )
    RETURNING * INTO v_person;
  ELSE
    UPDATE public.person
    SET tenant_id = COALESCE(v_profile.tenant_id, tenant_id),
        user_id = v_user_id,
        email = COALESCE(NULLIF(v_email, ''), email),
        tenant_ref_id = CASE WHEN v_profile.role IN ('SUPER USER', 'ADMIN') THEN v_profile.tenant_id ELSE NULL END,
        is_tenant = (v_profile.role IN ('SUPER USER', 'ADMIN')),
        is_customer = (v_profile.role = 'CLIENTE'),
        is_employee = (v_profile.role IN ('ADMIN', 'USER')),
        employment_role = CASE WHEN v_profile.role IN ('SUPER USER', 'ADMIN', 'USER') THEN v_profile.role ELSE NULL END,
        roles = ARRAY(SELECT DISTINCT r FROM unnest(COALESCE(roles, '{}'::text[]) || ARRAY[v_profile.role]) AS r)
    WHERE id = v_person.id
    RETURNING * INTO v_person;
  END IF;

  IF v_profile.person_id IS DISTINCT FROM v_person.id THEN
    UPDATE public.user_profiles
    SET person_id = v_person.id
    WHERE id = v_user_id
    RETURNING * INTO v_profile;
  END IF;

  IF v_profile.tenant_id IS NOT NULL THEN
    SELECT * INTO v_tenant
    FROM public.tenants
    WHERE id = v_profile.tenant_id
    LIMIT 1;
  END IF;

  RETURN jsonb_build_object(
    'profile', to_jsonb(v_profile),
    'person', to_jsonb(v_person),
    'tenant', CASE WHEN v_tenant.id IS NOT NULL THEN to_jsonb(v_tenant) ELSE NULL END
  );
END;
$$;

REVOKE ALL ON FUNCTION public.ensure_user_identity() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ensure_user_identity() TO authenticated;

-- ------------------------------------------------------------------------------
-- 8. RPCs de gerenciamento de usuários do tenant (SettingsPage)
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.list_tenant_users()
RETURNS TABLE (
  id UUID,
  user_id UUID,
  tenant_id UUID,
  full_name TEXT,
  email TEXT,
  role TEXT,
  status TEXT,
  created_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  v_caller_role TEXT;
  v_caller_tenant UUID;
BEGIN
  v_caller_role := public.get_user_role();
  v_caller_tenant := public.get_user_tenant_id();

  IF v_caller_role NOT IN ('SUPER USER', 'ADMIN') THEN
    RAISE EXCEPTION 'Acesso negado: apenas administradores podem listar usuários do tenant.';
  END IF;

  RETURN QUERY
  SELECT
    a.id,
    a.user_id,
    a.tenant_id,
    a.full_name,
    a.email,
    a.role,
    CASE WHEN a.user_id IS NOT NULL THEN 'ATIVO' ELSE 'PENDENTE' END AS status,
    a.created_at
  FROM public.tenant_user_authorizations a
  WHERE v_caller_role = 'SUPER USER'
     OR a.tenant_id = v_caller_tenant

  UNION ALL

  SELECT
    up.id,
    up.id AS user_id,
    up.tenant_id,
    up.full_name,
    COALESCE(up.email, u.email::text, '') AS email,
    up.role,
    'ATIVO' AS status,
    up.created_at
  FROM public.user_profiles up
  LEFT JOIN auth.users u ON u.id = up.id
  WHERE up.role IN ('SUPER USER', 'ADMIN', 'USER')
    AND (v_caller_role = 'SUPER USER' OR up.tenant_id = v_caller_tenant)
    AND NOT EXISTS (
      SELECT 1
      FROM public.tenant_user_authorizations a2
      WHERE a2.tenant_id IS NOT DISTINCT FROM up.tenant_id
        AND LOWER(a2.email) = LOWER(COALESCE(up.email, u.email::text, ''))
    )
  ORDER BY created_at DESC;
END;
$$;

REVOKE ALL ON FUNCTION public.list_tenant_users() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.list_tenant_users() TO authenticated;

CREATE OR REPLACE FUNCTION public.upsert_tenant_user_authorization(
  p_email TEXT,
  p_full_name TEXT,
  p_role TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
  v_caller_id UUID;
  v_caller_role TEXT;
  v_caller_tenant UUID;
  v_clean_email TEXT;
  v_clean_name TEXT;
  v_clean_role TEXT;
  v_existing_user_id UUID;
  v_existing_profile_role TEXT;
  v_auth_id UUID;
BEGIN
  v_caller_id := auth.uid();
  v_caller_role := public.get_user_role();
  v_caller_tenant := public.get_user_tenant_id();

  IF v_caller_id IS NULL OR v_caller_role NOT IN ('SUPER USER', 'ADMIN') THEN
    RETURN jsonb_build_object('success', false, 'error', 'Acesso negado: apenas administradores podem autorizar usuários.');
  END IF;

  IF v_caller_tenant IS NULL THEN
    SELECT id INTO v_caller_tenant FROM public.tenants WHERE slug = 'lembrei-art' LIMIT 1;
  END IF;

  v_clean_email := LOWER(TRIM(COALESCE(p_email, '')));
  v_clean_name := TRIM(COALESCE(p_full_name, ''));
  v_clean_role := UPPER(TRIM(COALESCE(p_role, '')));

  IF v_clean_email = '' OR position('@' IN v_clean_email) = 0 THEN
    RETURN jsonb_build_object('success', false, 'error', 'Informe um e-mail Google válido.');
  END IF;

  IF v_clean_name = '' THEN
    v_clean_name := split_part(v_clean_email, '@', 1);
  END IF;

  IF v_clean_role NOT IN ('SUPER USER', 'ADMIN', 'USER') THEN
    RETURN jsonb_build_object('success', false, 'error', 'Perfil inválido. Use ADMIN ou USER.');
  END IF;

  IF v_clean_role = 'SUPER USER' AND v_caller_role <> 'SUPER USER' THEN
    RETURN jsonb_build_object('success', false, 'error', 'Apenas SUPER USER pode atribuir o perfil SUPER USER.');
  END IF;

  SELECT u.id, up.role
  INTO v_existing_user_id, v_existing_profile_role
  FROM auth.users u
  LEFT JOIN public.user_profiles up ON up.id = u.id
  WHERE LOWER(u.email) = v_clean_email
  LIMIT 1;

  IF v_existing_profile_role = 'SUPER USER' AND v_caller_role <> 'SUPER USER' THEN
    RETURN jsonb_build_object('success', false, 'error', 'Não é permitido alterar o perfil de um SUPER USER.');
  END IF;

  INSERT INTO public.tenant_user_authorizations (
    tenant_id, email, full_name, role, user_id, created_by, accepted_at
  )
  VALUES (
    v_caller_tenant,
    v_clean_email,
    v_clean_name,
    v_clean_role,
    v_existing_user_id,
    v_caller_id,
    CASE WHEN v_existing_user_id IS NOT NULL THEN timezone('utc'::text, now()) ELSE NULL END
  )
  ON CONFLICT (tenant_id, LOWER(email)) DO UPDATE
  SET full_name = EXCLUDED.full_name,
      role = EXCLUDED.role,
      user_id = COALESCE(EXCLUDED.user_id, public.tenant_user_authorizations.user_id),
      accepted_at = COALESCE(public.tenant_user_authorizations.accepted_at, EXCLUDED.accepted_at)
  RETURNING id INTO v_auth_id;

  IF v_existing_user_id IS NOT NULL THEN
    UPDATE public.user_profiles
    SET tenant_id = v_caller_tenant,
        full_name = COALESCE(NULLIF(v_clean_name, ''), full_name),
        role = v_clean_role
    WHERE id = v_existing_user_id;

    UPDATE public.person
    SET tenant_id = v_caller_tenant,
        tenant_ref_id = CASE WHEN v_clean_role IN ('SUPER USER', 'ADMIN') THEN v_caller_tenant ELSE NULL END,
        is_tenant = (v_clean_role IN ('SUPER USER', 'ADMIN')),
        is_customer = FALSE,
        is_employee = (v_clean_role IN ('ADMIN', 'USER')),
        employment_role = v_clean_role,
        roles = ARRAY(SELECT DISTINCT r FROM unnest(COALESCE(roles, '{}'::text[]) || ARRAY[v_clean_role]) AS r)
    WHERE user_id = v_existing_user_id;
  END IF;

  RETURN jsonb_build_object('success', true, 'id', v_auth_id);
END;
$$;

REVOKE ALL ON FUNCTION public.upsert_tenant_user_authorization(TEXT, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.upsert_tenant_user_authorization(TEXT, TEXT, TEXT) TO authenticated;

CREATE OR REPLACE FUNCTION public.remove_tenant_user_authorization(p_auth_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_caller_id UUID;
  v_caller_role TEXT;
  v_caller_tenant UUID;
  v_auth RECORD;
  v_profile RECORD;
BEGIN
  v_caller_id := auth.uid();
  v_caller_role := public.get_user_role();
  v_caller_tenant := public.get_user_tenant_id();

  IF v_caller_id IS NULL OR v_caller_role NOT IN ('SUPER USER', 'ADMIN') THEN
    RETURN jsonb_build_object('success', false, 'error', 'Acesso negado.');
  END IF;

  SELECT * INTO v_auth
  FROM public.tenant_user_authorizations
  WHERE id = p_auth_id
  LIMIT 1;

  IF FOUND THEN
    IF v_caller_role <> 'SUPER USER' AND v_auth.tenant_id IS DISTINCT FROM v_caller_tenant THEN
      RETURN jsonb_build_object('success', false, 'error', 'Acesso negado ao registro de outro tenant.');
    END IF;
    IF v_auth.user_id = v_caller_id THEN
      RETURN jsonb_build_object('success', false, 'error', 'Você não pode remover sua própria conta.');
    END IF;
    IF v_auth.role = 'SUPER USER' AND v_caller_role <> 'SUPER USER' THEN
      RETURN jsonb_build_object('success', false, 'error', 'Apenas SUPER USER pode remover outro SUPER USER.');
    END IF;

    DELETE FROM public.tenant_user_authorizations WHERE id = v_auth.id;

    IF v_auth.user_id IS NOT NULL THEN
      UPDATE public.user_profiles
      SET role = 'CLIENTE'
      WHERE id = v_auth.user_id
        AND role <> 'SUPER USER';

      UPDATE public.person
      SET is_tenant = FALSE,
          tenant_ref_id = NULL,
          is_employee = FALSE,
          is_customer = TRUE,
          employment_role = NULL
      WHERE user_id = v_auth.user_id;
    END IF;

    RETURN jsonb_build_object('success', true);
  END IF;

  -- Caso o ID informado seja diretamente de um user_profiles sem linha em tenant_user_authorizations
  SELECT * INTO v_profile
  FROM public.user_profiles
  WHERE id = p_auth_id
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Usuário não encontrado.');
  END IF;

  IF v_caller_role <> 'SUPER USER' AND v_profile.tenant_id IS DISTINCT FROM v_caller_tenant THEN
    RETURN jsonb_build_object('success', false, 'error', 'Acesso negado ao registro de outro tenant.');
  END IF;
  IF v_profile.id = v_caller_id THEN
    RETURN jsonb_build_object('success', false, 'error', 'Você não pode remover sua própria conta.');
  END IF;
  IF v_profile.role = 'SUPER USER' AND v_caller_role <> 'SUPER USER' THEN
    RETURN jsonb_build_object('success', false, 'error', 'Apenas SUPER USER pode remover outro SUPER USER.');
  END IF;

  UPDATE public.user_profiles
  SET role = 'CLIENTE'
  WHERE id = v_profile.id
    AND (v_caller_role = 'SUPER USER' OR role <> 'SUPER USER');

  UPDATE public.person
  SET is_tenant = FALSE,
      tenant_ref_id = NULL,
      is_employee = FALSE,
      is_customer = TRUE,
      employment_role = NULL
  WHERE user_id = v_profile.id;

  RETURN jsonb_build_object('success', true);
END;
$$;

REVOKE ALL ON FUNCTION public.remove_tenant_user_authorization(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.remove_tenant_user_authorization(UUID) TO authenticated;

-- ------------------------------------------------------------------------------
-- 9. Row Level Security (RLS) e Permissões
-- ------------------------------------------------------------------------------
ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.person ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tenant_user_authorizations ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.tenants FROM anon;
REVOKE ALL ON public.person FROM anon;
REVOKE ALL ON public.user_profiles FROM anon;
REVOKE ALL ON public.tenant_user_authorizations FROM anon;

GRANT SELECT ON public.tenants TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.tenants TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.person TO authenticated;
GRANT SELECT, UPDATE ON public.user_profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tenant_user_authorizations TO authenticated;

-- tenants
DROP POLICY IF EXISTS "Users can view own tenant" ON public.tenants;
CREATE POLICY "Users can view own tenant" ON public.tenants
  FOR SELECT TO authenticated
  USING (
    public.get_user_role() = 'SUPER USER'
    OR id = public.get_user_tenant_id()
  );

DROP POLICY IF EXISTS "Super users manage tenants" ON public.tenants;
CREATE POLICY "Super users manage tenants" ON public.tenants
  FOR ALL TO authenticated
  USING (public.get_user_role() = 'SUPER USER')
  WITH CHECK (public.get_user_role() = 'SUPER USER');

-- user_profiles (isolamento estrito sem auto-escalonamento de papel ou troca de tenant)
DROP POLICY IF EXISTS "Users can view own profile" ON public.user_profiles;
CREATE POLICY "Users can view own profile" ON public.user_profiles
  FOR SELECT TO authenticated
  USING (
    id = auth.uid()
    OR public.get_user_role() = 'SUPER USER'
  );

DROP POLICY IF EXISTS "Users can update own non-role profile fields" ON public.user_profiles;
CREATE POLICY "Users can update own non-role profile fields" ON public.user_profiles
  FOR UPDATE TO authenticated
  USING (
    id = auth.uid()
    OR public.get_user_role() = 'SUPER USER'
  )
  WITH CHECK (
    (
      id = auth.uid()
      AND role = public.get_user_role()
      AND tenant_id IS NOT DISTINCT FROM public.get_user_tenant_id()
    )
    OR public.get_user_role() = 'SUPER USER'
  );

-- person (isolamento por usuário próprio ou equipe do mesmo tenant)
DROP POLICY IF EXISTS "Tenant isolation for person" ON public.person;
CREATE POLICY "Tenant isolation for person" ON public.person
  FOR ALL TO authenticated
  USING (
    public.get_user_role() = 'SUPER USER'
    OR user_id = auth.uid()
    OR (public.is_internal_user() AND tenant_id = public.get_user_tenant_id())
  )
  WITH CHECK (
    public.get_user_role() = 'SUPER USER'
    OR user_id = auth.uid()
    OR (public.is_internal_user() AND tenant_id = public.get_user_tenant_id())
  );

-- tenant_user_authorizations (apenas ADMIN do tenant ou SUPER USER)
DROP POLICY IF EXISTS "Admins manage tenant user authorizations" ON public.tenant_user_authorizations;
CREATE POLICY "Admins manage tenant user authorizations" ON public.tenant_user_authorizations
  FOR ALL TO authenticated
  USING (
    public.get_user_role() = 'SUPER USER'
    OR (public.is_tenant_admin() AND tenant_id = public.get_user_tenant_id())
  )
  WITH CHECK (
    public.get_user_role() = 'SUPER USER'
    OR (public.is_tenant_admin() AND tenant_id = public.get_user_tenant_id())
  );

-- ------------------------------------------------------------------------------
-- 10. Extensão multi-tenant nas tabelas existentes de 01_schema.sql
-- ------------------------------------------------------------------------------
ALTER TABLE public.order_stages ADD COLUMN IF NOT EXISTS tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.pricing_rules ADD COLUMN IF NOT EXISTS tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.affiliates ADD COLUMN IF NOT EXISTS tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.affiliate_referrals ADD COLUMN IF NOT EXISTS tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.coupons ADD COLUMN IF NOT EXISTS tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.referral_coupons ADD COLUMN IF NOT EXISTS tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;
ALTER TABLE public.referral_rewards ADD COLUMN IF NOT EXISTS tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE;

-- Políticas adicionais para equipe interna do tenant (preservando policies de cliente/público)
DROP POLICY IF EXISTS "Internal users view tenant orders" ON public.orders;
CREATE POLICY "Internal users view tenant orders" ON public.orders
  FOR SELECT TO authenticated
  USING (
    public.get_user_role() = 'SUPER USER'
    OR (public.is_internal_user() AND (tenant_id IS NULL OR tenant_id = public.get_user_tenant_id()))
  );

DROP POLICY IF EXISTS "Tenant admins manage orders" ON public.orders;
CREATE POLICY "Tenant admins manage orders" ON public.orders
  FOR UPDATE TO authenticated
  USING (
    public.get_user_role() = 'SUPER USER'
    OR (public.is_tenant_admin() AND (tenant_id IS NULL OR tenant_id = public.get_user_tenant_id()))
  )
  WITH CHECK (
    public.get_user_role() = 'SUPER USER'
    OR (public.is_tenant_admin() AND (tenant_id IS NULL OR tenant_id = public.get_user_tenant_id()))
  );

DROP POLICY IF EXISTS "Tenant admins manage order stages" ON public.order_stages;
CREATE POLICY "Tenant admins manage order stages" ON public.order_stages
  FOR ALL TO authenticated
  USING (
    public.get_user_role() = 'SUPER USER'
    OR (public.is_tenant_admin() AND (tenant_id IS NULL OR tenant_id = public.get_user_tenant_id()))
  )
  WITH CHECK (
    public.get_user_role() = 'SUPER USER'
    OR (public.is_tenant_admin() AND (tenant_id IS NULL OR tenant_id = public.get_user_tenant_id()))
  );

DROP POLICY IF EXISTS "Tenant admins manage products" ON public.products;
CREATE POLICY "Tenant admins manage products" ON public.products
  FOR ALL TO authenticated
  USING (
    public.get_user_role() = 'SUPER USER'
    OR (public.is_tenant_admin() AND (tenant_id IS NULL OR tenant_id = public.get_user_tenant_id()))
  )
  WITH CHECK (
    public.get_user_role() = 'SUPER USER'
    OR (public.is_tenant_admin() AND (tenant_id IS NULL OR tenant_id = public.get_user_tenant_id()))
  );

DROP POLICY IF EXISTS "Tenant admins manage pricing rules" ON public.pricing_rules;
CREATE POLICY "Tenant admins manage pricing rules" ON public.pricing_rules
  FOR ALL TO authenticated
  USING (
    public.get_user_role() = 'SUPER USER'
    OR (public.is_tenant_admin() AND (tenant_id IS NULL OR tenant_id = public.get_user_tenant_id()))
  )
  WITH CHECK (
    public.get_user_role() = 'SUPER USER'
    OR (public.is_tenant_admin() AND (tenant_id IS NULL OR tenant_id = public.get_user_tenant_id()))
  );

DROP POLICY IF EXISTS "Internal users view tenant coupons" ON public.coupons;
CREATE POLICY "Internal users view tenant coupons" ON public.coupons
  FOR SELECT TO authenticated
  USING (
    public.get_user_role() = 'SUPER USER'
    OR (public.is_internal_user() AND (tenant_id IS NULL OR tenant_id = public.get_user_tenant_id()))
  );

DROP POLICY IF EXISTS "Tenant admins manage coupons" ON public.coupons;
CREATE POLICY "Tenant admins manage coupons" ON public.coupons
  FOR ALL TO authenticated
  USING (
    public.get_user_role() = 'SUPER USER'
    OR (public.is_tenant_admin() AND (tenant_id IS NULL OR tenant_id = public.get_user_tenant_id()))
  )
  WITH CHECK (
    public.get_user_role() = 'SUPER USER'
    OR (public.is_tenant_admin() AND (tenant_id IS NULL OR tenant_id = public.get_user_tenant_id()))
  );

NOTIFY pgrst, 'reload schema';

-- ==============================================================================
-- BOOTSTRAP INICIAL DO SUPER USER (execute no SQL Editor substituindo o e-mail):
--
-- INSERT INTO public.tenant_user_authorizations (tenant_id, email, full_name, role)
-- SELECT id, 'seu-email-google@gmail.com', 'Seu Nome', 'SUPER USER'
-- FROM public.tenants
-- WHERE slug = 'lembrei-art'
-- ON CONFLICT (tenant_id, LOWER(email)) DO UPDATE SET role = 'SUPER USER';
-- ==============================================================================

