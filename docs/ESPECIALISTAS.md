# Especialistas por disciplina: Consulta Sem Rastro (ESP-01 a ESP-21)

Parecer de nascimento em 22/12/2026. Um especialista por disciplina, com evidência no repositório. Numeração conferida contra o ROSTER oficial: cada código abaixo é o departamento do ROSTER, sem disciplina inventada. N/A só por superfície inexistente, com o motivo na linha.

| Código | Disciplina | Veredito | Evidência |
|---|---|---|---|
| ESP-01 | Produto/requisitos | PASSA | dor do caso BCB e MPPR, método declarado e ressalva do DPO no README, em `docs/PRODUTO.md` e na interface, fonte e validade conferidas com frescor executável |
| ESP-02 | Arquitetura de software | PASSA | núcleo local puro em `src/lib`, decisão em `docs/architecture.md` e `docs/adr/0001-registro-de-decisoes.md`, quarentena de estado |
| ESP-03 | UX/UI/design system | PASSA | identidade de sala de monitoramento com tokens em `docs/DESIGN.md`, estados completos, QA visual nos três viewports |
| ESP-04 | Front-end | PASSA | React tipado, sem HTML interno, CSP restritiva, console silencioso, UI até 500 linhas |
| ESP-05 | Back-end/API | N/A | sem servidor por desenho: superfície inexistente, núcleo local puro e zero rede |
| ESP-06 | Dados/BI | PASSA | contagens inteiras, centésimos e pontos-base, dicionário em `docs/DICIONARIO-DE-DADOS.md` e frescor dos limiares |
| ESP-07 | Mobile/PWA | PASSA | demo web responsiva em tablet e celular sem overflow, safe-area e alvo de toque conferidos; app nativo e PWA instalável N/A em `docs/MOBILE.md`, produto principal é o desktop local |
| ESP-08 | Desktop | PASSA no gratuito integral; NÃO PASSA só no pago nomeado | Protocolo próprio `consultasemrastroapp://` com fuse de privilégio `file://` desligado provado no binário, permissão negada por padrão, IPC por remetente e esquema (A159) com teste, fuses completos, matriz Windows/macOS/Linux com build e fumaça no CI, updater por Releases com sha512, release com SHA256SUMS + assinatura cosign keyless verificada + SBOM por SO e macOS ad-hoc, tudo aplicado e verificado no scaffold herdado em 2026-12-21 e reconferido neste nascimento; impossível sem pagar, nomeado com fonte em `docs/DESKTOP.md`: Authenticode Windows (certificado pago; rota gratuita SignPath Foundation exige aplicação do mantenedor) e Developer ID + notarização macOS (Apple Developer Program, US$ 99/ano) |
| ESP-09 | IoT/embarcados | N/A | sem firmware nem hardware: superfície inexistente |
| ESP-10 | Cloud/DevOps/SRE | PASSA | workflows por SHA com actions.lock, permissões mínimas, timeout, SLO em `docs/SLO.md` e rollback em `docs/ROLLBACK.md` |
| ESP-11 | Segurança ofensiva | PASSA | fuzz e testes adversariais na suite, canário A49, `docs/TESTE-ADVERSARIO.md` |
| ESP-12 | Segurança defensiva/AppSec | PASSA | CSP, Zod, parse estrito, frame-buster, ZAP com fail_action e regras documentadas, scanners no CI |
| ESP-13 | Privacidade/LGPD/governança de IA Aplicada | PASSA | zero rede, cofre local, minimização e `PRIVACY.md` |
| ESP-14 | QA/testes | PASSA | unidade, componente, fuzz, mutação, visual e axe, matriz em `docs/MATRIZ-TESTES.md` |
| ESP-15 | Performance | PASSA | budget medido e ratchet executável no CI |
| ESP-16 | Acessibilidade | PASSA | axe, skip link com âncora para o conteúdo, foco visível, contraste, reduced-motion e teclado em `scripts/teclado-check.mjs` |
| ESP-17 | Código limpo/higiene | PASSA | lint, typecheck, format-check e pt-BR direto com termo explicado na tela |
| ESP-18 | Documentação/DX | PASSA | README com screenshot, threat model, matriz, ADR e arsenal |
| ESP-19 | Release/supply chain | PASSA | lockfile, SBOM, Dependabot com cooldown, Socket e release fechada em `.github/workflows/release.yml` |
| ESP-20 | Observabilidade/incidente | PASSA | uptime da demo, console silencioso, SLO e resposta a incidente documentada com canal privado |
| ESP-21 | Dados/ML/IA Aplicada | N/A | sem modelo nem ML real: superfície inexistente |

## Práticas itemizadas ESP-08 a ESP-14 (baseline A127/A128, 2026-12-20)

Veredito prática a prática, aplicável onde a superfície existe e N/A
só por superfície inexistente, conferido ao vivo nesta passada.

- ESP-08 Desktop: Electron com contextIsolation, sandbox do renderer, nodeIntegration desligado, preload mínimo, instância única e relatório de falha local sem envio (crashReporter com upload desligado, envio só com opt-in futuro) em `electron/main.ts`; arquivo de estado aberto tratado como hostil, validado com Zod no main e quarentena do ilegível; safeStorage é N/A sem segredo local guardado (o estado é log de auditoria em arquivo 0600, sem credencial de acesso); deep link é N/A sem protocolo registrado; fuses do Electron conferidos no binário empacotado e matriz de build e fumaça Linux, Windows e macOS no job Pacote Electron do CI; auto-updater sem certificado de assinatura é limite honesto nomeado em `docs/DESKTOP.md`.
- ESP-09 IoT/embarcado: N/A, sem firmware nem hardware: superfície inexistente.

- ESP-10 Cloud/DevOps/SRE: sem servidor próprio nem nuvem paga; IaC,
  multi-AZ, IAM, cofre de segredo de nuvem, drift e FinOps são N/A por
  superfície inexistente (custo zero, GitHub Pages e Actions). SLO e
  orçamento de erro em `docs/SLO.md`, rollback em `docs/ROLLBACK.md`,
  entrega progressiva com canary de tráfego é N/A sem tráfego próprio:
  a promoção é o merge com CI verde e o rollback é a release anterior.
  Game day de resiliência é N/A sem serviço operado; a resiliência
  provada é a recuperação pela release anterior.
- ESP-11 Segurança ofensiva: superfície mapeada e ameaças em
  `THREAT-MODEL.md` (leitura STRIDE por ativo e fronteira), classes
  IDOR, corrida e exfiltração tratadas conforme a superfície abaixo,
  red team do próprio produto registrado em `docs/TESTE-ADVERSARIO.md`
  quando existe e purple team como validação de detecção pelo canário
  A49 e pelos scanners bloqueantes do CI.
- ESP-12 AppSec: OWASP SAMM como referência de maturidade; SCA com
  ferramenta e gate nomeados no CI (Dependabot com cooldown, Socket,
  Trivy e auditoria do ecossistema), DAST ZAP com `fail_action: true` e
  `.zap/rules.tsv` só com header impossível no GitHub Pages, lockfile
  íntegro conferido na instalação do CI, assinatura de artefato pela
  atestação do workflow de release com SBOM. VEX é N/A sem advisory não
  aplicável aberto; havendo um, o VEX nasce com ele. Análise de
  alcançabilidade: CodeQL e Semgrep no código próprio; govulncheck é
  N/A sem Go. Revisão obrigatória de pull request é N/A sem time: o
  gate é o CI bloqueante com CODEOWNERS.
- ESP-14 QA: pirâmide declarada em `docs/MATRIZ-TESTES.md` (muita
  unidade, integração e adversarial no meio, E2E e visual no topo),
  flaky zero: quarentena só com dono e prazo escritos na matriz, nunca
  teste desligado em silêncio; dados de teste isolados, sintéticos e
  limpos após a rodada; teste exploratório por sessão com charter
  registrado na matriz quando a superfície de UI muda.
- ESP-11 (superfície deste repositório): sem conta nem servidor, IDOR e exfiltração por rede são N/A; corrida no arquivo de estado tratada com escrita atômica, temporário O_EXCL 0600 e backup do ilegível antes de sobrescrever.
- ESP-13 Privacidade/LGPD/governança de IA Aplicada: o log de consultas nunca sai da máquina, identificador mascarado ou com hash por desenho, zero rede no app, base legal, retenção e direitos em `PRIVACY.md`, zero telemetria, sem IA própria nem decisão automatizada sobre pessoa, Shadow AI N/A sem ferramenta de IA no produto.

## Práticas itemizadas ESP-15 a ESP-21 (baseline A129/A130, 2026-12-20)

Veredito prática a prática, aplicável onde a superfície existe e N/A
só por superfície inexistente, conferido ao vivo nesta passada.

- ESP-15 Performance: aplicado. Orçamento medido no CI e
  `lighthouserc.json` com LCP até 2,5 s, CLS até 0,1, bloqueio até
  200 ms e teto de JavaScript e CSS do resumo de recursos.
  Core Web Vitals de campo medidos no aparelho por
  `observabilidade-ui.js`, com diagnóstico de INP por Long Animation
  Frames: quadro acima de 50 ms com bloqueio e script causador.
  RAIL, CSS crítico, preload, cache e perfil antes de otimizar
  declarados em `docs/PERFORMANCE.md`; teste de carga com p95 e p99 além do erro em `tests/carga.k6.js`. HTTP/2 ou superior é o
  do GitHub Pages onde a demonstração mora, sem servidor próprio
  para declarar; índice de banco e N+1 são N/A sem banco próprio.
- ESP-16 Acessibilidade: aplicado e verificado. Skip link com âncora
  real, landmarks, rótulos e regiões vivas nomeados, foco visível,
  alvo de toque de 44 por 44 px e linguagem simples. Critérios novos
  da WCAG 2.2 conferidos um a um: foco não obscurecido (2.4.11) sem
  elemento fixo cobrindo o foco e com margem de rolagem nos alvos,
  arrastar com alternativa de toque simples (2.5.7) sem gesto de
  arrastar obrigatório, alvo mínimo (2.5.8) acima do piso interno de
  44, ajuda consistente (3.2.6) no mesmo lugar em toda tela, entrada
  redundante evitada (3.3.7) sem pedir de novo o que já foi dado e
  autenticação acessível (3.3.8) sem teste de memória onde houver
  entrada. Axe executável e teclado conferidos no CI.
- ESP-17 Código limpo: aplicado. `.editorconfig` e `.gitattributes`
  presentes, lint, formato e typecheck reais reprovando no CI,
  cache e artefato gerado fora do versionamento, conventional
  commits declarados no `CONTRIBUTING.md`, refatoração protegida por
  teste de caracterização antes de mexer no comportamento. Knip executável no CI com entradas declaradas em `knip.json`, achado removido ou justificado um a um, com exceções declaradas para axe-core e pngjs, carregados por resolução de caminho no script de elevação visual.
- ESP-18 Documentação e DX: aplicado. README com o que é, por que,
  como usar e captura da interface; `CONTRIBUTING.md`,
  `CODE_OF_CONDUCT.md`, templates de issue e de pull request,
  `CHANGELOG.md` no formato Keep a Changelog e `SUPPORT.md`.
  Documentação nos quatro modos do Diátaxis declarada em
  `docs/DOCUMENTACAO.md`, exemplo executável como está escrito,
  link relativo quebrado zero conferido por ferramenta no CI e
  onboarding pelo caminho do README em minutos. Documentação
  versionada separada é N/A sem versão pública paralela: o documento
  acompanha a release.
- ESP-19 Release e supply chain: aplicado. Tag SemVer com release e
  notas por versão, SBOM anexado e atestação de proveniência do
  workflow de release. Canal estável e de prévia declarados em
  `docs/RELEASE.md`, com verificação da atestação por quem consome
  em `scripts/verificar-atestacao.sh`, identidade do assinante
  conferida e caminho offline com bundle registrado.
- ESP-20 Observabilidade: aplicado. Fronteira de erro acessível na
  interface por `observabilidade-ui.js`, sem vazar dado pessoal.
  Runbook em `docs/RUNBOOK.md` com sinais, recuperação, postmortem
  sem culpa, painel de operação e custo de observabilidade zero
  declarado. Alerta de uptime que fecha só na recuperação e alerta
  por taxa de queima do orçamento de erro em janelas múltiplas no
  runbook e em `docs/SLO.md`, com calculadora executável. Métricas
  RED em serviço e USE em recurso declaradas por superfície no
  runbook; tracing distribuído é N/A sem serviço próprio em rede e
  log estruturado vale onde há serviço, sem dado pessoal.
- ESP-21 Dados, ML e IA Aplicada: N/A justificado: sem modelo de ML ou IA e sem conjunto de dados publicado; valores digitados pela pessoa, conferidos localmente, sem base publicada. Veredito determinístico auditável dispensa cartão de modelo, e a avaliação humana amostral vale para mudança de regra, registrada no cartão de dados quando houver conjunto.

## Passada ESP-08 em 2026-12-21 (frente D, especialistas ESP-08 a ESP-14)

Aplicado no commit desta passada, que é o novo HEAD ao publicar:
permissão de plataforma negada por padrão com nenhuma permissão
necessária nomeada; validação do remetente de todo canal IPC
(quadro principal, URL própria exata, janela principal, argumento
por esquema) com teste automatizado chamando o canal de origem
estranha, de quadro embutido e com argumento fora do esquema;
fuses do Electron no empacotamento pelo electron-builder;
atualização pelo electron-updater nas Releases do GitHub, com o
workflow de release publicando AppImage, deb, latest-linux.yml e
SBOM. Segue aberto nomeado, sem fingir: assinatura de código (não
há certificado; no Linux o AppImage confere o sha512 do
latest-linux.yml por HTTPS e o deb é manual) e alvo e matriz
Windows/macOS no CI. Detalhe e prova em `docs/DESKTOP.md`.

## Correção de rótulo em 2026-12-21 (verificação cética independente)

O veredito ESP-08 sai de "PASSA com abertos nomeados" para PARCIAL: permissão e IPC estão aplicados e verificados, mas assinatura de código, matriz Windows/macOS e o privilégio extra de `file://` são núcleo de desktop e seguem abertos nomeados na linha do ESP-08 acima, com dono (passadas ESP-08 dos especialistas) e prazo (2026-12-28). Nenhum código foi alterado nesta correção, só o rótulo honesto.

## Resolução integral ESP-08 em 2026-12-21

Ordem de Manoel: tudo integral, nada pela metade, gratuito sempre.
Fechado nesta passada: interface por protocolo próprio
`consultasemrastroapp://` com o fuse de privilégio extra de `file://`
desligado e provado no binário empacotado nos 3 SOs, matriz
Windows/macOS/Linux de build e fumaça no CI, alvos NSIS/portable,
dmg/zip e AppImage/deb, release com SHA256SUMS, assinatura cosign
keyless verificada, SBOM por SO e proveniência, macOS com
assinatura ad-hoc. O que resta é só o impossível sem pagar,
nomeado com fonte em `docs/DESKTOP.md`: Authenticode e
notarização. Sem prazo escondido e sem PARCIAL disfarçado.

## Revalidacao ESP-15 a ESP-21 (22/12/2026, passada das 16:30)

Conferencia ao vivo sobre o HEAD 614dfbf917 (arvore remota, workflows e
check-runs verdes), frente E do lote de 22/12. Correcao aplicada nesta
passada onde faltava, um commit por repo. Veredito sem prova nao conta:
cada linha cita o arquivo ou job conferido.

- ESP-15 Performance: PASSA. job Elevacao UI (axe, visual-regression, performance budget) verde no HEAD e `lighthouserc.json`.
- ESP-16 Acessibilidade: PASSA. axe no job Elevacao UI e teclado em `scripts/teclado-check.mjs`.
- ESP-17 Codigo limpo e higiene: PASSA. job lint + testes + build verde, eslint e tsc -b --noEmit.
- ESP-18 Documentacao e DX: PASSA. README com exemplo executavel em
  bloco de codigo, SECURITY.md, CHANGELOG.md e CONTRIBUTING.md na raiz
  e `llms.txt` criado nesta passada na raiz do repositorio, com links
  para as paginas em Markdown (baseline A159).
- ESP-19 Release e supply chain: PASSA. `.github/workflows/release.yml` com SBOM, cosign keyless e attestations write, job SBOM (CycloneDX) verde.
- ESP-20 Observabilidade e incidente: PASSA. `.github/workflows/uptime.yml`, `docs/SLO.md`, `docs/RUNBOOK.md`, `docs/INCIDENT-RESPONSE.md` e security.txt publicado.
- ESP-21 Dados, ML e IA Aplicada: N/A justificado: sem modelo nem ML real, superficie inexistente.

## Passada ESP-01 a ESP-07 de 2026-12-23

Base conferida ao vivo no HEAD remoto `3a538416500d9b2a6417ae12943c859deca8c870` antes desta passada, snapshot local identico ao remoto pelo dry-run do api_push.py. Vereditos abaixo valem para a arvore resultante desta passada; o SHA final esta no relatorio da passada no goal do programa.

| Codigo | Disciplina | Veredito | Evidencia |
|---|---|---|---|
| ESP-01 | Produto/requisitos | PASSA | JTBD, North Star, guarda, OST com tres solucoes e teste de suposicao, Kano como hipotese sem amostra e CD3 sem numero inventado em docs/PRODUTO.md |
| ESP-02 | Arquitetura de software | PASSA | mapa de contextos, topologia de times e N/A justificados de CQRS, toggles e saga em docs/architecture.md, ADR existente conferido onde ha |
| ESP-03 | UX/UI/design system | PASSA | identidade propria e referencias em docs/DESIGN.md, mapa de jornada, percurso cognitivo com quatro perguntas e divulgacao progressiva registrados |
| ESP-04 | Front-end | PASSA | schema.org, Open Graph, sitemap e robots conferidos na pagina servida, console sem log no HTML, camadas de cascata CSS aplicadas na folha de entrada |
| ESP-05 | Back-end/API | N/A | N/A por superficie inexistente: sem servidor, sem API e sem banco por desenho, nucleo local puro e zero rede. If-Match e OpenAPI nao tem recurso enderecavel onde atuar. |
| ESP-06 | Dados/BI | PASSA | dicionario com grao, camada semantica de definicao unica e decisao de variacao lenta tipo 2 em docs/DICIONARIO-DE-DADOS.md |
| ESP-07 | Mobile/PWA | PASSA | manifest completo ou N/A explicito de instalavel e share_target, armazenamento persistente e sincronizacao periodica decididos em docs/MOBILE.md |

## Passada ESP-08 a ESP-14 de 2026-12-23 (13:30, frente lote)

Conferencia sobre o HEAD remoto `3c2636112cb3d232833552cb6d4b93a1ea0abefe` lido ao vivo antes de
editar, com snapshot local identico e diff vazio. Catalogo de boas
praticas, secoes ESP-08 a ESP-14, cruzado pratica a pratica contra a
superficie real: aplicativo desktop Electron local e demonstracao estatica, sem servidor. Veredito sem prova nao conta; N/A so
por superficie inexistente, com o motivo na linha.

| Codigo | Catalogo para decisao | Veredito e evidencia |
|---|---|---|
| ESP-08 Desktop | Electron endurecido e particao de sessao por contexto (inserido em 2026-12-22, documentacao do Electron, session e clearStorageData) | PASSA aplicado nesta passada: particao de sessao em memoria propria da janela (sem persistencia web), permissoes e cabecalhos registrados nessa sessao e limpeza de armazenamento e cache ao fechar, em `electron/main.ts`, com teste em `src/lib/__tests__/estadoArquivo.test.ts` e decisao em `docs/DESKTOP.md`. Restante conferido: contextIsolation, sandbox, IPC por remetente e esquema, will-navigate e janela nova negados, crashReporter local sem envio, fuses e matriz dos tres sistemas no CI. Authenticode e notarizacao seguem nomeados como impossiveis sem pagar em `docs/DESKTOP.md`, sem fingimento |
| ESP-09 IoT/embarcados | Validacao de todo dado de entrada do dispositivo por tamanho, estrutura e conteudo (inserido em 2026-12-22, ETSI EN 303 645, provisao 5.13) | N/A justificado: sem firmware, sensor ou hardware proprio, superficie inexistente |
| ESP-10 Cloud/DevOps/SRE | SLO com orcamento de erro, rollback exercitado e postmortem sem culpa (inserido em 2026-12-22, Google SRE Book, capitulo 15) | PASSA: `docs/SLO.md`, `docs/ROLLBACK.md` e `docs/RUNBOOK.md` conferidos, com postmortem sem culpa registrado onde faltava nesta passada |
| ESP-11 Seguranca ofensiva | Engano de cache web e confusao de caminho pelo caminho real (inserido em 2026-12-22, OWASP Cheat Sheet Series, Web Cache Security) | N/A justificado para engano de cache: sem rota autenticada e sem CDN ou proxy compartilhado na frente de resposta privada; a demonstracao e estatica e publica e o desktop nao faz requisicao de rede do conteudo. A protecao existente e CSP com connect-src none e protocolo proprio |
| ESP-12 Seguranca defensiva/AppSec | DAST ZAP com fail_action e instalacao Python com verificacao de hash onde houver requirements (inserido em 2026-12-22, documentacao oficial do pip, Secure installs) | PASSA: ZAP com fail_action true conferido em `.github/workflows/zap.yml`; sem requirements Python, hash de pip e N/A por superficie inexistente |
| ESP-13 Privacidade/LGPD/governanca de IA Aplicada | Plano de comunicacao de incidente com dado pessoal (inserido em 2026-12-22, LGPD artigo 48 e Resolucao CD/ANPD 15/2024) | PASSA aplicado nesta passada em `docs/INCIDENT-RESPONSE.md`: avaliacao de risco, comunicacao em ate tres dias uteis quando o criterio legal se aplicar e registro de todo incidente por no minimo cinco anos; `PRIVACY.md` conferido |
| ESP-14 QA todas as camadas | Teste de confirmacao e de regressao apos correcao de defeito (inserido em 2026-12-22, ISTQB CTFL v4.0, secao 2.2.3) | PASSA aplicado nesta passada em `docs/MATRIZ-TESTES.md`, com conferencia de zero GAP aberto real na matriz |

## Passada ESP-15 a ESP-21 de 2026-12-23 (16:30, frente lote)

Base conferida ao vivo no HEAD remoto `b1e23f63a4dfd5ee3f7913ca36fba34d748695b0` antes desta passada,
snapshot local idêntico ao remoto pelo dry-run do api_push.py e
check-runs do HEAD lidos pela API. Vereditos valem para a árvore
resultante desta passada; o SHA final está no relatório da passada
no goal do programa.

- ESP-15 Performance: PASSA: orçamento de performance executável no
  CI e `lighthouserc.json` conferidos. Dicas antecipadas 103 Early
  Hints da fila A167 são N/A por superfície inexistente: sem
  servidor HTTP/2 próprio com espera e recurso crítico previsível
  sob controle deste repositório, a demonstração é estática e o
  serviço, quando existe, é local.
- ESP-16 Acessibilidade: CORRIGIDO nesta passada (fila A167, WCAG 3.3.3): o CampoInteiro revertia valor inválido em silêncio; agora marca aria-invalid, mantém o texto e sugere junto do campo o inteiro entre mínimo e máximo com exemplo, em `src/App.tsx`. Axe e teclado seguem no job Elevação UI do CI.
- ESP-17 Código limpo e higiene: PASSA: lint e tipos reais no CI
  conferidos. Relatório de superfície pública da fila A167 é N/A
  por superfície inexistente: sem biblioteca ou pacote TypeScript
  publicado para consumidores externos.
- ESP-18 Documentação e DX: PASSA: README com uso executável,
  SECURITY, CHANGELOG, CONTRIBUTING e `llms.txt` conferidos, com
  todos os links do `llms.txt` resolvendo para arquivo existente.
  Lint de prosa Vale da fila A167 segue na fila de aplicação da
  frota, sem `.vale.ini` ainda neste repositório, registrado sem
  declarar aplicação que não existe.
- ESP-19 Release e supply chain: PASSA: `.github/workflows/release.yml`
  com SBOM SPDX e atestação conferidos. Nível SLSA Build L3 da fila
  A167 não é declarado neste repositório, então não há nível sem
  prova; a proveniência existente é a atestação do GitHub.
- ESP-20 Observabilidade e incidente: PASSA: `docs/RUNBOOK.md` específico, `docs/SLO.md`, workflow de uptime e plano de incidente conferidos. Profiling contínuo da fila A167 é N/A por superfície inexistente: sem serviço de longa duração operado continuamente.
- ESP-21 Dados, ML e IA Aplicada: N/A justificado: sem modelo treinado e sem conjunto de dados publicado; regra determinística local. Divisão treino e teste da fila A167 é N/A por superfície inexistente.

## ESP-20 Observabilidade e incidente: correção pós-re-auditoria de 2026-12-23

- Veredito ESP-20: PASSA nesta correção. A re-auditoria da passada de 2026-12-23 16:30 reprovou `docs/RUNBOOK.md` por similaridade de molde com runbooks de outros repositórios. O documento foi reescrito específico deste serviço: runbook reescrito sobre importar log de consultas sem nada sair da máquina, com diagnóstico de desvio por credencial. Temas de subida, saúde, diagnóstico, rollback e escalação presentes, com comandos reais do repositório.

## Passada ESP-08 a ESP-14 de 2026-12-26 (baseline A179)

A pergunta que guiou esta passada foi própria deste produto: quando a
credencial é legítima e o abuso só aparece no volume de consultas a
base cadastral, a triagem continua enxergando o desvio sem o log sair
da máquina de quem audita? A resposta foi conferida no núcleo, em
src/lib/core.ts, onde cada sinal tem limiar e pontuação declarados:

| Sinal | Disparo nos parâmetros padrão | Pontos |
| --- | --- | --- |
| desvio-volume | pico do dia de pelo menos 3 vezes a linha de base, com 20 consultas ou mais no pico | 35 |
| teto-dia | pico acima de 300 consultas num único dia | 20 |
| fora-horario | 20% ou mais fora do expediente das 7h às 19h, com 10 consultas ou mais fora | 20 |
| varredura-vazias | metade ou mais de retornos vazios, com total de 50 consultas ou mais | 15 |
| retorno-integral-alto | 40 retornos integrais ou mais num único dia | 10 |

A situação da credencial sai da soma: 60 pontos ou mais viram
desvio-grave, 25 ou mais viram atenção e abaixo disso fica normal.
Os parâmetros padrão têm validade até 2027-02-28 e fonte declarada no
código, o caso de acesso indevido com credenciais institucionais
legítimas entre 03 e 28/08/2026, com 530 pessoas, no mínimo 12 mil
identificadores e 748 retornos integrais. Limiar aqui é padrão de
triagem editável, não norma, e a calibragem pede a linha de base real
de cada credencial.

Revisão por tipo de mudança (ESP-12, SSDF PW.7): mexer em limiar,
pontuação ou janela de expediente exige leitura humana com log
sintético de cada situação e teste no núcleo, porque um ponto a menos
pode rebaixar desvio grave para normal sem ninguém perceber. O teste
de transição desta passada monta exatamente esse contraste: a
credencial balcao com 8, 9 e 7 consultas parciais às 10h em três dias
seguidos fica normal e sem nenhum sinal, e a mesma credencial com
mais 120 consultas integrais às 3h do dia 24/12 sai de normal com
sinal registrado. Mudança em IPC ou no processo main pede leitura da
diferença e o teste de segurança do IPC; troca de dependência pede
auditoria antes de entrar. No CI rodam eslint, design-lint, knip,
verificação de links, typecheck, cobertura do vitest, build do
Electron para três sistemas, gitleaks, Trivy, scorecard e ZAP sobre a
demonstração.

O que a triagem encontrou e corrigiu: faltava a recusa explícita de
erro de certificado no processo main, aplicada em electron/main.ts
com callback(false) no evento certificate-error e travada pelo mesmo
teste de transição, que lê o main e reprova ignore-certificate-errors
e callback(true). O orçamento de erro do docs/SLO.md não tinha
consequência declarada e ganhou uma, com a regra de que classificar
desvio grave como normal é incidente, não consumo de orçamento. O
registro do art. 37 no PRIVACY.md passou a nomear o log de consultas,
o identificador mascarado ou com hash e o arquivo JSON com permissão
0600 na máquina do auditor.

Vereditos desta passada: ESP-08 PASSA pelo desktop Electron que
recusa erro de certificado TLS sem ignorar certificado em lugar
nenhum. ESP-09 N/A, porque não há firmware nem dispositivo neste
produto. ESP-10 PASSA pela consequência escrita no docs/SLO.md.
ESP-11 N/A, aplicativo desktop local com demonstração estática e sem
servidor próprio para refletir origem. ESP-12 PASSA pela decisão de
revisão acima. ESP-13 PASSA pelo registro no PRIVACY.md. ESP-14
PASSA pelo teste de transição de situação da credencial, do uso
regular no expediente à rajada noturna de retornos integrais.

## Semanal 28/12/2026, frente C: botoes fora do viewport

Decisao com prova visual: ate 1024px a maioria dos dias da trilha
ficava fora da tela, atras de rolagem interna sem indicacao, e nem o
dia em foco aparecia em 390px. Nao era artefato de metodo. Correcao:
ate 1100px a trilha quebra em linhas na ordem cronologica, cada
barra mantendo o alvo de toque de 44px, preservando a identidade.
Reverificado em 320, 390, 430, 768, 1024 e 1280px, sem rolagem
horizontal da pagina e com todos os dias visiveis.

## ESP-15 a ESP-21 (2026-12-28)

Matriz conferida no código e aplicada nesta passada. ESP-15 N/A:
relatório e trilha são tabelas e texto; não há imagem de conteúdo na interface para declarar srcset. ESP-16 PASSA: tela única de auditoria com título descritivo no index.html; seções da mesma vista não pedem título próprio. ESP-17 PASSA:
a limpeza de sessão e cache ao fechar o Electron ganhou o motivo escrito, e o check-links declara o arquivo ilegível pulado. ESP-18 PASSA: .env.example novo com CHROME_PATH, CHROMIUM_EXECUTABLE e CI, sem segredo de produto para documentar. ESP-19 PASSA: Dependency review no ci.yml apenas em pull request, com fail-on-severity high e ação presa por SHA completo. ESP-20 PASSA: O SLO passou a dizer quando chamar uma pessoa, sempre com urgência, ação possível e impacto visível ao mesmo tempo. ESP-21 N/A:
detecção por regra sobre o log de consultas, sem treino nem serviço de modelo.

| Prática | Resultado |
| --- | --- |
| ESP-15 imagem responsiva | N/A |
| ESP-16 título por página ou vista | PASSA |
| ESP-17 exceção nunca ignorada | PASSA |
| ESP-18 ambiente documentado | PASSA |
| ESP-19 revisão de dependência no PR | PASSA |
| ESP-20 alerta acionável | PASSA |
| ESP-21 esquema de dados de modelo | N/A |
