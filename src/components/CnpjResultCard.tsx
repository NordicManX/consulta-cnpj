'use client';

import { ConsultaCnpjRegistro } from '../types/cnpj';
import {
  formatCnae,
  formatCnpj,
  formatCurrency,
  formatDate,
  formatEnderecoLinha1,
  formatEnderecoLinha2,
} from '../utils/format';
import { CopyButton } from './CopyButton';

interface CnpjResultCardProps {
  resultado: ConsultaCnpjRegistro;
  consultadoEm?: string | null;
}

function getSituacaoBadgeClasses(situacao: string): string {
  const normalized = situacao.trim().toLowerCase();
  if (normalized === 'ativa') {
    return 'bg-green-50 text-green-700 border-green-200';
  }
  if (normalized === 'baixada' || normalized === 'inapta' || normalized === 'nula') {
    return 'bg-red-50 text-red-700 border-red-200';
  }
  return 'bg-amber-50 text-amber-700 border-amber-200';
}

function buildResumoTexto(resultado: ConsultaCnpjRegistro): string {
  const cnpjFormatado = formatCnpj(resultado.cnpj);
  const linha1 = formatEnderecoLinha1(resultado.endereco);
  const linha2 = formatEnderecoLinha2(resultado.endereco);
  const enderecoCompleto = [linha1, linha2].filter(Boolean).join(' — ');

  const lines = [
    `CNPJ: ${cnpjFormatado}`,
    `Razão Social: ${resultado.razao_social}`,
    resultado.nome_fantasia ? `Nome Fantasia: ${resultado.nome_fantasia}` : null,
    `Situação Cadastral: ${resultado.situacao_cadastral}`,
    `Data de Abertura: ${formatDate(resultado.data_abertura)}`,
    `Capital Social: ${formatCurrency(resultado.capital_social)}`,
    resultado.cnae_principal
      ? `CNAE Principal: ${formatCnae(resultado.cnae_principal.id)} — ${resultado.cnae_principal.descricao}`
      : null,
    `Endereço: ${enderecoCompleto}`,
  ];

  return lines.filter(Boolean).join('\n');
}

export function CnpjResultCard({ resultado, consultadoEm }: CnpjResultCardProps) {
  const cnpjFormatado = formatCnpj(resultado.cnpj);
  const enderecoLinha1 = formatEnderecoLinha1(resultado.endereco);
  const enderecoLinha2 = formatEnderecoLinha2(resultado.endereco);
  const enderecoCopia = [enderecoLinha1, enderecoLinha2].filter(Boolean).join(' — ');
  const resumoTexto = buildResumoTexto(resultado);

  return (
    <article
      aria-label={`Dados cadastrais de ${resultado.razao_social}`}
      className="bg-white rounded-xl shadow-lg border border-gray-100 divide-y divide-gray-200 overflow-hidden animate-fade-in-up print:shadow-none print:border-0 print:divide-gray-300"
    >
      <div className="p-6 bg-gradient-to-r from-gray-50 to-white flex flex-col sm:flex-row justify-between items-start gap-4 print:bg-none print:p-0 print:pb-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 text-xs font-semibold rounded-md bg-blue-50 text-blue-700 border border-blue-100 font-mono print:bg-white print:text-black print:border-black">
              CNPJ: {cnpjFormatado}
            </span>
            <CopyButton
              text={cnpjFormatado}
              label="Copiar CNPJ"
              ariaLabel="Copiar número do CNPJ formatado"
            />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mt-2 break-words print:text-xl">
            {resultado.razao_social}
          </h2>
          {resultado.nome_fantasia && (
            <p className="text-gray-500 text-md mt-0.5 break-words print:text-sm">
              {resultado.nome_fantasia}
            </p>
          )}
          {consultadoEm && (
            <p className="hidden print:block text-xs text-gray-500 mt-2">
              Consulta realizada em {consultadoEm}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0 print:hidden">
          <CopyButton
            text={resumoTexto}
            label="Copiar resumo"
            copiedLabel="Resumo copiado!"
            ariaLabel="Copiar resumo completo dos dados do CNPJ"
            className="px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg shadow-sm flex items-center gap-2 transition-all cursor-pointer text-sm"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
              />
            </svg>
            Imprimir
          </button>
        </div>
      </div>

      <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-6 print:p-0 print:py-4 print:grid-cols-3">
        <div>
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1 print:text-black print:font-bold">
            Situação Cadastral
          </p>
          <span
            className={`inline-flex px-2.5 py-0.5 text-sm font-semibold rounded-md border ${getSituacaoBadgeClasses(
              resultado.situacao_cadastral,
            )} print:bg-white print:text-black print:border-none print:p-0`}
          >
            {resultado.situacao_cadastral || 'Não informada'}
          </span>
        </div>
        <div>
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1 print:text-black print:font-bold">
            Data de Abertura
          </p>
          <p className="font-semibold text-gray-800 print:text-sm print:font-normal">
            {formatDate(resultado.data_abertura)}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1 print:text-black print:font-bold">
            Capital Social
          </p>
          <p className="font-semibold text-gray-800 print:text-sm print:font-normal">
            {formatCurrency(resultado.capital_social)}
          </p>
        </div>
      </div>

      {resultado.cnae_principal && (
        <div className="p-6 print:p-0 print:py-4">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2 print:text-black print:font-bold">
            Atividade Econômica Principal (CNAE)
          </p>
          <div className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg border border-gray-100 print:bg-white print:p-0 print:border-none">
            <strong className="text-gray-900 font-mono print:font-sans">
              {formatCnae(resultado.cnae_principal.id)}
            </strong>{' '}
            — {resultado.cnae_principal.descricao}
          </div>
        </div>
      )}

      <div className="p-6 print:p-0 print:py-4">
        <div className="flex items-center justify-between gap-2 mb-2">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wider print:text-black print:font-bold">
            Endereço Completo
          </p>
          <CopyButton
            text={enderecoCopia}
            label="Copiar endereço"
            ariaLabel="Copiar endereço completo"
          />
        </div>
        <p className="text-sm text-gray-800">{enderecoLinha1}</p>
        {enderecoLinha2 && (
          <p className="text-sm text-gray-600 mt-1 print:text-black">
            {enderecoLinha2}
          </p>
        )}
      </div>

      <div className="p-6 print:p-0 print:py-4">
        <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-3 print:text-black print:font-bold">
          Inscrições Estaduais
        </p>
        {resultado.inscricoes_estaduais && resultado.inscricoes_estaduais.length > 0 ? (
          <div className="flex gap-2 flex-wrap print:flex-col print:gap-1">
            {resultado.inscricoes_estaduais.map((ie, idx) => {
              const ieNumeros = ie.inscricao_estadual.replace(/\D/g, '');
              const uf = ie.estado?.sigla ?? 'UF';

              return (
                <div
                  key={`${uf}-${ie.inscricao_estadual}-${idx}`}
                  className={`inline-flex items-center gap-2 px-2.5 py-1 text-xs font-medium rounded-md border ${
                    ie.ativo
                      ? 'bg-green-50 text-green-700 border-green-200'
                      : 'bg-red-50 text-red-700 border-red-200'
                  } print:bg-white print:text-black print:border-none print:p-0 print:text-sm`}
                >
                  <span>
                    <strong>{uf}:</strong> {ie.inscricao_estadual} (
                    {ie.ativo ? 'Ativa' : 'Inativa'})
                  </span>
                  {ieNumeros && (
                    <CopyButton
                      text={ieNumeros}
                      label="Copiar nº"
                      copiedLabel="Copiado!"
                      title="Copiar apenas os números da inscrição estadual"
                      ariaLabel={`Copiar apenas os números da inscrição estadual ${uf}`}
                      compact
                    />
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-gray-500 italic print:text-black">
            Nenhuma inscrição estadual vinculada.
          </p>
        )}
      </div>

      <div className="p-6 bg-gray-50/50 print:bg-white print:p-0 print:py-4">
        <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-3 print:text-black print:font-bold">
          Quadro de Sócios e Administradores (QSA)
        </p>
        {resultado.qsa && resultado.qsa.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 print:grid-cols-1 print:gap-2">
            {resultado.qsa.map((socio, idx) => (
              <div
                key={`${socio.nome}-${idx}`}
                className="bg-white p-3 rounded-lg border border-gray-200/80 shadow-sm flex flex-col justify-center print:p-0 print:border-none print:shadow-none"
              >
                <p className="text-sm font-bold text-gray-900 print:text-sm print:font-normal">
                  • {socio.nome}
                  {socio.qualificacao_socio?.descricao && (
                    <>
                      {' '}
                      —{' '}
                      <span className="text-gray-500 text-xs font-medium print:text-sm print:text-gray-700">
                        {socio.qualificacao_socio.descricao}
                      </span>
                    </>
                  )}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500 italic print:text-black">
            Empresa Individual ou QSA não disponível publicamente.
          </p>
        )}
      </div>
    </article>
  );
}
