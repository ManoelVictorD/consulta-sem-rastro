import { execFileSync } from 'node:child_process';
import { closeSync, fstatSync, mkdtempSync, openSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

function arquivos(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entrada) => {
    const caminho = join(dir, entrada.name);
    return entrada.isDirectory() ? arquivos(caminho) : [caminho];
  });
}

// Leitura sem TOCTOU (js/file-system-race): descritor único.
function lerArquivo(caminho: string): string {
  const fd = openSync(caminho, 'r');
  try {
    expect(fstatSync(fd).isFile(), caminho).toBe(true);
    return readFileSync(fd, 'utf8');
  } finally {
    closeSync(fd);
  }
}

const fontes = arquivos('src').filter((f) => /\.(ts|tsx|css)$/.test(f) && !f.includes('__tests__'));

describe('guardas de elevação (piso 694 + design)', () => {
  it('sem innerHTML/outerHTML/document.write/dangerouslySetInnerHTML', () => {
    for (const arquivo of fontes) {
      const conteudo = lerArquivo(arquivo);
      expect(conteudo, arquivo).not.toMatch(/innerHTML|outerHTML|document\.write|dangerouslySetInnerHTML/);
    }
  });

  it('arquivo de UI com no máximo 800 linhas (ideal 500)', () => {
    for (const arquivo of fontes.filter((f) => f.endsWith('.tsx'))) {
      const linhas = lerArquivo(arquivo).split('\n').length;
      expect(linhas, arquivo).toBeLessThanOrEqual(800);
    }
  });

  it('identidade própria: tokens violeta/coral de sala de monitoramento, nunca paleta Armadaine', () => {
    const css = lerArquivo('src/index.css');
    expect(css).toContain('--fundo: #f4efe6');
    expect(css).toContain('--quadro: #4b2e83'); expect(css).toContain('--marcador: #c73e3a');
    expect(css).toContain('--alerta: #b3261e');
    expect(css.toLowerCase()).not.toContain('#0a1628');
    expect(css.toLowerCase()).not.toContain('#00d4b8');
    expect(css.toLowerCase()).not.toContain('#ffb020');
  });

  it('sem console no código de produção (console silencioso A39)', () => {
    for (const arquivo of fontes.filter((f) => /\.(ts|tsx)$/.test(f))) {
      expect(lerArquivo(arquivo), arquivo).not.toMatch(/console\.(log|info|warn|error|debug)/);
    }
  });
});

describe('regressão js/file-system-race (alerta CodeQL #6)', () => {
  it('scripts leem por descritor único: openSync + fstatSync + readFileSync(fd), sem stat/exists pelo caminho', () => {
    for (const script of arquivos('scripts').filter((f) => f.endsWith('.mjs'))) {
      const conteudo = lerArquivo(script);
      expect(conteudo, script).not.toMatch(/(^|[^f])statSync\(|existsSync\(/);
    }
    for (const script of ['scripts/format-check.mjs', 'scripts/lint-real.mjs', 'scripts/teclado-check.mjs']) {
      const conteudo = lerArquivo(script);
      expect(conteudo, script).toContain('openSync(caminho');
      expect(conteudo, script).toContain('fstatSync(fd)');
      expect(conteudo, script).toContain('readFileSync(fd');
    }
  });

  it('format-check reprova espaço no fim e aprova arquivo limpo (funcional)', () => {
    const dir = mkdtempSync(join(tmpdir(), 'format-check-'));
    const script = resolve('scripts/format-check.mjs');
    try {
      writeFileSync(join(dir, 'limpo.md'), 'texto limpo\n');
      const ok = execFileSync(process.execPath, [script], { cwd: dir, encoding: 'utf8' });
      expect(ok).toContain('format ok: 1 arquivos');
      writeFileSync(join(dir, 'sujo.md'), 'texto com espaco \n');
      expect(() => execFileSync(process.execPath, [script], { cwd: dir, stdio: 'pipe' })).toThrow();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
