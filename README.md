# Consulta Sem Rastro

![Tela inicial em desktop, baseline visual versionada](tests/visual/baseline-desktop.png)

A credencial é legítima, então o abuso só aparece no volume, no
horário e no retorno. Aplicativo desktop local, gratuito e em pt-BR,
com demo web do mesmo núcleo: importa o log de consultas a base
cadastral, monta a linha de base de cada credencial, aponta desvio de
volume e de horário, separa consulta com retorno integral de consulta
vazia e gera o relatório de prova para o DPO. Nenhum dado sai da
máquina.

Demo: https://manoelvictord.github.io/consulta-sem-rastro/

## A dor

O Banco Central comunicou em 16/12/2026 o acesso indevido a sistema do
Ministério Público do Paraná entre 03 e 28/08/2026, com credenciais
institucionais legítimas e consultas muito acima do padrão: dados
cadastrais de 530 pessoas ligados a chaves Pix, com no mínimo 12 mil
identificadores consultados e 748 retornos integrais, sem senha nem
saldo expostos (Banco Central e MPPR, 16/12/2026; análise de mercado
de 20/12/2026). Foram 25 dias de consulta anormal sem alerta, porque
log bruto ninguém lê e credencial legítima não dispara alarme de
intrusão. Quem consulta base cadastral de terceiros precisa enxergar
o desvio na semana, não no comunicado meses depois.

## O que faz

- Trilha do período dia a dia e relógio de 24 horas: o dia da rajada e
  a madrugada fora do expediente aparecem de relance, com o dia em foco
  detalhado ao toque.
- Linha de base por credencial pela mediana das contagens diárias dos
  dias ativos, com pico, razão do pico sobre a linha de base e
  pontuação de desvio de 0 a 100 com sinais nomeados.
- Sinais separados: volume acima da linha de base, teto diário
  estourado, consultas fora do expediente, maioria vazia com padrão de
  varredura e muitos retornos integrais num dia. Retorno integral é
  dado entregue; consulta vazia em massa é varredura de identificador:
  os dois contam histórias diferentes e nunca são somados como um só.
- Importação CSV defensiva (credencial;data_hora;identificador;retorno)
  com tetos de tamanho, linhas e credenciais, data conferida no
  calendário, retorno validado e consulta repetida ignorada para não
  inflar o volume. Identificador deve vir mascarado ou com hash.
- Cenários de triagem (limiares atuais, sensível e conservadora) para
  calibrar falso positivo antes de virar alerta automático.
- Checklist de resposta com responsável, exportação de resumo CSV e
  JSON e relatório de prova imprimível com período, método, limiares e
  responsáveis. Contagens inteiras e frações em pontos-base, sem float
  de percentual.
- Limiares com fonte, data e validade, aviso de vencimento e workflow
  de frescor que reprova limiar vencido. Exemplo sintético rotulado,
  gerado com semente fixa: nenhum dado do exemplo é real.

Triagem com método declarado: desvio é sinal para investigar com a
área dona da credencial, não prova de abuso sozinho, e não substitui a
avaliação do DPO nem a comunicação que a LGPD exige quando cabível.

## Como usar

Requer Node 24.24.0 ou maior.

```bash
npm ci
npm run dev          # demo web local
npm run dev:electron # aplicativo desktop
npm test             # testes
npm run test:coverage
npm run build
```

## Testes e matriz de camadas (A65)

A matriz de testes por camada (A65) está em `docs/MATRIZ-TESTES.md`:
40 camadas com ferramenta real e comando, N/A só por superfície
inexistente e GAP nomeado com dono e prazo. Resumo executável:
`npm test` (unidade, componente, fuzz e propriedades, guardas de
elevação e regressão do alerta `js/file-system-race`, estados de UI
carregando, vazio e erro), `npm run test:coverage` com thresholds
ratchet, `npm run test:ui-elevacao` (axe, regressão visual em 3
viewports, budget de performance) e `npm run console-check` contra a
demo construída (console silencioso, zero rede externa).

## Segurança e privacidade

Sem servidor, conta ou telemetria. A única rede do app empacotado
é a checagem de atualização nas Releases do GitHub, sem dado do
estado (CSP `connect-src 'none'` no renderer). Estado local validado com Zod no processo
principal do Electron, escrita atômica 0600 e cofre AES-GCM na demo
web. Modelo de ameaças em `THREAT-MODEL.md`, privacidade em
`PRIVACY.md`, resposta a incidente em `docs/INCIDENT-RESPONSE.md`.

Canário de detecção (A49): https://p43voy5gp2tez8l988tl8wl97.canarytokens.com/

## Licença

MIT. Veja `LICENSE`.

## Documentação

[como a documentação se organiza](docs/DOCUMENTACAO.md), [performance e orçamento](docs/PERFORMANCE.md), [runbook de operação](docs/RUNBOOK.md) e [release e verificação de atestação](docs/RELEASE.md).
