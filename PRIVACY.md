# Privacidade: Consulta Sem Rastro

- **Telemetria de terceiros: nenhuma.** Sem analytics, pixel ou fonte
  externa rastreável na demonstração.
- **Dado local fica local.** O que a interface guarda no navegador
  (localStorage/IndexedDB, quando usa) serve só ao funcionamento no
  próprio dispositivo, com expiração e caminho de apagar/exportar na
  própria interface quando há dado do usuário.
- **Minimização:** só o campo necessário à tarefa; nada de CPF, senha
  ou dado sensível em log, URL ou armazenamento em claro.
- **Base legal e finalidade:** execução da tarefa pedida pelo usuário;
  nenhum compartilhamento com terceiros além do serviço que o próprio
  usuário configurar explicitamente.
- **Direitos:** apagar os dados locais do navegador encerra o
  tratamento local; dúvidas pelo canal do SECURITY.md.
- **Atualização do app desktop:** o aplicativo empacotado consulta as
  Releases do GitHub para verificar versão nova (electron-updater).
  A requisição leva o endereço IP e a versão do app ao GitHub, sem
  nenhum dado do estado local, que nunca sai da máquina. A demo web
  não faz essa consulta.

## Registro das operações de tratamento (art. 37 da LGPD, 2026-12-26)

Controlador: o órgão ou empresa que audita as próprias consultas.
Operação: importar o log de consultas (credencial, instante,
identificador mascarado ou com hash e tipo de retorno) e analisar
volume, horário e retorno por credencial, tudo na máquina do
auditor. Finalidade: detectar abuso de credencial legítima e montar
o relatório de prova para o DPO. Base legal: legítimo interesse do
controlador na segurança do serviço e cumprimento de obrigação
legal de proteção de dados, conforme o caso concreto dele.
Compartilhamento: nenhum pelo aplicativo; o relatório exportado vai
para quem o controlador decidir. Retenção: o estado fica em JSON
local com permissão 0600 até o auditor apagar. Medidas: identificador
nunca inteiro no relatório, rede do aplicativo desligada por CSP e
só a checagem de atualização consulta as Releases do GitHub, sem
dado do estado. O autor do projeto não recebe log algum.
