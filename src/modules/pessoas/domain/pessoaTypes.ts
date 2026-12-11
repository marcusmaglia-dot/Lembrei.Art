export type PessoaTipo = 'EQUIPE' | 'CLIENTE' | 'FORNECEDOR';

export interface Pessoa {
  id: string;
  tenant_id: string;
  tipo: PessoaTipo;
  nome: string;
  email?: string;
  telefone?: string;
  documento?: string;
  endereco?: string;
  observacoes?: string;
  ativo: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Lead {
  id: string;
  tenant_id: string;
  nome: string;
  email?: string;
  telefone?: string;
  origem?: string;
  status: string;
  observacoes?: string;
  convertido_pessoa_id?: string | null;
  created_at?: string;
  updated_at?: string;
}

