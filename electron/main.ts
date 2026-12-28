// Consulta Sem Rastro: processo main do Electron.
// Estado (órgão, log de consultas importado, parâmetros e checklist) num JSON
// na pasta de dados do usuário, escrita atômica 0600, validado com Zod
// no main (D2: nunca se confia no renderer). Nenhuma requisição de rede:
// o log de consultas não sai da máquina.
import { app, BrowserWindow, crashReporter, ipcMain, session, shell } from 'electron';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { autoUpdater } from 'electron-updater';
import { instalarProtocoloApp, registrarEsquemaApp, URL_APP } from './protocolo';
import {
  canalProtegido, esquemaDeUmArgumento, esquemaSemArgumentos,
  permissaoConcedida, urlSemFragmento,
} from '../src/lib/ipcSeguranca';
import { estadoSchema } from '../src/lib/validate';
import {
  carregarEstadoArquivo, salvarEstadoArquivo,
} from '../src/lib/estadoArquivo';

// ESP-08 (A159): nenhuma permissão de plataforma é estritamente
// necessária ao produto. Sem câmera, microfone, geolocalização,
// notificação, área de transferência nem dispositivo: arquivo entra e
// sai pelo IPC validado e pelos diálogos nativos. A lista vazia é a
// decisão nomeada; permissão nova só entra aqui com necessidade provada.
const PERMISSOES_NECESSARIAS: readonly string[] = [];

let janelaPrincipal: BrowserWindow | null = null;

function urlPropria(): string {
  return URL_APP;
}

function senderEsperado(): unknown {
  return janelaPrincipal?.webContents ?? null;
}

// Permissão negada por padrão (ESP-08): pedido e checagem síncrona só
// passam para permissão nomeada acima, no quadro principal e na URL
// própria. Todo o resto, inclusive origem estranha e quadro embutido,
// recebe não.
// Particao de sessao propria e em memoria (ESP-08, catalogo
// 2026-12-22): a janela nao usa a sessao padrao nem persiste cookie,
// cache ou armazenamento web entre aberturas. O estado do produto e o
// JSON 0600 gravado pelo IPC, nao armazenamento do navegador. Sem
// conta nem conteudo nao confiavel, particao persistente nomeada seria
// superficie a mais; ao fechar, o armazenamento da particao e limpo.
const PARTICAO_SESSAO = 'consulta-sem-rastro-memoria';

function sessaoDoApp() {
  return session.fromPartition(PARTICAO_SESSAO);
}

function registrarPermissoesNegadasPorPadrao(): void {
  sessaoDoApp().setPermissionRequestHandler((_webContents, permissao, callback, detalhes) => {
    callback(
      permissaoConcedida(permissao, PERMISSOES_NECESSARIAS)
      && detalhes.isMainFrame
      && urlSemFragmento(detalhes.requestingUrl) === urlPropria(),
    );
  });
  sessaoDoApp().setPermissionCheckHandler((_webContents, permissao, _origem, detalhes) => (
    permissaoConcedida(permissao, PERMISSOES_NECESSARIAS)
    && detalhes.isMainFrame
    && urlSemFragmento(detalhes.requestingUrl ?? '') === urlPropria()
  ));
}

// Atualização pelo electron-updater nas Releases do GitHub, só no app
// empacotado. Limite honesto, sem fingir assinatura: não há certificado
// de assinatura de código. No Linux, o AppImage baixa o pacote novo e
// confere o sha512 publicado no latest-linux.yml da Release, servido
// por HTTPS pelo GitHub; o pacote deb não se atualiza sozinho e segue
// pela instalação manual da Release. Sem Release publicada ou sem
// rede, a checagem falha em silêncio para o usuário e o app segue
// funcionando local, sem dado do estado na requisição.
function verificarAtualizacoes(): void {
  if (!app.isPackaged) return;
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('error', () => {
    // Sem atualização disponível ou sem rede: nada a fazer nesta abertura.
  });
  void autoUpdater.checkForUpdatesAndNotify().catch(() => {
    // Mesmo tratamento do evento de erro acima.
  });
}

function caminhoEstado(): string {
  const dir = app.getPath('userData');
  mkdirSync(dir, { recursive: true });
  return join(dir, 'consulta-sem-rastro-estado.json');
}

function criarJanela(): void {
  const janela = new BrowserWindow({
    width: 1280, height: 900, minWidth: 900, minHeight: 620,
    title: 'Consulta Sem Rastro',
    webPreferences: {
      preload: join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: true,
      webSecurity: true, allowRunningInsecureContent: false,
      partition: PARTICAO_SESSAO,
    },
  });
  // A janela criada é a principal: só o webContents dela chama IPC.
  janelaPrincipal = janela;
  janela.on('closed', () => { if (janelaPrincipal === janela) janelaPrincipal = null; });
  janela.webContents.on('will-navigate', (evento) => evento.preventDefault());
  janela.webContents.setWindowOpenHandler(({ url }) => {
    if (url === 'https://github.com/ManoelVictorD/consulta-sem-rastro' || url.startsWith('https://github.com/ManoelVictorD/consulta-sem-rastro/')) {
      void shell.openExternal(url);
    }
    return { action: 'deny' };
  });
  void janela.loadURL(URL_APP);
}

// Instância única (ESP-08): segunda abertura foca a janela existente,
// nunca dois processos escrevendo no mesmo estado.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const janela = BrowserWindow.getAllWindows()[0];
    if (janela) { if (janela.isMinimized()) janela.restore(); janela.focus(); }
  });
}

// Relatório de falha local (ESP-08/A128): minidump só no disco do
// usuário, upload desligado. Envio futuro só com opt-in explícito.
crashReporter.start({ uploadToServer: false });

// Erro de certificado TLS é sempre recusado (ESP-08, 2026-12-26):
// a única rede do app empacotado é a checagem de atualização por
// HTTPS, e certificado inválido ali significa interceptação ou
// servidor errado. Nunca aceitar, nunca ignorar: callback(false)
// mantém a recusa padrão de forma explícita e auditável.
app.on('certificate-error', (_evento, _webContents, _url, _erro, _certificado, callback) => {
  callback(false);
});

registrarEsquemaApp();

app.whenReady().then(() => {
  instalarProtocoloApp();
  registrarPermissoesNegadasPorPadrao();
  sessaoDoApp().webRequest.onHeadersReceived((detalhes, callback) => {
    callback({
      responseHeaders: {
        ...detalhes.responseHeaders,
        'Content-Security-Policy': [
          "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'none'; worker-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
        ],
        'X-Content-Type-Options': ['nosniff'],
        'Referrer-Policy': ['no-referrer'],
      },
    });
  });

  // Todo canal IPC passa pelo canal protegido (A159): remetente no
  // quadro principal da janela principal, na URL própria, e argumento
  // validado por esquema antes de qualquer efeito.
  ipcMain.handle('estado:carregar', canalProtegido(
    { urlPropria, senderEsperado, esquema: esquemaSemArgumentos, recusa: null },
    () => carregarEstadoArquivo(caminhoEstado()),
  ));

  ipcMain.handle('estado:salvar', canalProtegido(
    {
      urlPropria, senderEsperado,
      esquema: esquemaDeUmArgumento(estadoSchema), recusa: false,
    },
    (_evento, estado) => salvarEstadoArquivo(caminhoEstado(), estado),
  ));

  ipcMain.handle('app:info', canalProtegido(
    {
      urlPropria, senderEsperado, esquema: esquemaSemArgumentos,
      recusa: { version: '', platform: '' },
    },
    () => ({ version: app.getVersion(), platform: process.platform }),
  ));
  criarJanela();
  verificarAtualizacoes();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) criarJanela(); });
});

app.on('window-all-closed', () => {
  // Fechando o app: se a limpeza da sessao falhar, o processo encerra do
  // mesmo jeito e a proxima abertura comeca com sessao nova; registrar
  // aqui nao teria leitor, pois a janela ja fechou.
  void sessaoDoApp().clearStorageData().catch(() => undefined);
  void sessaoDoApp().clearCache().catch(() => undefined);
  if (process.platform !== 'darwin') app.quit();
});
