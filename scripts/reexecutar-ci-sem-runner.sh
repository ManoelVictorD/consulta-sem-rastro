#!/usr/bin/env bash
# Reexecuta os jobs falhos de um run do CI (ou da release) somente quando
# a causa comprovada é a escassez de runner hospedado do GitHub: job
# cancelado sem nenhum step, sem runner alocado (runner_id 0) e com a
# anotação oficial "not acquired by Runner of type hosted". Foi o caso
# do job Pacote Electron (macos-latest) no HEAD 3682c04, em 2026-12-25:
# os Macs arm64 do GitHub estavam sem capacidade e o job nunca começou.
#
# O gate não afrouxa: pacote, fumaça e fuses rodam inteiros na nova
# tentativa. Se houver qualquer job com failure real no run, nada é
# reexecutado, para nunca mascarar defeito de código como flake. Há
# teto de tentativas: esgotado o teto, o script falha alto.
set -euo pipefail

REPO="${REPO:?REPO obrigatório}"
RUN_ID="${RUN_ID:?RUN_ID obrigatório}"
RUN_ATTEMPT="${RUN_ATTEMPT:?RUN_ATTEMPT obrigatório}"
WORKFLOW_NAME="${WORKFLOW_NAME:?WORKFLOW_NAME obrigatório}"
HEAD_BRANCH="${HEAD_BRANCH:?HEAD_BRANCH obrigatório}"
EVENT_NAME="${EVENT_NAME:?EVENT_NAME obrigatório}"
MAX_ATTEMPT="${MAX_ATTEMPT:-6}"
ESPERA_SEGUNDOS="${ESPERA_SEGUNDOS:-120}"

if ! [[ "$REPO" =~ ^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$ ]]; then
  echo "REPO invalido: $REPO" >&2
  exit 2
fi
for valor in "$RUN_ID" "$RUN_ATTEMPT" "$MAX_ATTEMPT" "$ESPERA_SEGUNDOS"; do
  if ! [[ "$valor" =~ ^[0-9]+$ ]]; then
    echo "valor numérico inválido: $valor" >&2
    exit 2
  fi
done

# Só runs de push da main (CI) ou de tag de versão (release) são
# elegíveis. Run de pull request nunca entra: o workflow disparador
# roda com token de escrita e nao deve reexecutar código de fork.
elegivel=0
if [ "$EVENT_NAME" = "push" ] && [ "$WORKFLOW_NAME" = "CI" ] && [ "$HEAD_BRANCH" = "main" ]; then
  elegivel=1
fi
if [ "$EVENT_NAME" = "push" ] && [ "$WORKFLOW_NAME" = "release" ] && [[ "$HEAD_BRANCH" == v* ]]; then
  elegivel=1
fi
if [ "$elegivel" -ne 1 ]; then
  echo "Run não elegível para reexecucao automatica: workflow=$WORKFLOW_NAME branch=$HEAD_BRANCH evento=$EVENT_NAME"
  exit 0
fi

jobs_json="$(gh api "repos/$REPO/actions/runs/$RUN_ID/jobs?per_page=100")"

falhas_reais="$(printf '%s' "$jobs_json" | jq '[.jobs[] | select(.conclusion == "failure")] | length')"
if [ "$falhas_reais" -gt 0 ]; then
  echo "Run $RUN_ID tem $falhas_reais job(s) com failure real: nada reexecutado, defeito não vira flake."
  exit 0
fi

candidatos="$(printf '%s' "$jobs_json" | jq -r '.jobs[] | select(.conclusion == "cancelled" and (.runner_id // 0) == 0 and ((.steps // []) | length) == 0) | .id')"

confirmado=0
for job_id in $candidatos; do
  anotacoes="$(gh api "repos/$REPO/check-runs/$job_id/annotations")"
  if printf '%s' "$anotacoes" | jq -e 'any(.[]; (.message // "") | contains("not acquired by Runner of type hosted"))' >/dev/null; then
    echo "Job $job_id cancelado sem runner alocado, com anotação oficial do GitHub."
    confirmado=1
  else
    echo "Job $job_id cancelado sem steps, mas sem a anotação de runner não alocado: não reexecutar por ele."
  fi
done

if [ "$confirmado" -ne 1 ]; then
  echo "Nenhum job sem runner comprovado no run $RUN_ID: nada a reexecutar."
  exit 0
fi

if [ "$RUN_ATTEMPT" -ge "$MAX_ATTEMPT" ]; then
  echo "::error::Run $RUN_ID já está na tentativa $RUN_ATTEMPT (teto $MAX_ATTEMPT) e o GitHub segue sem alocar runner. Gate mantido, intervenção necessária."
  exit 1
fi

if [ "$ESPERA_SEGUNDOS" -gt 0 ]; then
  echo "Aguardando ${ESPERA_SEGUNDOS}s antes de reexecutar, para não competir na mesma janela de escassez."
  sleep "$ESPERA_SEGUNDOS"
fi

echo "Reexecutando os jobs falhos do run $RUN_ID (tentativa $RUN_ATTEMPT de no máximo $MAX_ATTEMPT)."
gh api --method POST "repos/$REPO/actions/runs/$RUN_ID/rerun-failed-jobs"
echo "Reexecução pedida. O gate roda inteiro de novo, sem continue-on-error."
