# Consulta Sem Rastro: operação do aplicativo

Aplicativo desktop local, com demonstração web do mesmo núcleo, que
importa o log de consultas a base cadastral e aponta credencial
legítima consultando fora do padrão: volume, horário e retorno
estranhos. O log importado é dado sensível de operação alheia, então a
regra de ouro da operação é simples: nada sai da máquina. A demo web
faz zero requisição externa, e o desktop guarda o estado cifrado pelo
cofre em `src/lib/cofre.ts`.

## Subir para conferir

- Demo web: `npm run dev` para trabalhar, `npm run build:web` para o
  pacote que vai ao Pages pelo `pages.yml`.
- Desktop: `npm run dev:electron` compila o processo principal com
  `tsc -p tsconfig.electron.json` e abre o aplicativo.
- Pacote instalável: `npm run dist` gera AppImage e deb sem publicar
  nada (`--publish never`); release de verdade sai pelo workflow
  `release.yml` com os artefatos conferidos.

Antes de qualquer subida, `npm run lint` e a suíte de testes do núcleo
em `src/lib/__tests__/` precisam estar verdes, porque a linha de base
por credencial é calculada em `src/lib/core.ts` e um desvio ali vira
acusação errada contra uma pessoa.

## Sinais de saúde

A demo é vigiada por `uptime.yml` (resposta e título) e o objetivo
está em `docs/SLO.md`: 99% das verificações horárias, orçamento de
erro de 1%. No desktop, saúde é importar um log conhecido e ver a
mesma linha de base de sempre; guarde um log sintético de conferência
para isso, nunca log real de cliente. Console silencioso na demo é
cobrado por `npm run console-check`.

## Diagnóstico por sintoma

- Importação recusa o arquivo: leia o motivo nomeado pela validação em
  `src/lib/validate.ts`. Formato de log muda entre fornecedores; a
  correção é aceitar o formato novo com teste, não afrouxar a
  validação até aceitar qualquer coisa.
- Credencial normal marcada como desvio: reproduza com o log sintético
  e confira a janela da linha de base em `src/lib/core.ts`. Feriado e
  mutirão legítimo parecem abuso; o ajuste é na explicação do alerta,
  para o operador julgar, e não em silenciar o sinal.
- Aplicativo não abre após atualização: confira `electron/` e o
  estado salvo em `src/lib/estadoArquivo.ts`. Estado incompatível se
  migra com cópia de segurança, nunca se apaga o cofre do operador.
- Demo no ar pedindo rede externa: é regressão grave de privacidade.
  Tire a demo do ar pelo rollback e investigue fora do ar.

## Voltar a versão

Rollback da demo pela release anterior conforme `docs/ROLLBACK.md`;
no desktop, o operador reinstala o pacote anterior e o cofre local
permanece intacto, porque dado de investigação não é descartável em
reversão. Versão com defeito de detecção ganha nota no CHANGELOG
dizendo o período afetado, para quem auditou com ela saber.

## Escalação

O mantenedor é o responsável e o contato. Escala imediata por issue
de alerta: vazamento ou pedido de rede externa, detecção acusando
credencial errada em uso real, ou pacote de release divergente do
código. Suspeita de segurança vai também pelo canal privado de
`SECURITY.md`, sem anexar log real em issue pública em hipótese
alguma: reproduza com dado sintético antes de escalar.
