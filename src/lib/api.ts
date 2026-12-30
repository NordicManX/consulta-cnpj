import { CnpjResponse, ConsultaCnpjRegistro } from "../types/cnpj";
import { cleanCnpj, isValidCnpj } from "../utils/cnpj";

const API_TIMEOUT_MS = 15000;

export async function fetchCnpj(
  cnpj: string,
  externalSignal?: AbortSignal,
): Promise<CnpjResponse> {
  const clean = cleanCnpj(cnpj);

  if (clean.length !== 14) {
    throw new Error("CNPJ inválido. O formato deve conter 14 dígitos.");
  }

  if (!isValidCnpj(clean)) {
    throw new Error(
      "CNPJ inválido. Verifique os números digitados (dígitos verificadores não conferem).",
    );
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      clearTimeout(timeoutId);
      throw new DOMException("Consulta cancelada.", "AbortError");
    }
    externalSignal.addEventListener("abort", onExternalAbort, { once: true });
  }

  try {
    const response = await fetch(`https://publica.cnpj.ws/cnpj/${clean}`, {
      signal: controller.signal,
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      if (response.status === 400) {
        throw new Error("CNPJ inválido segundo a base da Receita Federal.");
      }
      if (response.status === 404) {
        throw new Error("CNPJ não encontrado na base de dados pública.");
      }
      if (response.status === 429) {
        throw new Error(
          "Limite de consultas atingido (3 por minuto na API pública). Aguarde um instante e tente novamente.",
        );
      }
      if (response.status >= 500) {
        throw new Error(
          "O serviço público de consulta CNPJ está temporariamente indisponível. Tente novamente em instantes.",
        );
      }
      throw new Error("Não foi possível consultar o CNPJ no momento.");
    }

    return (await response.json()) as CnpjResponse;
  } catch (error: unknown) {
    if (error instanceof DOMException && error.name === "AbortError") {
      if (externalSignal?.aborted) {
        throw error;
      }
      throw new Error(
        "A consulta demorou mais que o esperado. Verifique sua conexão e tente novamente.",
      );
    }

    if (error instanceof TypeError) {
      throw new Error(
        "Falha de conexão ao consultar a API pública. Verifique sua internet e tente novamente.",
      );
    }

    throw error;
  } finally {
    clearTimeout(timeoutId);
    externalSignal?.removeEventListener("abort", onExternalAbort);
  }
}

export function mapApiResponseToRegistro(
  clean: string,
  apiData: CnpjResponse,
): ConsultaCnpjRegistro {
  const est = apiData.estabelecimento;

  return {
    cnpj: clean,
    razao_social: apiData.razao_social,
    nome_fantasia: est.nome_fantasia ?? null,
    situacao_cadastral: est.situacao_cadastral ?? "Não informada",
    inscricoes_estaduais: est.inscricoes_estaduais ?? [],
    capital_social: apiData.capital_social ?? null,
    data_abertura: est.data_inicio_atividade ?? null,
    qsa: apiData.qsa ?? [],
    cnae_principal: est.cnae_fiscal_principal ?? null,
    endereco: {
      logradouro: est.logradouro ?? null,
      numero: est.numero ?? null,
      complemento: est.complemento ?? null,
      bairro: est.bairro ?? null,
      cep: est.cep ?? null,
      cidade: est.cidade?.nome ?? null,
      estado: est.estado?.sigla ?? null,
    },
  };
}

