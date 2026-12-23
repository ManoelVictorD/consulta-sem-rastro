# Produto: Consulta Sem Rastro

Dor: credencial institucional legítima consultou base cadastral em
volume anormal por 25 dias sem alerta. O Banco Central comunicou em
16/12/2026 o acesso indevido a sistema do Ministério Público do
Paraná entre 03 e 28/08/2026: dados cadastrais de 530 pessoas ligados
a chaves Pix, no mínimo 12 mil identificadores consultados e 748
retornos integrais, sem senha nem saldo expostos (Banco Central e
MPPR, 16/12/2026; análise de mercado de 20/12/2026). O produto importa
o log de consultas, monta a linha de base por credencial, aponta
desvio de volume e de horário, separa retorno integral de consulta
vazia e gera o relatório de prova para o DPO. Desktop local, dados só
no aparelho, triagem com método declarado e sem transmissão.

## Produto, persona e métricas (ESP-01)

Persona: DPO, corregedoria e equipe de segurança de órgão público ou
empresa que consulta base cadastral de terceiros com credencial
institucional.

Jobs-to-be-done (JTBD): Quando recebo o log de consultas a base
cadastral, quero ver qual credencial saiu da própria linha de base, em
que horário e com que retorno, para apurar na semana e não no
comunicado meses depois.

Métrica North Star: Auditorias de log concluídas com checklist de
resposta completo e nenhum desvio sem credencial nomeada, medidas
localmente.

Métrica de guarda: Nenhum desvio passa sem sinal nomeado e nenhum
dado sai do aparelho; desvio nunca é apresentado como prova de abuso
sozinho.

Critério de aceite: fluxo principal funciona como documentado, com
estados de erro claros, acessível por teclado com foco visível e
movimento reduzido, e regressão coberta por teste automatizado no CI.

## Passada ESP-01 a ESP-07 de 2026-12-23, produto (ESP-01)

Arvore de oportunidade e solucao (OST, Teresa Torres): resultado ligado a North Star, auditoria de log concluida com desvio nomeado na semana do fato. Oportunidades derivadas da dor: o desvio aparece meses depois no comunicado; o volume bruto nao diz qual credencial saiu da base; retorno integral e consulta vazia vem misturados. Solucoes comparadas: linha de base por credencial com desvio de volume e horario e retorno separado (adotada); limiar fixo igual para toda credencial (descartada, pune quem consulta muito por oficio); envio do log para nuvem de analise (descartada, dado cadastral nao sai do aparelho). Teste de suposicao: importar um log sintetico com rajada conhecida e conferir se a credencial certa sobe ao topo; hipotese de aceite: a rajada plantada aparece nomeada sem falso nomeado no log limpo, a medir antes de afirmar.

Classificacao de Kano (Kano e outros, 1984), hipotese sem amostra coletada e sem coeficiente inventado, a validar com quem usa. Obrigatoria incompleta reprova o lancamento; indiferente e reversa nao entram sem justificativa registrada.

| Funcionalidade | Classe de Kano |
|---|---|
| Importar o log e montar linha de base por credencial | Obrigatória |
| Separar retorno integral, parcial e vazio | Obrigatória |
| Dado so no aparelho, sem transmissao | Obrigatória |
| Desvio de horario fora do expediente | Desempenho |
| Relatorio de prova exportavel para o DPO | Desempenho |
| Relogio de 24 horas com hora fora do expediente marcada | Atrativa |
| Trilha de dias tocavel com o dia da rajada levantado | Atrativa |
| Grafico decorativo sem credencial nomeada | Indiferente |
| Afirmar abuso so pelo desvio, sem apuracao | Reversa |

Priorizacao por custo de atraso dividido pela duracao (CD3, Reinertsen): fila ordenada pela razao entre custo de atrasar e duracao ate resultado utilizavel. Sem medicao de custo por semana neste repositorio, nenhum numero e inventado; a ordem abaixo declara o motivo do custo e a classe de duracao, e vira numero quando houver base medida.

| Ordem | Item | Custo de atrasar | Duracao |
|---|---|---|---|
| 1 | Frescor dos limiares e da fonte | regra velha gera nomeado errado e risco juridico para quem apura | curta |
| 2 | Exportacao de prova completa | sem prova a apuracao nao anda | curta |
| 3 | Novos formatos de log | cada formato novo destrava um orgao, sem urgencia de prazo | media |
