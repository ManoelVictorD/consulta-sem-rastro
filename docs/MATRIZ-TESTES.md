# Matriz de testes (A65): Consulta Sem Rastro

Camadas com ferramenta real e comando ou N/A por superfície
inexistente (nunca por improbabilidade). Fechamento de 22/12/2026:
as sete lacunas nomeadas no nascimento foram fechadas com teste ou
job real na mesma passada da auditoria recorrente, sem apagar
nenhuma sem prova (detalhe em cada linha).
Superfície: desktop local e offline (Electron e React) com demo web
estática do mesmo código; sem servidor, conta, API ou rede.
Nascimento em 22/12/2026 com piso dos 694, design e QA visual e gate
AUD-01 a AUD-09 (`docs/AUDITORIA-NASCIMENTO.md`).

| # | Camada | Teste, evidência ou N/A justificado |
|---|---|---|
| 1 | Unidade | Caso fonte, mediana e linha de base, sinais isolados, cenários, CSV e JSON, frescor, relatório: `src/lib/__tests__/core.test.ts` (`npm test`) |
| 2 | Componente | Exemplo sintético, trilha de dias, detalhe da credencial, importar e exportar CSV e JSON, erro sem quebrar, vazio, relatório de prova, checklist, campos inválidos revertem: `src/components/__tests__/App.test.tsx` |
| 3 | Integração | Canal protegido exatamente como o main registra (remetente, quadro, URL e schema Zod) salvando e carregando arquivo real em diretório temporário, origem estranha/quadro embutido/remetente trocado/argumento inválido sem efeito, contrato de canais preload e main nome a nome: `src/lib/__tests__/estadoArquivo.test.ts` sobre `src/lib/estadoArquivo.ts`, as mesmas funções do `electron/main.ts` |
| 4 | Contrato/API | N/A: sem API nem servidor; contrato interno é o schema Zod testado com entradas hostis |
| 5 | Sistema | Build web e Electron, pacote AppImage e deb com fumaça no CI, demo com uptime e conteúdo |
| 6 | E2E/UI | Chromium headless: exemplo, importar CSV, prova documental, relatório, 0 console, 0 rede externa: `scripts/console-check.mjs` |
| 7 | Acessibilidade | axe-core em `scripts/elevacao-ui.mjs` nos 3 viewports e demo tablet e celular, falha em critical e serious |
| 8 | Visual/regressão | Screenshot contra baselines versionadas 1440x900, 1024x768 e 900x620, diff máximo de 2%, fonte determinística, baselines olhadas |
| 9 | Performance | Budget em `scripts/elevacao-ui.mjs`: dist carregado somado em 335.162 bytes, teto ratchet 355.000 bytes, load até 8.000 ms |
| 10 | Carga | N/A: sem servidor próprio; demo estática e cálculo local de usuário único |
| 11 | Estresse | CSV até 20.000 linhas com erro por linha, JSON até 5 MB, tetos de credenciais, bp e quantidade |
| 12 | Soak | 500 ciclos salvar, carregar e analisar o estado no arquivo real, sem temporário nem quarentena acumulados, heap com teto de 128 MB e duração conferida: `src/lib/__tests__/estadoArquivo.test.ts` no CI a cada push |
| 13 | Spike | N/A: sem servidor para pico; hospedagem estática absorve a demo |
| 14 | Segurança SAST | CodeQL security-extended, Semgrep e Trivy bloqueantes, ESLint e tsc estrito |
| 15 | Segurança DAST | ZAP baseline contra a demo publicada, gate em HIGH |
| 16 | Segurança IAST | N/A: sem servidor ou runtime instrumentável; app local sem rede |
| 17 | SCA | npm audit, Socket, Dependabot com cooldown 7d e 30d major, SBOM CycloneDX, lockfile |
| 18 | Secret scan | Gitleaks histórico completo, TruffleHog verificado, secret scanning e push protection |
| 19 | Fuzz | fast-check: itens extremos, CSV e parse arbitrários nunca lançam: `src/lib/__tests__/fuzz.test.ts` |
| 20 | Pentest | Suíte adversarial dedicada em `src/lib/__tests__/estadoArquivo.test.ts`: estado fora do schema e acima do teto sem escrita, arquivo acima do teto ilegível sem ler tudo, poluição de protótipo via JSON sem vazamento, symlink plantado sem desviar a escrita atômica, CSV hostil nos tetos e injeção de fórmula no CSV exportado neutralizada em `exportarCsv`; somada a ZAP, CodeQL, Semgrep e Trivy do CI |
| 21 | Mutação | Stryker em core, validate e App, workflow semanal e manual; break 60 no config; corrida parcial medida no nascimento: 26/470 mutantes no trecho inicial, 24 mortos e 2 sobreviventes (92,3% no trecho), corrida completa no workflow semanal |
| 22 | Property/metamórfico | Múltiplo de desvio maior nunca pontua mais; totais inteiros e coerentes; CSV arbitrário nunca lança |
| 23 | Snapshot | Baselines visuais versionadas e snapshot local sincronizado com o HEAD remoto |
| 24 | Compatibilidade | Node 24.24.0 ou maior e matriz de sistemas no CI: job Pacote Electron em ubuntu, windows e macos com pacote real de cada sistema (AppImage e deb, NSIS e portable, dmg e zip), instalação ou abertura de fumaça e fuses conferidos no binário em cada um (`.github/workflows/ci.yml`); job macOS cancelado sem runner alocado pela escassez de Macs arm64 do GitHub é reexecutado automaticamente por `.github/workflows/reexecutar-sem-runner.yml`, só com anotação oficial comprovada, sem failure real no run e com teto de 6 tentativas, com o discriminador testado em `tests/reexecutar-ci-sem-runner.test.sh` no próprio CI |
| 25 | Dispositivo | N/A hardware dedicado ou móvel: o produto é desktop, sem sensor nem aparelho próprio; os aparelhos reais são os computadores Windows, macOS e Linux da matriz do CI com pacote instalado e aberto na fumaça, e a demo web entra no gate em 390x844 e 768x1024 com axe, overflow e alvo de toque mínimo de 44px (`scripts/elevacao-ui.mjs`, `tests/visual/viewports.test.ts`) |
| 26 | Responsivo | Breakpoints e overflow horizontal zero nos viewports do gate, demo tablet e celular |
| 27 | Offline/PWA | Desktop offline por desenho; demo não é PWA instalável, N/A cache e sincronização |
| 28 | Migração/dados | `migrarEstado` em `src/lib/validate.ts`: legado sem versão ou versão 0 ganha checklist e parâmetros padrão e revalida inteiro no schema da versão 1, na carga do arquivo, no localStorage e na importação JSON; versão futura nunca é rebaixada, vira ilegível com quarentena datada e original intacto; testado em `src/lib/__tests__/estadoArquivo.test.ts` |
| 29 | Cobertura | Vitest v8 com threshold ratchet medido 96,13/89,57/95,86/97,38 (statements/branches/functions/lines), thresholds 95/88/94/96: `npm run test:coverage` reprova abaixo |
| 30 | Console silencioso | `scripts/console-check.mjs`: 0 mensagens e 0 rede externa (A39) |
| 31 | Frescor de dados | Fonte, data e validade, banner de vencimento e workflow `frescor-dados.yml` |
| 32 | innerHTML | Zero em `src/`; guarda de teste reprova HTML interno e document.write |
| 33 | Monolito de UI | App.tsx até 500 linhas; guarda reprova UI acima de 800 |
| 34 | Design/personalidade | Tokens violeta e coral, trilha de dias e relógio de 24 horas; teste reprova paleta Armadaine e modelo |
| 35 | Estados de UI | Carregando (skeleton com `role=status` e `aria-busy`, testado com IPC pendente em `src/components/__tests__/App.test.tsx`), vazio, erro com recuperação, sucesso, desabilitado sem entrada, vencido, foco, reduced-motion e impressão |
| 36 | Golden/diferencial | Linha de base conferida contra cálculo manual: dias de 10, 12 e 260 consultas têm mediana 12 e razão de pico de 21,67x; exemplo sintético determinístico com semente fixa |
| 37 | Concorrência/race | Escrita atômica exclusiva com fsync e rename; leitura por descritor único (`openSync` + `fstatSync` + `readFileSync(fd)`) em Electron e nos scripts, sem `statSync`/`existsSync` pelo caminho; regressão funcional e guarda em `src/lib/__tests__/elevacao-guard.test.ts` (padrão herdado com regressão desde o nascimento) |
| 38 | Proveniência | Actions por SHA com `actions.lock`, SBOM, Scorecard, zizmor, dependency-review |
| 39 | Rollback | Drill executado em teste: `restaurarBackupArquivo` restaura cópia válida sobre estado corrompido com quarentena do corrompido antes da sobrescrita, e backup inválido ou ausente não toca no estado atual (`src/lib/__tests__/estadoArquivo.test.ts`); código volta revertendo o commit e republicando a demo (`docs/ROLLBACK.md`) |
| 40 | Docs executáveis | Comandos do README são os scripts reais do package.json |

Lacuna conhecida nunca é conformidade: ou fecha com evidência real
na mesma passada, ou fica nomeada com dono e prazo nesta matriz.

## Confirmacao e regressao apos correcao (ESP-14, 2026-12-23)

Criterio do catalogo inserido em 2026-12-22. Fonte: ISTQB Certified
Tester Foundation Level Syllabus v4.0, secao 2.2.3. Toda correcao de
defeito reexecuta o caso que falhou nas mesmas condicoes, provando a
correcao, e roda a regressao por analise de impacto do entorno
afetado, provando que a mudanca nao quebrou o resto. O caso que
provou a correcao fica guardado na suite, nunca so no relatorio.
Conferencia desta passada: nenhum GAP aberto real nesta matriz; cada
camada tem teste com comando ou N/A por superficie inexistente.
