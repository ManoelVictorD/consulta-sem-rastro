# Auditoria de nascimento (22/12/2026)

Projeto aprovado pelo Manoel em 20/12/2026 às 16:40 (lote de 22/12,
row 3887 do painel). Construído a partir do scaffold desktop do lote
anterior com domínio, identidade, textos, lógica,
testes e docs substituídos por inteiro; grep sem resíduo do modelo
(nome, textos e canário antigos: zero).

- Testes: 71 passando (unidade, componente, fuzz, cofre, guardas,
  personalidade e viewports).
- Cobertura medida: 96,13/89,57/95,86/97,38
  (statements/branches/functions/lines), thresholds ratchet
  95/88/94/96 abaixo do medido.
- Mutação: break 60 no config; corrida completa no workflow semanal
  de mutação, como no modelo.
- Lint, typecheck, knip, links, design-lint e format-check verdes;
  build web e Electron verdes.
- Gate visual: o Chromium local foi bloqueado pela política WebGL do
  ambiente na construção; baselines e screenshots conferidos pelo
  artefato do CI e adotados do runner, com axe, overflow e budget no
  mesmo gate (ver log do lote).
- Detector de semelhança contra o modelo: score 0,51, PASSA
  (reprova a partir de 0,70), varredura de sinais de IA sem
  reprovação.
- Canário A49 plantado de verdade, URL https no README e no
  THREAT-MODEL, nunca acessada.
- Settings relidos ao vivo após o push: descrição, homepage, topics,
  Pages, relato privado, Dependabot, secret scanning com push
  protection e branch protection.
- GAPs nomeados com dono e prazo na matriz de testes; nenhum item
  conhecido sem correção ou GAP registrado.
