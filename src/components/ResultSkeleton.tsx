export function ResultSkeleton() {
  return (
    <div
      aria-label="Carregando dados do CNPJ"
      className="bg-white rounded-xl shadow-lg border border-gray-100 divide-y divide-gray-200 overflow-hidden animate-pulse print:hidden"
    >
      <div className="p-6 bg-gradient-to-r from-gray-50 to-white flex justify-between items-start gap-4">
        <div className="space-y-3 flex-1">
          <div className="h-6 w-44 bg-gray-200 rounded-md" />
          <div className="h-7 w-3/4 bg-gray-200 rounded-md" />
          <div className="h-4 w-1/2 bg-gray-100 rounded-md" />
        </div>
        <div className="h-9 w-24 bg-gray-200 rounded-lg shrink-0" />
      </div>

      <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="space-y-2">
          <div className="h-3 w-28 bg-gray-200 rounded" />
          <div className="h-6 w-20 bg-gray-200 rounded-md" />
        </div>
        <div className="space-y-2">
          <div className="h-3 w-28 bg-gray-200 rounded" />
          <div className="h-5 w-24 bg-gray-200 rounded" />
        </div>
        <div className="space-y-2">
          <div className="h-3 w-28 bg-gray-200 rounded" />
          <div className="h-5 w-32 bg-gray-200 rounded" />
        </div>
      </div>

      <div className="p-6 space-y-2">
        <div className="h-3 w-48 bg-gray-200 rounded" />
        <div className="h-10 w-full bg-gray-100 rounded-lg" />
      </div>

      <div className="p-6 space-y-2">
        <div className="h-3 w-36 bg-gray-200 rounded" />
        <div className="h-4 w-2/3 bg-gray-200 rounded" />
        <div className="h-4 w-1/2 bg-gray-100 rounded" />
      </div>
    </div>
  );
}
