# Arquitetura

Núcleo puro em `src/lib/core.ts` (cálculo, CSV, relatório, sem DOM e
sem rede), validação Zod em `src/lib/validate.ts` usada no renderer e
no main do Electron, cofre AES-GCM em `src/lib/cofre.ts` para a demo
web e interface React em `src/App.tsx` (até 500 linhas). Electron em
`electron/` com contextBridge, sem integração Node no renderer,
escrita atômica 0600 do estado e navegação bloqueada. Demo web é o
mesmo `dist/` publicado no GitHub Pages com CSP estrita e
`connect-src 'none'`.

## Passada ESP-01 a ESP-07 de 2026-12-23, arquitetura (ESP-02)

Mapa de contextos delimitados (Fowler e Evans): Contextos delimitados: Ingestao (log bruto vira consulta validada; linguagem: linha, credencial, retorno), Analise (linha de base, desvio, rajada; linguagem: desvio nunca e prova), Prova (relatorio para o DPO; linguagem: nomeado, sinal, apuracao). Ingestao alimenta Analise por contrato validado, Analise alimenta Prova sem reescrever o log, e nenhum contexto chama rede: a fronteira e o aparelho. Termo que muda de sentido: retorno, que na Ingestao e o payload e na Prova e a classe integral, parcial ou vazio.

Topologia de times (Skelton e Pais): um unico time alinhado ao fluxo do produto, dono de todos os contextos, sem time de plataforma nem de subsistema complicado nesta escala; interacao por colaboracao dentro do time e servico apenas onde ha contrato testado. Carga cognitiva avaliada: contextos nomeados acima sao o limite do que o time precisa segurar.

CQRS: N/A justificado sem assimetria de leitura e escrita que pague modelo separado; leitura e escrita usam o mesmo nucleo e a mesma definicao. Feature toggles: N/A sem lancamento gradual de funcionalidade para publico; mudanca entra versionada com teste. Saga e inbox: N/A sem transacao distribuida entre servicos.
