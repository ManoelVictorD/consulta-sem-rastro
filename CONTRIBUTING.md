# Como contribuir: Consulta Sem Rastro

Obrigado pelo interesse. Este projeto segue o padrão de qualidade do
portfólio ManoelVictorD: segurança, testes e documentação no mesmo nível
do código.

## Antes de abrir PR

1. Rode a suíte completa e o lint/typecheck do repositório (veja
   "Como usar" no README): tudo verde, sem exceção.
2. Mudança de comportamento vem com teste que falha antes e passa depois.
3. Nada de segredo, credencial ou dado pessoal em código, teste ou log.
4. Dependência nova só gratuita, com licença compatível e justificativa
   no PR; actions de CI sempre pinadas por SHA completo.
5. Atualize README/CHANGELOG quando o comportamento visível mudar.

## Relatar problema

Use os templates de issue. Falha de segurança: siga o SECURITY.md,
nunca abra issue pública com detalhe explorável.

## Mensagens de commit

Conventional Commits em português: `feat:`, `fix:`, `docs:`,
`test:`, `refactor:`, `chore:` e `perf:`, com escopo quando ajudar,
por exemplo `fix(interface): foco visível no botão principal`.
Mudança que quebra compatibilidade marca `!` e explica no corpo.
Refatoração de comportamento existente nasce protegida por teste de
caracterização que fixa o comportamento atual antes da mudança.
