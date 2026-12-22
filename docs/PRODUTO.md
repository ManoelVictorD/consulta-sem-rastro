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
