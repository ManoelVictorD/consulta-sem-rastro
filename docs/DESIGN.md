# Design: sala de monitoramento em papel pautado

Identidade própria, nunca paleta Armadaine e nunca o modelo do
scaffold (quadro de escala verde). A peça central é a trilha do
período: barras de dia tocáveis com o dia da rajada levantado em coral,
acompanhada do relógio de 24 horas com as horas fora do expediente em
coral e a barra de retorno separado (integral, parcial e vazio).
Tokens versionados em `src/index.css`:

| Token | Valor | Uso |
|---|---|---|
| `--fundo` | `#f4efe6` | papel pautado claro da sala de monitoramento |
| `--quadro` | `#4b2e83` | violeta de tinta de carimbo: cabeçalho, títulos, ação |
| `--marcador` | `#c73e3a` | coral de alerta: dia em foco, hora fora do expediente, foco |
| `--parcial` | `#96650f` | ocre do retorno parcial e da atenção |
| `--regime-b` | `#1f7a5c` | verde de credencial dentro do padrão |
| `--alerta` | `#b3261e` | desvio grave, retorno integral e parâmetro vencido |

Referências criativas consideradas antes de codar (baseline A140 a
A147): Henry Desroches, Ines Cherif, Bruno Arizio, Luis Bizarro,
David Heckhoff, ITom, Naresh Khatri e Jay Perry para identidade e
hierarquia editorial; GSAP ScrollTrigger e Lenis avaliados e
rejeitados para este tipo de interface, porque a auditoria é
ferramenta de conferência em uma tela, sem rolagem narrativa, e
movimento gratuito atrapalharia a leitura dos números; Three.js e
OGL rejeitados pelo mesmo motivo, sem cena 3D que sirva à tarefa.
Adotado: trilha de dias e relógio de 24 horas como objeto assinatura
interativo, papel pautado discreto e selos de retorno. Adaptado:
hierarquia de cartões de ferramenta profissional com veredito
dominante e detalhe da credencial ao lado da lista. Anti referências:
identidade do modelo anterior (quadro de escala verde), paleta
Armadaine, cartão genérico recolordido e qualquer padrão visual de
IA. A estrutura muda de verdade em relação ao modelo: trilha e
relógio no topo, credenciais com sinais nomeados à esquerda, detalhe
com barra de retorno no centro e limiares com checklist à direita.
Stack: React e Vite com Electron, a mesma engenharia provada do lote,
porque o núcleo puro compartilhado entre desktop e demo é o que
garante a mesma análise nos dois; HTML puro foi comparado e rejeitado
por perder tipagem, testes de componente e o cofre já provados.
Fontes do sistema com título serifado Georgia, sem fonte externa,
dentro do orçamento de performance. Skills de design consideradas na
mesma consulta (A140): oil-ui e ui-craft adaptadas para densidade de
ferramenta profissional sem perder respiro; superdesign-skill e
designtaste rejeitadas como fonte de molde para este produto, porque
a identidade nasce da sala de monitoramento e não de padrão pronto; a
skill interna de auditoria de interface manda sobre as externas em
caso de conflito. Sem licença de uso de código de terceiros:
referência visual apenas, nenhum trecho copiado.

Hierarquia com respiro, contraste WCAG AA nos textos, estados
completos (carregando com skeleton, vazio, erro, sucesso, vencido,
hover, focus visível, disabled, reduced-motion e impressão), alvo de
toque de 44px nas barras de dia e dados extremos sem quebrar o
layout. Responsivo desktop, tablet e celular com a trilha rolável na
horizontal dentro do cartão e o relógio em 12 colunas no celular, sem
rolagem horizontal da página. QA visual nos três viewports do gate,
mais tablet e celular da demo, com screenshots olhados no nascimento.
Orçamento de performance de celular declarado em `docs/PERFORMANCE.md`
e medido pelo gate de elevação (bytes e tempo de load), com degradação
sem JavaScript de rede: o app não faz requisição nenhuma.
