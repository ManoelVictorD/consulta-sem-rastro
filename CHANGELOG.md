# Changelog

## Nao lancado (2026-12-23)
- passada ESP-08 a ESP-14 de 2026-12-23: matriz zerada em docs/ESPECIALISTAS.md, postmortem sem culpa, plano de comunicacao de incidente com dado pessoal e confirmacao com regressao apos correcao registrados, com correcao executavel onde a superficie existe.

- passada ESP-01 a ESP-07: OST, Kano hipotese, CD3, contextos, jornada, percurso cognitivo, camadas CSS, dados e mobile decididos.

Formato baseado em Keep a Changelog e versionamento SemVer. Mudança sem registro aqui é defeito.

## [Não lançado]
- CI: job cancelado sem runner alocado pela escassez de Macs arm64 do
  GitHub (HEAD 3682c04, 2026-12-25) passa a ser reexecutado
  automaticamente pelo workflow `reexecutar-sem-runner.yml`, só com
  anotação oficial comprovada, sem failure real no run e com teto de
  6 tentativas. Pacote, fumaça e fuses seguem integrais no gate, sem
  continue-on-error e sem trocar a prova arm64 por Intel.
- passada ESP-15 a ESP-21 de 2026-12-23 (16:30, frente lote): matriz re-verificada em docs/ESPECIALISTAS.md, sugestão de correção WCAG 3.3.3 aplicada onde havia formulário real.

- Fechamento das sete lacunas da matriz de testes nomeadas no
  nascimento, com evidência real: persistência do estado extraída
  para `src/lib/estadoArquivo.ts` (as mesmas funções que o main do
  Electron registra) e testada sobre arquivo real com integração
  IPC, soak de 500 ciclos, pentest de superfície, migração de
  estado legado sem versão ou versão 0 para a versão 1 com
  revalidação completa e drill de rollback com quarentena;
  compatibilidade e dispositivo fechados pela matriz Windows,
  macOS e Linux do CI com pacote e fumaça em cada sistema e pela
  demo em 390x844 e 768x1024. Injeção de fórmula no CSV exportado
  neutralizada.

## 1.0.0 (2026-12-22)

- Nascimento do Consulta Sem Rastro: auditoria local de consultas a
  base cadastral com linha de base por credencial pela mediana diária,
  desvio de volume e de horário, retorno integral separado de
  consulta vazia, trilha do período e relógio de 24 horas, cenários
  de triagem, checklist de resposta, CSV defensivo e JSON, relatório
  de prova para o DPO e limiares com fonte, data e validade. Caso
  fonte BCB e MPPR comunicado em 16/12/2026. Exemplo sintético
  rotulado com semente fixa. Desktop Electron com demo web do mesmo
  núcleo, baseline completa, piso dos 694 e design A92 a A97.
