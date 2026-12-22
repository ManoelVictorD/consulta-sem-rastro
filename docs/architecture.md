# Arquitetura

Núcleo puro em `src/lib/core.ts` (cálculo, CSV, relatório, sem DOM e
sem rede), validação Zod em `src/lib/validate.ts` usada no renderer e
no main do Electron, cofre AES-GCM em `src/lib/cofre.ts` para a demo
web e interface React em `src/App.tsx` (até 500 linhas). Electron em
`electron/` com contextBridge, sem integração Node no renderer,
escrita atômica 0600 do estado e navegação bloqueada. Demo web é o
mesmo `dist/` publicado no GitHub Pages com CSP estrita e
`connect-src 'none'`.
