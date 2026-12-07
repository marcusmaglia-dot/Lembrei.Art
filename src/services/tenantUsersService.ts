import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { UserAccount } from '../types';

interface TenantUserRow {
  id: string;
  user_id: string | null;
  tenant_id: string | null;
  full_name: string;
  email: string;
  role: 'SUPER USER' | 'ADMIN' | 'USER';
  status: 'ATIVO' | 'PENDENTE';
}

interface RpcActionResult {
  success?: boolean;
  error?: string;
}

export async function listTenantUsers(): Promise<{ data: UserAccount[]; error: string | null }> {
  if (!supabase || !isSupabaseConfigured) {
    return { data: [], error: 'Supabase não configurado.' };
  }

  const { data, error } = await supabase.rpc('list_tenant_users');
  if (error) {
    return { data: [], error: error.message };
  }

  const rows = (Array.isArray(data) ? data : []) as TenantUserRow[];
  const mapped: UserAccount[] = rows.map((row) => ({
    id: row.id,
    userId: row.user_id,
    tenantId: row.tenant_id,
    nome: row.full_name,
    email: row.email,
    role: row.role,
    status: row.status,
  }));

  return { data: mapped, error: null };
}

export async function authorizeTenantUser(input: {
  nome: string;
  email: string;
  role: 'ADMIN' | 'USER';
}): Promise<{ error: string | null }> {
  if (!supabase || !isSupabaseConfigured) {
    return { error: 'Supabase não configurado.' };
  }

  const { data, error } = await supabase.rpc('upsert_tenant_user_authorization', {
    p_email: input.email.trim().toLowerCase(),
    p_full_name: input.nome.trim(),
    p_role: input.role,
  });

  if (error) {
    return { error: error.message };
  }

  const result = (data ?? {}) as RpcActionResult;
  if (result.success === false) {
    return { error: result.error || 'Não foi possível autorizar o usuário.' };
  }

  return { error: null };
}

export async function removeTenantUser(id: string): Promise<{ error: string | null }> {
  if (!supabase || !isSupabaseConfigured) {
    return { error: 'Supabase não configurado.' };
  }

  const { data, error } = await supabase.rpc('remove_tenant_user_authorization', {
    p_auth_id: id,
  });

  if (error) {
    return { error: error.message };
  }

  const result = (data ?? {}) as RpcActionResult;
  if (result.success === false) {
    return { error: result.error || 'Não foi possível remover o usuário.' };
  }

  return { error: null };
}

