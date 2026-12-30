# Consulta CNPJ

Aplicação web em Next.js para consulta de dados cadastrais de empresas brasileiras utilizando a API pública [CNPJ.ws](https://publica.cnpj.ws/), com cache opcional em Supabase, histórico da sessão em memória, validação de dígitos verificadores e visualização pronta para impressão.

## Funcionalidades

- Máscara automática (`00.000.000/0000-00`) e validação matemática dos dígitos verificadores (Módulo 11)
- Consulta via API pública `publica.cnpj.ws` com tratamento de limite de requisições e timeout
- Cache opcional no Supabase (`consultas_cnpj`) com fallback transparente caso as variáveis não estejam configuradas
- Histórico de consultas da sessão atual (em memória, limpo ao atualizar a página)
- Cópia rápida de CNPJ, endereço completo e resumo cadastral
- Layout adaptado para impressão

## Configuração

1. Instale as dependências:

```bash
npm install
```

2. (Opcional) Configure as variáveis de ambiente em `.env.local` para habilitar o cache no Supabase:

```env
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon
```

3. Execute o servidor de desenvolvimento:

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev` — inicia o servidor de desenvolvimento
- `npm run build` — gera o build de produção
- `npm run start` — inicia o servidor de produção
- `npm run lint` — executa a verificação do ESLint

