-- 08_modular_kanbans_calendars_lists.sql
-- Estrutura modular desacoplada com escopo explícito (calendar_id / kanban_id / list_id)
-- garantindo que uma agenda/kanban não interfira em outra.

CREATE TABLE IF NOT EXISTS public.kanbans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  calendar_id text, -- NULL = Kanban Central do sistema; preenchido = Kanban próprio de um calendário
  nome text NOT NULL,
  is_central boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.kanban_columns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kanban_id uuid NOT NULL REFERENCES public.kanbans(id) ON DELETE CASCADE,
  nome text NOT NULL,
  is_system boolean NOT NULL DEFAULT false,
  fixed_order integer, -- Ordem relativa obrigatória para colunas fixas do sistema
  position integer NOT NULL DEFAULT 0,
  deletable boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_kanban_columns_kanban ON public.kanban_columns (kanban_id, position);

CREATE TABLE IF NOT EXISTS public.calendar_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  calendar_id text NOT NULL DEFAULT 'central',
  kanban_id uuid REFERENCES public.kanbans(id) ON DELETE SET NULL,
  entity_type text NOT NULL DEFAULT 'pedido', -- 'pedido' | 'lead' | 'custom'
  entity_id text NOT NULL,
  etapa_kanban text,
  title text NOT NULL,
  event_date date NOT NULL,
  status text NOT NULL DEFAULT 'pendente',
  google_event_id text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_calendar_events_scope ON public.calendar_events (calendar_id, entity_type, entity_id);

CREATE TABLE IF NOT EXISTS public.custom_lists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  entity_type text NOT NULL DEFAULT 'cliente', -- 'cliente' | 'pedido' | 'lead' | 'custom'
  calendar_id text NOT NULL DEFAULT 'central',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.custom_list_properties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  list_id uuid NOT NULL REFERENCES public.custom_lists(id) ON DELETE CASCADE,
  nome text NOT NULL,
  prop_type text NOT NULL DEFAULT 'text', -- 'text' | 'number' | 'date' | 'select' | 'checkbox' | 'calendar_link'
  options jsonb NOT NULL DEFAULT '[]'::jsonb,
  position integer NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.custom_list_rows (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  list_id uuid NOT NULL REFERENCES public.custom_lists(id) ON DELETE CASCADE,
  entity_id text,
  values jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.entity_calendar_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type text NOT NULL,
  entity_id text NOT NULL,
  calendar_id text NOT NULL DEFAULT 'central',
  calendar_event_id uuid NOT NULL REFERENCES public.calendar_events(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (entity_type, entity_id, calendar_event_id)
);

