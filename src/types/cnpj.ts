export interface CnaePrincipal {
  id: string;
  descricao: string;
}

export interface InscricaoEstadual {
  inscricao_estadual: string;
  estado: {
    sigla: string;
  } | null;
  ativo: boolean;
}

export interface SocioQsa {
  nome: string;
  qualificacao_socio: {
    descricao: string;
  } | null;
}

export interface EnderecoEmpresa {
  logradouro: string | null;
  numero: string | null;
  complemento: string | null;
  bairro: string | null;
  cep: string | null;
  cidade: string | null;
  estado: string | null;
}

export interface CnpjResponse {
  cnpj_raiz: string;
  razao_social: string;
  capital_social: string | number | null;
  qsa: SocioQsa[] | null;
  estabelecimento: {
    cnpj: string;
    nome_fantasia: string | null;
    situacao_cadastral: string;
    data_inicio_atividade: string | null;
    logradouro: string | null;
    numero: string | null;
    complemento: string | null;
    bairro: string | null;
    cep: string | null;
    cidade: { nome: string } | null;
    estado: { sigla: string } | null;
    cnae_fiscal_principal: CnaePrincipal | null;
    inscricoes_estaduais: InscricaoEstadual[] | null;
  };
}

export interface ConsultaCnpjRegistro {
  cnpj: string;
  razao_social: string;
  nome_fantasia: string | null;
  situacao_cadastral: string;
  inscricoes_estaduais: InscricaoEstadual[];
  capital_social: string | number | null;
  data_abertura: string | null;
  qsa: SocioQsa[];
  cnae_principal: CnaePrincipal | null;
  endereco: EnderecoEmpresa;
}

