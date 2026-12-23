// Fechamento das camadas 3, 12, 20, 28 e 39 da matriz de testes
// (22/12/2026): integração do IPC real, soak, pentest de superfície,
// migração entre versões e drill de rollback, todos sobre arquivo
// real em diretório temporário e sobre as mesmas funções que o
// processo main registra atrás do canal protegido.
import {
  closeSync, existsSync, fstatSync, mkdtempSync, openSync,
  readFileSync, readdirSync, rmSync, statSync, symlinkSync,
  truncateSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  analisar, estadoExemplo, estadoVazio, exportarCsv, importarCsv,
  type Estado,
} from '../core';
import {
  carregarEstadoArquivo, guardarBackupIlegivel, lerEstadoBruto,
  LIMITE_ESTADO_BYTES, restaurarBackupArquivo, salvarEstadoArquivo,
} from '../estadoArquivo';
import {
  canalProtegido, esquemaDeUmArgumento, esquemaSemArgumentos,
} from '../ipcSeguranca';
import { estadoSchema, importarJSON, migrarEstado } from '../validate';

let dir: string;
let caminho: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'consulta-sem-rastro-'));
  caminho = join(dir, 'consulta-sem-rastro-estado.json');
});
afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

function lerTexto(alvo: string): string {
  const fd = openSync(alvo, 'r');
  try {
    expect(fstatSync(fd).isFile()).toBe(true);
    return readFileSync(fd, 'utf8');
  } finally {
    closeSync(fd);
  }
}

describe('integração IPC real (camada 3)', () => {
  it('canal protegido como o main registra salva e carrega no arquivo real', async () => {
    const sender = { id: 'janela-principal' };
    const urlPropria = 'app://consulta-sem-rastro/index.html';
    const salvar = canalProtegido(
      {
        urlPropria, senderEsperado: () => sender,
        esquema: esquemaDeUmArgumento(estadoSchema), recusa: false,
      },
      (_evento, estado) => salvarEstadoArquivo(caminho, estado),
    );
    const carregar = canalProtegido(
      {
        urlPropria, senderEsperado: () => sender,
        esquema: esquemaSemArgumentos, recusa: null,
      },
      () => carregarEstadoArquivo(caminho),
    );
    const legitimo = {
      sender, senderFrame: { url: urlPropria, parent: null },
    };
    const estado = estadoExemplo();
    await expect(salvar(legitimo, estado)).resolves.toBe(true);
    await expect(carregar(legitimo)).resolves.toEqual(estado);
    // Permissão do arquivo de estado: 0600 onde o sistema de arquivos
    // tem modo POSIX (Windows usa ACL da pasta do usuário).
    if (process.platform !== 'win32') {
      expect(statSync(caminho).mode & 0o777).toBe(0o600);
    }
    // Origem estranha, quadro embutido, remetente trocado e argumento
    // fora do esquema: nenhum efeito no arquivo.
    const antes = lerTexto(caminho);
    await expect(salvar(
      { sender, senderFrame: { url: 'https://exemplo.invalid/', parent: null } },
      estadoVazio(),
    )).resolves.toBe(false);
    await expect(salvar(
      { sender, senderFrame: { url: urlPropria, parent: {} } }, estadoVazio(),
    )).resolves.toBe(false);
    await expect(salvar(
      { sender: { id: 'outra' }, senderFrame: { url: urlPropria, parent: null } },
      estadoVazio(),
    )).resolves.toBe(false);
    await expect(salvar(legitimo, { versao: 1, orgao: 42 })).resolves.toBe(false);
    await expect(carregar(
      { sender, senderFrame: { url: 'https://exemplo.invalid/', parent: null } },
    )).resolves.toBeNull();
    expect(lerTexto(caminho)).toBe(antes);
  });

  it('contrato de canais preload e main confere nome a nome', () => {
    const preload = lerTexto('electron/preload.ts');
    const main = lerTexto('electron/main.ts');
    for (const canal of ['estado:carregar', 'estado:salvar', 'app:info']) {
      expect(preload).toContain(`ipcRenderer.invoke('${canal}'`);
      expect(main).toContain(`ipcMain.handle('${canal}'`);
    }
    // O main registra exatamente as funções testadas aqui.
    expect(main).toContain('carregarEstadoArquivo(caminhoEstado())');
    expect(main).toContain('salvarEstadoArquivo(caminhoEstado(), estado)');
  });

  it('particao de sessao em memoria, sem sessao padrao (ESP-08)', () => {
    const main = lerTexto('electron/main.ts');
    expect(main).toContain("session.fromPartition(PARTICAO_SESSAO)");
    expect(main).toContain("partition: PARTICAO_SESSAO");
    expect(main).toContain('clearStorageData');
    expect(main).toContain('clearCache');
    expect(main).not.toContain('defaultSession');
    expect(main).not.toContain('persist:');
  });

  it('arquivo ausente carrega null e salvar cria sem temporário residual', () => {
    expect(carregarEstadoArquivo(caminho)).toBeNull();
    expect(lerEstadoBruto(caminho)).toBeNull();
    expect(salvarEstadoArquivo(caminho, estadoVazio())).toBe(true);
    expect(readdirSync(dir)).toEqual(['consulta-sem-rastro-estado.json']);
  });
});

describe('migração entre versões (camada 28)', () => {
  it('legado sem versão e versão 0 ganham padrões e revalidam', () => {
    const exemplo = estadoExemplo();
    const legado = {
      orgao: exemplo.orgao,
      consultas: exemplo.consultas.slice(0, 5),
      parametros: { multiploDesvioX100: 250 },
    };
    for (const bruto of [legado, { ...legado, versao: 0 }]) {
      const migrado = migrarEstado(bruto);
      expect(migrado?.versao).toBe(1);
      expect(migrado?.orgao).toBe(exemplo.orgao);
      expect(migrado?.consultas).toHaveLength(5);
      expect(migrado?.parametros.multiploDesvioX100).toBe(250);
      expect(migrado?.parametros.tetoDia).toBeGreaterThan(0);
      expect(migrado?.checklist.length).toBeGreaterThan(0);
    }
    // Importação JSON e carga do arquivo passam pela mesma migração.
    expect(importarJSON(JSON.stringify(legado))?.versao).toBe(1);
    writeFileSync(caminho, JSON.stringify({ ...legado, versao: 0 }));
    const carregado = carregarEstadoArquivo(caminho) as Estado;
    expect(carregado.versao).toBe(1);
    expect(carregado.consultas).toHaveLength(5);
  });

  it('versão futura nunca é rebaixada: ilegível com quarentena datada', () => {
    const futuro = { ...estadoVazio(), versao: 2 };
    expect(migrarEstado(futuro)).toBeNull();
    expect(importarJSON(JSON.stringify(futuro))).toBeNull();
    writeFileSync(caminho, JSON.stringify(futuro));
    const resultado = carregarEstadoArquivo(caminho);
    expect(resultado).toMatchObject({ consultaSemRastroEstadoIlegivel: true });
    const backup = (resultado as { backup: string }).backup;
    expect(backup).toContain('.ilegivel-');
    expect(existsSync(backup)).toBe(true);
    // Original intacto: nada foi apagado nem sobrescrito.
    expect(JSON.parse(lerTexto(caminho)).versao).toBe(2);
  });

  it('legado com campo inválido não migra nem inventa dado', () => {
    expect(migrarEstado({ consultas: [{ id: 'x' }] })).toBeNull();
    expect(migrarEstado({ parametros: { tetoDia: -1 } })).toBeNull();
    expect(migrarEstado(null)).toBeNull();
    expect(migrarEstado([1, 2])).toBeNull();
    expect(migrarEstado('texto')).toBeNull();
  });
});

describe('drill de rollback (camada 39)', () => {
  it('restaura backup válido sobre estado corrompido, com quarentena', () => {
    const bom = estadoExemplo();
    expect(salvarEstadoArquivo(caminho, bom)).toBe(true);
    const backup = join(dir, 'exportacao-anterior.json');
    writeFileSync(backup, JSON.stringify(bom));
    writeFileSync(caminho, '{corrompido');
    expect(restaurarBackupArquivo(caminho, backup)).toBe(true);
    expect(carregarEstadoArquivo(caminho)).toEqual(bom);
    // O corrompido foi para a quarentena antes da sobrescrita.
    const quarentenas = readdirSync(dir).filter((n) => n.includes('.ilegivel-'));
    expect(quarentenas).toHaveLength(1);
    expect(lerTexto(join(dir, quarentenas[0]))).toBe('{corrompido');
  });

  it('backup inválido ou ausente não toca no estado atual', () => {
    const atual = estadoVazio();
    expect(salvarEstadoArquivo(caminho, atual)).toBe(true);
    const antes = lerTexto(caminho);
    const ruim = join(dir, 'ruim.json');
    writeFileSync(ruim, '{"versao":99}');
    expect(restaurarBackupArquivo(caminho, ruim)).toBe(false);
    expect(restaurarBackupArquivo(caminho, join(dir, 'ausente.json'))).toBe(false);
    writeFileSync(ruim, 'não é json');
    expect(restaurarBackupArquivo(caminho, ruim)).toBe(false);
    expect(lerTexto(caminho)).toBe(antes);
  });

  it('salvar sobre ilegível quarentena antes e backup nunca sobrescreve', () => {
    writeFileSync(caminho, 'lixo');
    expect(salvarEstadoArquivo(caminho, estadoVazio())).toBe(true);
    const quarentenas = readdirSync(dir).filter((n) => n.includes('.ilegivel-'));
    expect(quarentenas).toHaveLength(1);
    const primeiro = guardarBackupIlegivel(caminho);
    const segundo = guardarBackupIlegivel(caminho);
    expect(primeiro).not.toBe('');
    expect(segundo).not.toBe('');
    expect(primeiro).not.toBe(segundo);
    expect(guardarBackupIlegivel(join(dir, 'ausente.json'))).toBe('');
  });
});

describe('pentest de superfície (camada 20)', () => {
  it('estado fora do schema ou acima do teto não escreve nada', () => {
    expect(salvarEstadoArquivo(caminho, { versao: 1 })).toBe(false);
    expect(salvarEstadoArquivo(caminho, null)).toBe(false);
    expect(existsSync(caminho)).toBe(false);
    const gigante = {
      ...estadoVazio(),
      orgao: 'x'.repeat(LIMITE_ESTADO_BYTES),
    };
    expect(salvarEstadoArquivo(caminho, gigante)).toBe(false);
    expect(existsSync(caminho)).toBe(false);
  });

  it('arquivo acima do teto é ilegível sem ler tudo para a memória', () => {
    // Arquivo esparso: mesmo tamanho lógico acima do teto, sem
    // ocupar 64 MB reais no disco do runner.
    writeFileSync(caminho, '');
    truncateSync(caminho, LIMITE_ESTADO_BYTES + 1);
    expect(() => lerEstadoBruto(caminho)).toThrow('limite de tamanho');
    const resultado = carregarEstadoArquivo(caminho);
    expect(resultado).toMatchObject({ consultaSemRastroEstadoIlegivel: true });
  });

  it('poluição de protótipo via JSON importado não vaza', () => {
    const hostil = '{"versao":1,"orgao":"x","consultas":[],'
      + '"parametros":{"__proto__":{"poluido":true}},'
      + '"checklist":[],"__proto__":{"poluido":true}}';
    importarJSON(hostil);
    migrarEstado(JSON.parse(
      '{"parametros":{"__proto__":{"poluido":true}}}',
    ));
    expect(({} as Record<string, unknown>).poluido).toBeUndefined();
    expect((Object.prototype as Record<string, unknown>).poluido)
      .toBeUndefined();
  });

  it('CSV exportado neutraliza injeção de fórmula e quebra de linha', () => {
    const estado = estadoVazio();
    estado.consultas = [
      {
        id: 'a', credencial: '=2+5+cmd', instante: '2026-08-03T09:00:00',
        identificador: 'id-1', retorno: 'integral',
      },
      {
        id: 'b', credencial: '@SUM(1+1)', instante: '2026-08-03T10:00:00',
        identificador: 'id-2', retorno: 'vazio',
      },
      {
        id: 'c', credencial: 'normal\ninjetada;extra',
        instante: '2026-08-03T11:00:00', identificador: 'id-3',
        retorno: 'parcial',
      },
    ];
    const csv = exportarCsv(estado);
    expect(csv).toContain("'=2+5+cmd;");
    expect(csv).toContain("'@SUM(1+1);");
    expect(csv).toContain('normal injetada extra;');
    // Cabeçalho + 3 credenciais: nenhuma linha extra injetada.
    expect(csv.split('\n')).toHaveLength(4);
  });

  it('symlink plantado no caminho do estado não desvia a escrita atômica', () => {
    if (process.platform === 'win32') return;
    const alvo = join(dir, 'alvo.txt');
    writeFileSync(alvo, 'original');
    symlinkSync(alvo, caminho);
    expect(salvarEstadoArquivo(caminho, estadoVazio())).toBe(true);
    // O rename atômico substitui o link; o alvo não recebe o estado.
    expect(lerTexto(alvo)).toBe('original');
    expect(carregarEstadoArquivo(caminho)).toEqual(estadoVazio());
  });

  it('CSV hostil de importação respeita tetos e nunca lança', () => {
    const linhas = ['credencial;data_hora;identificador;retorno'];
    for (let i = 0; i < 25_000; i += 1) {
      linhas.push(`cred-${i % 300};2026-08-03 09:00;id-${i};integral`);
    }
    const { consultas, erros } = importarCsv(linhas.join('\n'));
    expect(consultas.length).toBeLessThanOrEqual(20_000);
    expect(erros.length).toBeGreaterThan(0);
    expect(() => importarCsv('\0\0;;;')).not.toThrow();
    expect(() => importarJSON('{"versao":1'.repeat(10_000))).not.toThrow();
  });
});

describe('soak (camada 12)', () => {
  it('500 ciclos salvar, carregar e analisar sem vazar arquivo nem memória', () => {
    const base = estadoExemplo();
    const estado: Estado = {
      ...base, consultas: base.consultas.slice(0, 400),
    };
    const heapAntes = process.memoryUsage().heapUsed;
    const inicio = Date.now();
    for (let ciclo = 0; ciclo < 500; ciclo += 1) {
      estado.orgao = `Órgão ciclo ${ciclo}`;
      expect(salvarEstadoArquivo(caminho, estado)).toBe(true);
      const carregado = carregarEstadoArquivo(caminho) as Estado;
      expect(carregado.orgao).toBe(`Órgão ciclo ${ciclo}`);
      const resultado = analisar(carregado);
      expect(resultado.totalConsultas).toBe(400);
    }
    const duracaoMs = Date.now() - inicio;
    const heapDepois = process.memoryUsage().heapUsed;
    // Sem temporário nem quarentena acumulados ao longo dos ciclos.
    expect(readdirSync(dir)).toEqual(['consulta-sem-rastro-estado.json']);
    // Teto folgado contra vazamento real, sem flakiness de GC no CI.
    expect(heapDepois - heapAntes).toBeLessThan(128 * 1024 * 1024);
    expect(duracaoMs).toBeLessThan(55_000);
  }, 60_000);
});
