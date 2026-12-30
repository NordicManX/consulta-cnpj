'use client';

import { useEffect, useRef, useState } from 'react';
import { CnpjResultCard } from '../components/CnpjResultCard';
import { ResultSkeleton } from '../components/ResultSkeleton';
import { SessionHistory } from '../components/SessionHistory';
import { fetchCnpj, mapApiResponseToRegistro } from '../lib/api';
import { supabase } from '../lib/supabase';
import { ConsultaCnpjRegistro } from '../types/cnpj';
import { cleanCnpj, isValidCnpj } from '../utils/cnpj';
import { maskCnpj } from '../utils/mask';

function formatTimestampNow(): string {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date());
}

export default function Home() {
  const [cnpjInput, setCnpjInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [resultado, setResultado] = useState<ConsultaCnpjRegistro | null>(null);
  const [consultadoEm, setConsultadoEm] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  // O histórico vive apenas na memória da sessão atual (limpo ao recarregar a página).
  const [historico, setHistorico] = useState<ConsultaCnpjRegistro[]>([]);

  const inputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const digits = cleanCnpj(cnpjInput);
  const isComplete = digits.length === 14;
  const hasInvalidDigits = isComplete && !isValidCnpj(digits);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCnpjInput(maskCnpj(e.target.value));
    if (erro) setErro(null);
  };

  const handleClearInput = () => {
    setCnpjInput('');
    setErro(null);
    inputRef.current?.focus();
  };

  const atualizarHistorico = (novoRegistro: ConsultaCnpjRegistro) => {
    setHistorico((prevHistorico) => {
      const filtrado = prevHistorico.filter((item) => item.cnpj !== novoRegistro.cnpj);
      return [novoRegistro, ...filtrado];
    });
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isComplete) return;

    if (!isValidCnpj(digits)) {
      setErro('CNPJ inválido. Verifique os números digitados.');
      setResultado(null);
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsLoading(true);
    setErro(null);
    setResultado(null);

    try {
      if (supabase) {
        const { data: cacheData, error: cacheError } = await supabase
          .from('consultas_cnpj')
          .select('*')
          .eq('cnpj', digits)
          .maybeSingle();

        if (cacheError) {
          console.warn('Falha ao consultar cache no Supabase:', cacheError.message);
        } else if (cacheData && !controller.signal.aborted) {
          const registroCache = cacheData as ConsultaCnpjRegistro;
          setResultado(registroCache);
          setConsultadoEm(formatTimestampNow());
          atualizarHistorico(registroCache);
          return;
        }
      }

      const apiData = await fetchCnpj(digits, controller.signal);
      if (controller.signal.aborted) return;

      const novoRegistro = mapApiResponseToRegistro(digits, apiData);

      if (supabase) {
        const { error: insertError } = await supabase
          .from('consultas_cnpj')
          .insert([novoRegistro]);

        if (insertError) {
          console.warn('Falha ao salvar consulta no Supabase:', insertError.message);
        }
      }

      setResultado(novoRegistro);
      setConsultadoEm(formatTimestampNow());
      atualizarHistorico(novoRegistro);
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      const message =
        err instanceof Error ? err.message : 'Erro ao processar consulta.';
      setErro(message);
    } finally {
      if (abortControllerRef.current === controller) {
        setIsLoading(false);
      }
    }
  };

  const selecionarDoHistorico = (empresa: ConsultaCnpjRegistro) => {
    abortControllerRef.current?.abort();
    setIsLoading(false);
    setResultado(empresa);
    setConsultadoEm(formatTimestampNow());
    setCnpjInput(maskCnpj(empresa.cnpj));
    setErro(null);
  };

  const limparHistorico = () => {
    setHistorico([]);
  };

  return (
    <main
      aria-busy={isLoading}
      className="min-h-screen bg-gray-50 p-4 md:p-8 flex flex-col items-center justify-between pt-12 md:pt-16 font-sans print:p-8 print:pt-12 print:bg-white"
    >
      <div className="w-full max-w-6xl flex flex-col md:flex-row gap-6 print:max-w-full print:flex-col">
        <SessionHistory
          historico={historico}
          selectedCnpj={resultado?.cnpj}
          onSelect={selecionarDoHistorico}
          onClear={limparHistorico}
        />

        <div className="flex-1 min-w-0 space-y-6">
          <div className="text-center md:text-left space-y-2 print:hidden">
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
              Consulta de CNPJ
            </h1>
            <p className="text-gray-500 max-w-md mx-auto md:mx-0">
              Consulta de dados cadastrais, financeiros e quadro societário.
            </p>
          </div>

          <form onSubmit={handleSearch} className="w-full space-y-2 print:hidden" noValidate>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <label htmlFor="cnpj-input" className="sr-only">
                Número do CNPJ
              </label>
              <div className="relative flex-1">
                <input
                  ref={inputRef}
                  id="cnpj-input"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={18}
                  value={cnpjInput}
                  onChange={handleInputChange}
                  placeholder="00.000.000/0000-00"
                  aria-invalid={hasInvalidDigits}
                  aria-describedby={hasInvalidDigits ? 'cnpj-validation-hint' : undefined}
                  className={`w-full px-4 py-3 pr-10 rounded-lg border shadow-sm outline-none transition-all text-lg text-gray-900 placeholder-gray-400 bg-white font-mono ${
                    hasInvalidDigits
                      ? 'border-red-300 focus:ring-2 focus:ring-red-500 focus:border-red-500'
                      : 'border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                  }`}
                />
                {cnpjInput && (
                  <button
                    type="button"
                    onClick={handleClearInput}
                    aria-label="Limpar CNPJ digitado"
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors cursor-pointer"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        fillRule="evenodd"
                        d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading || !isComplete}
                className="w-full sm:w-auto px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-sm hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all whitespace-nowrap cursor-pointer"
              >
                {isLoading ? 'Buscando...' : 'Consultar'}
              </button>
            </div>

            {hasInvalidDigits && (
              <p
                id="cnpj-validation-hint"
                className="text-xs text-red-600 font-medium pl-1"
              >
                Dígitos verificadores inválidos — confira o CNPJ informado.
              </p>
            )}
          </form>

          {erro && (
            <div
              role="alert"
              aria-live="polite"
              className="bg-red-50 text-red-700 p-4 rounded-lg border border-red-200 text-center font-medium print:hidden"
            >
              {erro}
            </div>
          )}

          {isLoading && <ResultSkeleton />}

          {!isLoading && resultado && (
            <CnpjResultCard resultado={resultado} consultadoEm={consultadoEm} />
          )}
        </div>
      </div>

      <footer className="mt-12 text-center text-gray-500 text-sm print:hidden">
        Desenvolvido por Nordic-Tech - 2026. Consulta CNPJ. Dados fornecidos por API pública do Governo Brasileiro.
      </footer>
    </main>
  );
}