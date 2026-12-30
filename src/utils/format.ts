import type { EnderecoEmpresa } from "../types/cnpj";

export function formatCnpj(cnpj: string): string {
  const digits = cnpj.replace(/\D/g, "");
  if (digits.length !== 14) return cnpj;
  return digits.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
}

export function formatCep(cep: string | null | undefined): string {
  if (!cep) return "Não informado";
  const digits = cep.replace(/\D/g, "");
  if (digits.length !== 8) return cep;
  return digits.replace(/^(\d{5})(\d{3})$/, "$1-$2");
}

export function formatCnae(cnaeId: string | null | undefined): string {
  if (!cnaeId) return "";
  const digits = cnaeId.replace(/\D/g, "");
  if (digits.length === 7) {
    return digits.replace(/^(\d{4})(\d)(\d{2})$/, "$1-$2/$3");
  }
  return cnaeId;
}

export function formatCurrency(valor: string | number | null | undefined): string {
  if (valor === null || valor === undefined || valor === "") {
    return "Não informado";
  }
  const num = typeof valor === "number" ? valor : parseFloat(valor);
  if (Number.isNaN(num)) return "Não informado";
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(num);
}

export function formatDate(dataStr: string | null | undefined): string {
  if (!dataStr) return "Não informada";
  const partes = dataStr.split("-");
  if (partes.length !== 3) return dataStr;
  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

export function formatEnderecoLinha1(endereco: EnderecoEmpresa): string {
  const logradouro = endereco.logradouro?.trim();
  const numero = endereco.numero?.trim();
  const complemento = endereco.complemento?.trim();

  const base = [logradouro, numero].filter(Boolean).join(", ");
  if (!base && !complemento) return "Endereço não informado";
  return complemento ? `${base} — ${complemento}` : base;
}

export function formatEnderecoLinha2(endereco: EnderecoEmpresa): string {
  const bairro = endereco.bairro?.trim();
  const cidadeEstado = [endereco.cidade?.trim(), endereco.estado?.trim()]
    .filter(Boolean)
    .join("/");
  const cep = endereco.cep ? `CEP: ${formatCep(endereco.cep)}` : "";

  return [bairro, cidadeEstado, cep].filter(Boolean).join(" — ");
}
