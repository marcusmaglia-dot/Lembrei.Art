import { SupabaseClient } from '@supabase/supabase-js';
import { Pessoa, PessoaTipo } from '../domain/pessoaTypes';

export async function listarPessoas(
  supabase: SupabaseClient | null,
  tenantId: string,
  tipo?: PessoaTipo
): Promise<Pessoa[]> {
  if (!supabase) return [];
  let query = supabase
    .from('pessoas')
    .select('*')
    .eq('tenant_id', tenantId)
    .order('nome', { ascending: true });
  if (tipo) {
    query = query.eq('tipo', tipo);
  }
  const { data, error } = await query;
  if (error || !data) return [];
  return data as Pessoa[];
}

export async function salvarPessoa(
  supabase: SupabaseClient | null,
  pessoa: Omit<Pessoa, 'id' | 'created_at' | 'updated_at'> & { id?: string }
): Promise<Pessoa | null> {
  if (!supabase) {
    return {
      ...pessoa,
      id: pessoa.id || `local-${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  }
  const payload = {
    tenant_id: pessoa.tenant_id,
    tipo: pessoa.tipo,
    nome: pessoa.nome.trim(),
    email: pessoa.email?.trim() || null,
    telefone: pessoa.telefone?.trim() || null,
    documento: pessoa.documento?.trim() || null,
    endereco: pessoa.endereco?.trim() || null,
    observacoes: pessoa.observacoes?.trim() || null,
    ativo: pessoa.ativo,
    updated_at: new Date().toISOString(),
  };

  if (pessoa.id && !pessoa.id.startsWith('local-')) {
    const { data, error } = await supabase
      .from('pessoas')
      .update(payload)
      .eq('id', pessoa.id)
      .select()
      .single();
    return error ? null : (data as Pessoa);
  }

  const { data, error } = await supabase
    .from('pessoas')
    .insert(payload)
    .select()
    .single();
  return error ? null : (data as Pessoa);
}

export async function removerPessoa(
  supabase: SupabaseClient | null,
  id: string
): Promise<boolean> {
  if (!supabase || id.startsWith('local-')) return true;
  const { error } = await supabase.from('pessoas').delete().eq('id', id);
  return !error;
}

export async function promoverClienteDePedido(
  supabase: SupabaseClient | null,
  tenantId: string,
  dados: { nome: string; email?: string; endereco?: string }
): Promise<void> {
  if (!supabase || !dados.nome.trim()) return;
  if (dados.email?.trim()) {
    const { data: existente } = await supabase
      .from('pessoas')
      .select('id')
      .eq('tenant_id', tenantId)
      .eq('tipo', 'CLIENTE')
      .eq('email', dados.email.trim())
      .maybeSingle();
    if (existente) return;
  }
  await supabase.from('pessoas').insert({
    tenant_id: tenantId,
    tipo: 'CLIENTE',
    nome: dados.nome.trim(),
    email: dados.email?.trim() || null,
    endereco: dados.endereco?.trim() || null,
    ativo: true,
  });
}

