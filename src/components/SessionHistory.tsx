'use client';

import { ConsultaCnpjRegistro } from '../types/cnpj';
import { formatCnpj } from '../utils/format';

interface SessionHistoryProps {
  historico: ConsultaCnpjRegistro[];
  selectedCnpj?: string;
  onSelect: (empresa: ConsultaCnpjRegistro) => void;
  onClear: () => void;
}

function getStatusDotColor(situacao: string): string {
  const normalized = situacao.trim().toLowerCase();
  if (normalized === 'ativa') return 'bg-emerald-500';
  if (normalized === 'baixada' || normalized === 'inapta' || normalized === 'nula') {
    return 'bg-red-500';
  }
  return 'bg-amber-500';
}

export function SessionHistory({
  historico,
  selectedCnpj,
  onSelect,
  onClear,
}: SessionHistoryProps) {
  return (
    <aside
      aria-label="Consultas da Sessão"
      className="w-full md:w-64 flex flex-col gap-4 print:hidden shrink-0"
    >
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200/80">
        <div className="flex items-center justify-between border-b border-gray-100 pb-2 mb-3">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
              Consultas da Sessão
            </h2>
            {historico.length > 0 && (
              <span className="inline-flex items-center justify-center rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                {historico.length}
              </span>
            )}
          </div>
          {historico.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              className="text-xs font-medium text-gray-400 hover:text-red-600 transition-colors cursor-pointer"
              title="Limpar histórico da sessão"
            >
              Limpar
            </button>
          )}
        </div>

        {historico.length === 0 ? (
          <p className="text-xs text-gray-400 italic text-center py-4">
            Nenhuma consulta recente nesta aba.
          </p>
        ) : (
          <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
            {historico.map((item) => {
              const isSelected = selectedCnpj === item.cnpj;
              return (
                <button
                  key={item.cnpj}
                  type="button"
                  onClick={() => onSelect(item)}
                  aria-current={isSelected ? 'true' : undefined}
                  className={`w-full text-left p-2.5 rounded-lg border text-xs transition-all flex flex-col gap-1 cursor-pointer hover:border-blue-300 hover:bg-blue-50/30 ${
                    isSelected
                      ? 'border-blue-500 bg-blue-50/50 font-medium'
                      : 'border-gray-100 bg-gray-50/50'
                  }`}
                >
                  <div className="flex items-center gap-1.5 w-full">
                    <span
                      className={`h-2 w-2 rounded-full shrink-0 ${getStatusDotColor(item.situacao_cadastral)}`}
                      title={`Situação: ${item.situacao_cadastral}`}
                    />
                    <span className="font-bold text-gray-900 truncate">
                      {item.razao_social}
                    </span>
                  </div>
                  <span className="text-gray-500 font-mono pl-3.5">
                    {formatCnpj(item.cnpj)}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
