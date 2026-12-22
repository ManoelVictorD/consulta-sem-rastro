# Teste adversário

Entradas hostis exercitadas: CSV com data fora do calendário
(30/02), hora inválida, retorno desconhecido, formato errado,
credencial ou identificador vazios ou acima do teto, consulta
repetida tentando inflar o volume, excesso de tamanho, de linhas e
de credenciais; JSON inválido, fora do schema e acima do teto;
valores acima dos limites de bp e de limiar; texto arbitrário no
fuzz nunca lança nem gera total incoerente. Renderer não confiável:
main revalida com Zod. Desvio apresentado como sinal, nunca como
prova de abuso contra pessoa, é controle de dano reputacional
testado no texto do relatório.
