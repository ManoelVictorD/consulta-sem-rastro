import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Semanal 28/12, frente C: nenhum dia da trilha escondido atras de
// rolagem interna sem indicacao; o alvo de 44px de cada barra fica.
const css = readFileSync('src/index.css', 'utf8');

describe('trilha de dias sem rolagem interna escondida', () => {
  it('ate 1100px a trilha quebra em linhas', () => {
    const bloco = css.slice(css.indexOf('@media (max-width: 1100px)'));
    expect(bloco).toContain('grid-auto-flow: row');
    expect(bloco).toContain('minmax(44px, 1fr)');
    expect(bloco).toContain('overflow-x: visible');
  });
  it('cada barra mantem o alvo de 44px', () => {
    expect(css).toContain('min-width: 44px');
    expect(css).toContain('min-height: 44px');
  });
});
