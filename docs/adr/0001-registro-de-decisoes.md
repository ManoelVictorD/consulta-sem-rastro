# ADR 0001: decisões de nascimento

- Desktop local com demo web do mesmo núcleo: o log de consultas não
  sai do aparelho e a demo prova a interface sem conta.
- Contagens inteiras, centésimos e pontos-base: nenhum float de
  percentual.
- Linha de base pela mediana das contagens diárias de cada credencial,
  porque a média seria inflada pela própria rajada; retorno integral
  separado de consulta vazia, sempre com o método escrito na tela e
  ressalva de que desvio é sinal para investigar, não prova de abuso.
- Limiares editáveis com fonte, data e validade e workflow de frescor,
  porque limiar vencido ou mal calibrado esconde desvio.
- Identificador mascarado ou com hash por desenho: a ferramenta não
  precisa do dado pessoal para achar o desvio.
