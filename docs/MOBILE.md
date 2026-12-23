# Mobile

Sem app mobile nativo: a demo web responsiva é conferida em tablet e
celular pelo gate de elevação (axe, overflow e console), e o produto
principal é o desktop local onde a auditoria vive.

PWA instalável, app shortcuts, screenshots de instalação e
share_target N/A justificados: o produto principal é o desktop local
onde a auditoria vive, com o log de consultas só no aparelho. A
demo web é vitrine responsiva conferida em tablet e celular, sem
manifest instalável, porque instalar a vitrine confundiria
demonstração com a ferramenta de fechamento e receber texto
compartilhado de terceiro como log de consultas forjaria a
conferência. ESP-07 passa pelo responsivo provado no gate.

## Passada ESP-01 a ESP-07 de 2026-12-23, mobile (ESP-07)

Armazenamento persistente: o cofre local guarda texto cifrado insubstituivel no aparelho, entao o pedido de persistencia pertence ao momento de salvar, fora do carregamento inicial, com persisted() e estimate() conferidos e aviso visivel se negado; registrado como criterio da superficie desktop e demo, sem afirmar concessao do navegador. Sincronizacao periodica em segundo plano: N/A por superficie inexistente, nao ha dado remoto para atualizar nem PWA instalavel; a atualizacao e a importacao manual do log.

Fila de escrita offline com Background Sync: N/A onde nao ha escrita para servidor a sincronizar; escrita local segue no aparelho e exportacao e manual. Save-Data e rede lenta: interface sem midia pesada obrigatoria e leitura principal sem depender de rede onde o desenho e local ou estatico.
