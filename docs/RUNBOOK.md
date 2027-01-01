# Operação do Consulta Sem Rastro

O aplicativo é local e de mesa: importa o log de consultas a base
cadastral, monta a linha de base de cada credencial e aponta desvio
de volume, horário e retorno. A demo web usa o mesmo núcleo. Este
roteiro é para quem mantém o pacote e a página de demonstração.

## Publicar demo e pacote

A demo sobe pelo Pages a partir do build web. O pacote de mesa é
gerado pelo script de distribuição do projeto e nunca carrega log de
exemplo com credencial real. Antes de qualquer subida, testes,
cobertura com limiar, lint, tipos e gate visual passam na raiz com
`npm test` e os scripts de qualidade do package.json.

## Saúde sem telemetria

Não há servidor para monitorar: saúde é a demo respondendo no
monitoramento horário, o security.txt no ar e o aplicativo abrindo o
cofre local sem erro. O estado fica cifrado no aparelho e o log
importado não sai da máquina, então sinal de saúde nunca é dado de
consulta, é só página e pacote íntegros.

## Quando um desvio não aparece

O diagnóstico começa pela linha de base: credencial nova, sem
histórico, não tem desvio calculável e isso precisa estar dito na
tela. Depois confira fuso do log importado, porque consulta das três
da manhã em outro fuso vira falso desvio, e o retorno registrado,
pois volume alto com retorno vazio é outro desenho. Caso real vira
teste no núcleo antes da correção, com log sintético mascarado.

## Voltar uma versão

Rollback da demo é republicar o commit anterior. Rollback do pacote
é reinstalar a versão anterior guardada; o cofre local continua
legível porque o formato do estado é versionado e a leitura valida
tudo antes de mostrar. Se a versão nova corrompeu estado, o arquivo
cifrado anterior é restaurado pela cópia do usuário, nunca por
servidor, que não existe.

## Escalação com sigilo

Relato envolvendo credencial ou log vai pelo canal privado de
segurança, sem anexar o log. O mantenedor pede só o desenho do caso:
horários, volumes e retornos agregados. A resposta registra a regra
ajustada e o teste que a prova, e quem usa confere no próprio log se
o desvio passou a aparecer.
