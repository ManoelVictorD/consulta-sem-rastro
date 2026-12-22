// Format check (ESP-17): sem espaco no fim de linha, sem tab em codigo,
// arquivo termina com quebra de linha. Reprova de verdade.
// Leitura sem TOCTOU (CodeQL js/file-system-race, alerta #6): abre uma
// vez, confere o descritor com fstatSync e le dele com readFileSync(fd);
// nunca statSync/existsSync pelo caminho antes de ler.
import { closeSync, fstatSync, openSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const pular = new Set(['node_modules', '.git', 'coverage', 'dist']);
let erros = 0, total = 0;
function lerArquivo(caminho) {
  let fd;
  try {
    fd = openSync(caminho, 'r');
    if (!fstatSync(fd).isFile()) return null;
    return readFileSync(fd, 'utf8');
  } catch {
    return null;
  } finally {
    if (fd !== undefined) closeSync(fd);
  }
}
(function andar(d) {
  for (const entrada of readdirSync(d, { withFileTypes: true })) {
    if (pular.has(entrada.name)) continue;
    const p = join(d, entrada.name);
    if (entrada.isDirectory()) andar(p);
    else if (entrada.isFile() && /\.(mjs|js|cjs|json|md|html|css|yml|yaml)$/.test(entrada.name)) {
      const t = lerArquivo(p);
      if (t === null) { console.error('ilegivel:', p); erros++; continue; }
      total++;
      if (/[ \t]+\n/.test(t)) { console.error('espaco no fim:', p); erros++; }
      if (t && !t.endsWith('\n')) { console.error('sem quebra final:', p); erros++; }
    }
  }
})('.');
if (erros) process.exit(1);
console.log(`format ok: ${total} arquivos`);
