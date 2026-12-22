# Rollback

Código: reverter o commit no GitHub e republicar a demo pelo workflow
de Pages. Estado do usuário: cópia de quarentena datada antes de
qualquer sobrescrita de estado ilegível e exportação JSON/CSV como
backup manual. O drill de restore roda em teste a cada push:
`restaurarBackupArquivo` restaura cópia válida sobre estado
corrompido (quarentena do corrompido antes da sobrescrita) e
backup inválido ou ausente não toca no estado atual
(`src/lib/__tests__/estadoArquivo.test.ts`, camada 39 da matriz).
