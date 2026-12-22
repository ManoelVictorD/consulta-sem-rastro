// Teclado em uso (ESP-16): ordem de tabulacao e foco visivel no HTML
// servido, sem dependencia nova. Falha (exit 1) se regredir.
// Leitura sem TOCTOU (CodeQL js/file-system-race): abre uma vez, confere
// o descritor com fstatSync e le dele com readFileSync(fd); nunca
// existsSync pelo caminho antes de ler.
import { closeSync, fstatSync, openSync, readFileSync } from 'node:fs';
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
let html = null;
for (const alvo of ['dist/index.html', 'index.html', 'public/index.html']) {
  html = lerArquivo(alvo);
  if (html !== null) break;
}
if (html === null) { console.error('sem index.html'); process.exit(1); }
for (const css of ['elevacao-a11y.css', 'dist/elevacao-a11y.css', 'docs/elevacao-a11y.css', 'demo/elevacao-a11y.css', 'web/elevacao-a11y.css', 'panel/elevacao-a11y.css', 'src/panel/elevacao-a11y.css', 'public/elevacao-a11y.css', 'src/public/elevacao-a11y.css']) {
  const texto = lerArquivo(css);
  if (texto !== null) html += texto;
}
const erros = [];
if (!/<a[^>]+class="[^"]*skip-link/.test(html)) erros.push('sem ancora skip link');
if (!html.includes(':focus-visible')) erros.push('sem foco visivel');
if (!html.includes('prefers-reduced-motion')) erros.push('sem movimento reduzido');
const focaveis = [...html.matchAll(/<(a|button|input|select|textarea)\b[^>]*>/gi)]
  .filter(m => !/tabindex\s*=\s*"-1"/.test(m[0]) && !/\bdisabled\b/.test(m[0]));
const positivos = focaveis.filter(m => /tabindex\s*=\s*"[1-9]/.test(m[0]));
if (positivos.length) erros.push('tabindex positivo quebra a ordem natural');
if (erros.length) { console.error('teclado:', erros.join('; ')); process.exit(1); }
console.log(`teclado ok: ${focaveis.length} focaveis em ordem natural, skip link e foco presentes`);
