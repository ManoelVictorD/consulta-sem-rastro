#!/usr/bin/env bash
# Teste do discriminador de scripts/reexecutar-ci-sem-runner.sh com um
# gh falso no PATH. Prova os dois lados: reexecuta só o job cancelado
# sem runner alocado e com anotação oficial, e nunca reexecuta quando
# há failure real, cancelamento comum, run não elegível ou teto batido.
set -euo pipefail

RAIZ="$(cd "$(dirname "$0")/.." && pwd)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

cat > "$TMP/gh" <<'FAKE'
#!/usr/bin/env bash
set -euo pipefail
echo "$*" >> "$FAKE_LOG"
case "$*" in
  *"/jobs?per_page=100")
    case "$FAKE_CENARIO" in
      sem-runner|teto|anotacao-divergente)
        echo '{"jobs":[{"id":11,"conclusion":"cancelled","runner_id":0,"steps":[]},{"id":12,"conclusion":"success","runner_id":7,"steps":[{"name":"ok"}]},{"id":13,"conclusion":"skipped","runner_id":0,"steps":[]}]}'
        ;;
      falha-real)
        echo '{"jobs":[{"id":11,"conclusion":"cancelled","runner_id":0,"steps":[]},{"id":12,"conclusion":"failure","runner_id":7,"steps":[{"name":"testes"}]}]}'
        ;;
      cancelado-com-runner)
        echo '{"jobs":[{"id":11,"conclusion":"cancelled","runner_id":7,"steps":[{"name":"build"}]}]}'
        ;;
      *)
        echo "cenário desconhecido: $FAKE_CENARIO" >&2
        exit 3
        ;;
    esac
    ;;
  *"/annotations")
    if [ "$FAKE_CENARIO" = "anotacao-divergente" ]; then
      echo '[{"annotation_level":"failure","message":"The operation was canceled."}]'
    else
      echo '[{"annotation_level":"failure","message":"The job was not acquired by Runner of type hosted even after multiple attempts"},{"annotation_level":"notice","message":"Due to capacity constraints, jobs targeting macOS arm64 runners may experience longer queue times."}]'
    fi
    ;;
  *"/rerun-failed-jobs")
    echo '{}'
    ;;
  *)
    echo "chamada inesperada ao gh falso: $*" >&2
    exit 3
    ;;
esac
FAKE
chmod +x "$TMP/gh"

rodar() {
  local cenario="$1" tentativa="$2" branch="$3"
  : > "$TMP/log"
  set +e
  FAKE_CENARIO="$cenario" FAKE_LOG="$TMP/log" PATH="$TMP:$PATH" \
    REPO="ManoelVictorD/consulta-sem-rastro" RUN_ID="51751414897" \
    RUN_ATTEMPT="$tentativa" WORKFLOW_NAME="CI" HEAD_BRANCH="$branch" \
    EVENT_NAME="push" ESPERA_SEGUNDOS="0" \
    bash "$RAIZ/scripts/reexecutar-ci-sem-runner.sh" > "$TMP/saida" 2>&1
  local codigo=$?
  set -e
  echo "$codigo"
}

esperar() {
  local descricao="$1" cenario="$2" tentativa="$3" branch="$4" codigo_esperado="$5" reexecuta_esperado="$6"
  local codigo
  codigo="$(rodar "$cenario" "$tentativa" "$branch")"
  if [ "$codigo" != "$codigo_esperado" ]; then
    echo "FALHOU: $descricao, código $codigo, esperado $codigo_esperado" >&2
    cat "$TMP/saida" >&2
    exit 1
  fi
  if [ "$reexecuta_esperado" = "sim" ] && ! grep -q "rerun-failed-jobs" "$TMP/log"; then
    echo "FALHOU: $descricao, devia ter pedido reexecução" >&2
    cat "$TMP/saida" "$TMP/log" >&2
    exit 1
  fi
  if [ "$reexecuta_esperado" = "nao" ] && grep -q "rerun-failed-jobs" "$TMP/log"; then
    echo "FALHOU: $descricao, nao devia ter pedido reexecução" >&2
    cat "$TMP/saida" "$TMP/log" >&2
    exit 1
  fi
  echo "ok: $descricao"
}

esperar "job sem runner com anotação oficial reexecuta" sem-runner 1 main 0 sim
esperar "failure real no run bloqueia a reexecução" falha-real 1 main 0 nao
esperar "cancelado com runner não reexecuta" cancelado-com-runner 1 main 0 nao
esperar "anotação divergente não reexecuta" anotacao-divergente 1 main 0 nao
esperar "teto de tentativas falha alto sem reexecutar" teto 6 main 1 nao
esperar "branch fora da main não é elegível" sem-runner 1 feature 0 nao

echo "reexecutar-ci-sem-runner: 6 cenários aprovados"
